import { GoogleGenAI, Type } from "@google/genai";
import { BillData } from "../types";

export async function analyzeBillImage(base64Image: string, mimeType: string): Promise<BillData> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey || apiKey === 'VITE_GEMINI_API_KEY_PLACEHOLDER') {
    throw new Error("Gemini API key is not configured.");
  }
  
  const ai = new GoogleGenAI({ apiKey });
  const prompt = `Analyze this Pakistani electricity or gas bill and extract detailed data in JSON format. 
  Determine if the user is a 'Protected' consumer (typically <= 200 units for 6 consecutive months, but for this simplified app, use the current bill's unit count > 200 as a cutoff if not explicitly mentioned).
  Extract:
  - Consumer Name
  - Billing Month
  - Due Date
  - Total Units Consumed
  - Fuel Price Adjustment (FPA)
  - Detailed Tax Breakdown: Sales Tax, Income Tax, PTV Fee, Electricity Duty, and any other taxes.
  - Total Bill Amount
  - Total Tax Amount (sum of all taxes)
  - Base Energy Cost (Cost without taxes)
  - Bill Type (Electricity or Gas)
  - Provider (e.g. LESCO, SSGC)
  
  CRITICAL: If a value is missing or blurry, use OCR context to make an educated guess rather than returning N/A.
  Provide high-quality output. Use the following schema.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [
      {
        parts: [
          { inlineData: { data: base64Image, mimeType } },
          { text: prompt }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          consumerName: { type: Type.STRING },
          billingMonth: { type: Type.STRING },
          dueDate: { type: Type.STRING },
          totalUnits: { type: Type.INTEGER },
          isProtected: { type: Type.BOOLEAN },
          fpa: { type: Type.NUMBER },
          taxes: {
            type: Type.OBJECT,
            properties: {
              salesTax: { type: Type.NUMBER },
              incomeTax: { type: Type.NUMBER },
              ptvFee: { type: Type.NUMBER },
              electricityDuty: { type: Type.NUMBER },
              others: { type: Type.NUMBER }
            },
            required: ["salesTax", "incomeTax", "ptvFee", "electricityDuty", "others"]
          },
          taxAmount: { type: Type.NUMBER },
          energyCost: { type: Type.NUMBER },
          billType: { type: Type.STRING, description: "Must be 'Electricity' or 'Gas'" },
          provider: { type: Type.STRING },
          totalAmount: { type: Type.NUMBER }
        },
        required: ["consumerName", "billingMonth", "dueDate", "totalUnits", "totalAmount", "taxes", "taxAmount", "energyCost", "billType", "provider"]
      }
    }
  });

  const data = JSON.parse(response.text || "{}");
  
  return {
    ...data,
    extractedAt: new Date().toISOString(),
    userId: "anonymous" // Will be updated if user logs in
  };
}
