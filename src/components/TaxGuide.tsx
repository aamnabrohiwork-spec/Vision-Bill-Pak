import { MessageSquareText, HelpCircle } from 'lucide-react';
import { BillData } from '../types';

interface TaxGuideProps {
  bill: BillData;
}

export function TaxGuide({ bill }: TaxGuideProps) {
  const guides = [
    {
      title: 'FPA (Fuel Price Adjustment)',
      urdu: 'FPA ka matlab hai fuel ki qeemat mein izafa. Bijli banane ke liye jo tel ya gas istemal hoti hai, agar uski qeemat barh jaye toh yeh charges lagte hain.',
      tax: bill.fpa,
    },
    {
      title: 'Sales Tax',
      urdu: 'Yeh hakoomati tax hai jo har bill par lagta hai. Is waqt yeh 17% se 18% ke darmiyan hota hai jo ke direct hakoomat ke khazane mein jata hai.',
      tax: bill.taxes.salesTax,
    },
    {
      title: 'Electricity Duty',
      urdu: 'Yeh tax soobai hakoomat (Provincial Government) lagati hai bijli ke istemal par.',
      tax: bill.taxes.electricityDuty,
    },
    {
      title: 'Income Tax',
      urdu: 'Agar aapka bill aik khas had se barh jaye toh advance income tax lagta hai. Filers isay baad mein adjust karwa sakte hain.',
      tax: bill.taxes.incomeTax,
    }
  ].filter(g => g.tax > 0);

  if (guides.length === 0) return null;

  return (
    <div className="card-white p-8">
      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.25em] mb-8">Tax Samjhain</h3>
      
      <div className="bg-slate-900/50 p-6 rounded-2xl space-y-6 max-h-[400px] overflow-y-auto border border-slate-700/50">
        {guides.map((guide, idx) => (
          <div key={idx} className="border-l-4 border-emerald-500 pl-4 py-1">
            <p className="text-sm font-bold text-emerald-400 mb-1">{guide.title}</p>
            <p className="text-xs leading-relaxed text-slate-300 italic">
              "{guide.urdu}"
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
