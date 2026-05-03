import { Lightbulb, ArrowDownToLine, TrendingDown } from 'lucide-react';
import { BillData } from '../types';

interface SavingsTipsProps {
  bill: BillData;
}

export function SavingsTips({ bill }: SavingsTipsProps) {
  const getTips = () => {
    const tips = [];
    
    if (bill.totalUnits > 200) {
      tips.push({
        title: 'Protected Status Lost',
        desc: 'Aap 200 units se ooper nikal gaye hain. Is se unit ki qeemat kaafi barh jati hai. Koshish karein ke units 200 se neechay rakhein.',
        impact: 'High'
      });
    }

    if (bill.fpa > 1000) {
      tips.push({
        title: 'High Consumption Alert',
        desc: 'FPA zyada hai kyunke units zyada hain. Peak hours (6 PM - 10 PM) mein AC ya Iron ka istemal kam karein.',
        impact: 'Medium'
      });
    }

    tips.push({
      title: 'Solar Inverter Check',
      desc: 'Din ke waqt solar panel ka istemal barhayein agar mumkin ho toh net metering karwaein.',
      impact: 'Very High'
    });

    tips.push({
      title: 'Energy Efficient Devices',
      desc: 'Puray fans aur bulbs ko Inverter technology se badlein. Is se 40% tak bijli bachti hai.',
      impact: 'Long Term'
    });

    return tips;
  };

  const tips = getTips();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-lg">
          <Lightbulb className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-2xl font-display font-bold text-slate-100">Savings Recommendations</h2>
          <p className="text-slate-400 text-sm">AI-generated tips to lower your next bill.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {tips.map((tip, idx) => (
          <div key={idx} className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 border-l-4 border-l-amber-500 p-5 space-y-3 rounded-r-2xl">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-widest bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded">
                Impact: {tip.impact}
              </span>
              <TrendingDown className="w-4 h-4 text-amber-500" />
            </div>
            <h4 className="font-bold text-slate-200 text-sm">{tip.title}</h4>
            <p className="text-xs text-slate-400 leading-relaxed">{tip.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
