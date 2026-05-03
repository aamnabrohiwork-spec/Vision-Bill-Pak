import { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { BillData } from '../types';
import { formatCurrency, exportToCSV } from '../lib/utils';
import { Info, Zap, Calculator, ShieldCheck, ShieldAlert, Download, Activity, FileText, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';
import { ReactNode } from 'react';

interface BillDashboardProps {
  bill: BillData;
  children?: ReactNode;
}

export function BillDashboard({ bill, children }: BillDashboardProps) {
  const [showDeepDive, setShowDeepDive] = useState(false);
  const { t } = useLanguage();

  const handleExport = () => {
    exportToCSV([bill], `bill_${bill.consumerName}_${bill.billingMonth}`);
  };

  const taxData = [
    { name: t('Sales Tax'), value: bill.taxes.salesTax, color: '#f59e0b' },
    { name: t('Income Tax'), value: bill.taxes.incomeTax, color: '#fbbf24' },
    { name: t('Electricity Duty'), value: bill.taxes.electricityDuty, color: '#fcd34d' },
    { name: t('PTV Fee'), value: bill.taxes.ptvFee, color: '#fde68a' },
    { name: t('Other Taxes'), value: bill.taxes.others, color: '#fffbeb' },
    { name: t('Energy Cost'), value: bill.energyCost, color: '#10b981' },
  ].filter(d => d.value > 0);

  const billTypeName = bill.billType === 'Gas' ? 'gas' : 'bijli';

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Executive Card */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="card-white overflow-hidden relative border border-slate-700/50 bg-slate-800/80 backdrop-blur-md"
      >
        <div className="absolute top-0 left-0 w-1 h-full bg-pak-green" />
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-full text-xs font-semibold mb-4 border border-emerald-500/20">
              <ShieldCheck className="w-4 h-4" />
              {t('Success Message')}
            </div>
            <h2 className="text-2xl font-display font-semibold text-slate-100">
              {t('Analysis Complete')} <span className="text-pak-green font-bold text-2xl md:text-3xl">{bill.consumerName}</span>
            </h2>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-400 font-medium uppercase tracking-widest">{t('Total Amount')}</p>
            <p className="text-4xl md:text-5xl font-display font-bold text-pak-green">{formatCurrency(bill.totalAmount)}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-slate-900/50 p-5 rounded-2xl border border-slate-700/50 h-full flex flex-col justify-center">
            <p className="text-xs text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1"><Calendar className="w-3 h-3"/> {t('Due Date')}</p>
            <p className="text-lg font-semibold text-slate-100">{bill.dueDate || 'N/A'}</p>
          </div>
          <div className="bg-slate-900/50 p-5 rounded-2xl border border-slate-700/50 h-full flex flex-col justify-center">
            <p className="text-xs text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1"><FileText className="w-3 h-3"/> {t('Bill Type')}</p>
            <p className="text-lg font-semibold text-slate-100">{bill.billType || 'Electricity'}</p>
          </div>
          <div className="bg-slate-900/50 p-5 rounded-2xl border border-slate-700/50 h-full flex flex-col justify-center">
            <p className="text-xs text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1"><Zap className="w-3 h-3"/> {t('Units')}</p>
            <p className="text-lg font-semibold text-slate-100">{bill.totalUnits}</p>
          </div>
          <div className="bg-slate-900/50 p-5 rounded-2xl border border-slate-700/50 h-full flex flex-col justify-center">
            <p className="text-xs text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1"><Activity className="w-3 h-3"/> {t('Provider')}</p>
            <p className="text-lg font-semibold text-slate-100">{bill.provider || 'N/A'}</p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-700 p-5 rounded-2xl">
          <p className="text-lg text-slate-300 font-light border-l-2 border-amber-500 pl-4 tracking-wide">
            "Aap ka asal {billTypeName} ka khercha <span className="text-pak-green font-medium">{formatCurrency(bill.energyCost)}</span> hai, jabke <span className="text-amber-500 font-medium">{formatCurrency(bill.taxAmount)}</span> hukoomati taxes hain."
          </p>
        </div>
      </motion.div>

      {!showDeepDive && (
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }}
          className="flex justify-center mt-8"
        >
          <button 
            onClick={() => setShowDeepDive(true)}
            className="group relative px-8 py-4 bg-slate-800 text-slate-100 font-display font-semibold text-lg rounded-2xl transition-all hover:bg-slate-700 shadow-[0_0_20px_rgba(16,185,129,0.3)] border border-pak-green/50 hover:shadow-[0_0_30px_rgba(16,185,129,0.5)]"
          >
            <div className="flex items-center gap-3">
              <Activity className="w-5 h-5 text-pak-green group-hover:scale-110 transition-transform" />
              {t('Deep Dive')}
            </div>
          </button>
        </motion.div>
      )}

      <AnimatePresence>
        {showDeepDive && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-8"
          >
            <div className="flex justify-end mb-4">
              <button 
                onClick={handleExport}
                className="flex items-center gap-2 px-4 py-2 bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-300 rounded-2xl text-xs font-bold transition-all"
              >
                <Download className="w-4 h-4" />
                Export Data
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Financial Ratio Card */}
              <div className="card-white p-8 flex flex-col justify-center bg-slate-800/50 backdrop-blur-md border border-slate-700">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.25em] mb-6">Energy vs Tax Ratio</h3>
                
                <div className="space-y-6">
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-sm font-bold text-pak-green">Energy Cost</p>
                      <p className="text-2xl font-display font-semibold text-slate-100">{( (bill.energyCost) / bill.totalAmount * 100 ).toFixed(1)}%</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-amber-500">Total Taxes</p>
                      <p className="text-2xl font-display font-semibold text-slate-100">{( (bill.taxAmount) / bill.totalAmount * 100 ).toFixed(1)}%</p>
                    </div>
                  </div>

                  <div className="h-3 w-full bg-slate-700 rounded-2xl overflow-hidden flex shadow-inner">
                    <div 
                      className="h-full bg-pak-green transition-all" 
                      style={{ width: `${( (bill.energyCost) / bill.totalAmount * 100 )}%` }} 
                    />
                    <div 
                      className="h-full bg-amber-500 transition-all" 
                      style={{ width: `${( (bill.taxAmount) / bill.totalAmount * 100 )}%` }} 
                    />
                  </div>
                </div>
              </div>

              {/* Analytics Card */}
              <div className="card-white p-8 bg-slate-800/50 backdrop-blur-md border border-slate-700">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.25em] mb-8">Tax vs Energy Breakdown</h3>
                <div className="flex flex-col items-center">
                  <div className="h-[240px] w-full max-w-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={taxData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={8}
                          dataKey="value"
                          stroke="none"
                        >
                          {taxData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip 
                          formatter={(value: number) => formatCurrency(value)}
                          contentStyle={{ borderRadius: '16px', border: '1px solid #334155', backgroundColor: '#1e293b', color: '#f1f5f9' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-x-8 gap-y-2 w-full text-xs font-semibold text-slate-300">
                    {taxData.map((d, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-2xl" style={{ backgroundColor: d.color }}></div>
                        <span className="truncate">{d.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Detailed Breakdown */}
              <div className="card-white p-8 flex flex-col bg-slate-800/50 backdrop-blur-md border border-slate-700 lg:col-span-2">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.25em] mb-8">Detailed Stats</h3>
                <div className="space-y-4 flex-1">
                  <BreakdownRow label={t('Energy Cost')} value={formatCurrency(bill.energyCost)} />
                  <BreakdownRow label={t('Fuel Adjustment')} value={formatCurrency(bill.fpa)} />
                  <div className="pt-6 border-t border-slate-700 space-y-4">
                    <BreakdownRow label={t('Sales Tax')} value={formatCurrency(bill.taxes.salesTax)} />
                    <BreakdownRow label={t('Income Tax')} value={formatCurrency(bill.taxes.incomeTax)} />
                    <BreakdownRow label={t('Electricity Duty')} value={formatCurrency(bill.taxes.electricityDuty)} />
                    <BreakdownRow label={t('PTV Fee')} value={formatCurrency(bill.taxes.ptvFee)} />
                    <BreakdownRow label={t('Other Taxes')} value={formatCurrency(bill.taxes.others)} />
                  </div>
                  <div className="pt-6 border-t border-slate-700 space-y-4">
                    <BreakdownRow label={t('Total Amount')} value={formatCurrency(bill.totalAmount)} />
                  </div>
                </div>
              </div>
            </div>

            {children && (
              <div className="mt-8">
                {children}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function BreakdownRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center group">
      <span className="text-slate-400 text-sm group-hover:text-slate-100 transition-colors uppercase tracking-wide font-medium">{label}</span>
      <span className="font-semibold text-slate-100 font-mono tracking-tighter">{value}</span>
    </div>
  );
}

