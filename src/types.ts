export interface BillTaxes {
  salesTax: number;
  incomeTax: number;
  ptvFee: number;
  electricityDuty: number;
  others: number;
}

export interface BillData {
  id?: string;
  consumerName: string;
  billingMonth: string;
  totalUnits: number;
  isProtected: boolean;
  fpa: number;
  taxes: BillTaxes;
  totalAmount: number;
  taxAmount: number;
  energyCost: number;
  billType: 'Electricity' | 'Gas';
  provider: string;
  dueDate: string;
  imageUrl?: string;
  extractedAt: string;
  userId: string;
}

export type AnalysisStatus = 'idle' | 'scanning' | 'extracting' | 'analyzing' | 'complete' | 'error';
