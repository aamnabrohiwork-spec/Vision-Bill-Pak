import { createContext, useContext, useState, ReactNode } from 'react';

type Language = 'en' | 'ur';

interface LanguageContextType {
  language: Language;
  toggleLanguage: () => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    "Sales Tax": "Sales Tax",
    "Fuel Adjustment": "Fuel Adjustment",
    "Total Payable": "Total Payable",
    "Income Tax": "Income Tax",
    "Electricity Duty": "Electricity Duty",
    "PTV Fee": "PTV Fee",
    "Other Taxes": "Other Taxes",
    "Total Amount": "Total Amount",
    "Due Date": "Due Date",
    "Bill Type": "Bill Type",
    "Provider": "Provider",
    "Units": "Units",
    "Analyze Bill": "Analyze Bill",
    "Deep Dive": "Deep Dive into Charts",
    "Analysis Complete": "Analysis Complete:",
    "Success Message": "Your bill has been successfully processed and analyzed."
  },
  ur: {
    "Sales Tax": "Hukoomati Tax",
    "Fuel Adjustment": "Fuel ki qeemat mein izafa",
    "Total Payable": "Kul qabil-e-ada raqam",
    "Income Tax": "Aamdani Tax",
    "Electricity Duty": "Bijli ki Duty",
    "PTV Fee": "PTV ki fees",
    "Other Taxes": "Degar Taxes",
    "Total Amount": "Kul Raqam",
    "Due Date": "Aakhri Tareekh",
    "Bill Type": "Bill ki Qisam",
    "Provider": "Company",
    "Units": "Units",
    "Analyze Bill": "Bill Scan Karein",
    "Deep Dive": "Tafseeli Charts Dekhein",
    "Analysis Complete": "Tafseel Hazir Hai:",
    "Success Message": "Aap ke bill ka tajzia mukammal kar liya gaya hai."
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('en');

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'ur' : 'en');
  };

  const t = (key: string) => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
