import { useState, useMemo } from 'react';
import { History, Calendar, Trash2, TrendingUp, Filter, Download } from 'lucide-react';
import { BillData } from '../types';
import { formatCurrency, exportToCSV } from '../lib/utils';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface BillHistoryProps {
  bills: BillData[];
  onSelect: (bill: BillData) => void;
  onDelete: (id: string) => void;
}

export function BillHistory({ bills, onSelect, onDelete }: BillHistoryProps) {
  const [selectedMonth, setSelectedMonth] = useState<string>('all');

  const handleExportHistory = () => {
    exportToCSV(filteredBills, `electricity_bill_history_${selectedMonth}`);
  };

  // Get unique billing months for the filter
  const uniqueMonths = useMemo(() => {
    const months = new Set<string>();
    bills.forEach(bill => {
      if (bill.billingMonth) months.add(bill.billingMonth);
    });
    return Array.from(months).sort();
  }, [bills]);

  // Filter bills based on selected month
  const filteredBills = useMemo(() => {
    if (selectedMonth === 'all') return bills;
    return bills.filter(bill => bill.billingMonth === selectedMonth);
  }, [bills, selectedMonth]);

  if (bills.length === 0) return null;

  // Prepare data for trend chart (sorted by date ascending)
  const chartData = [...filteredBills]
    .sort((a, b) => new Date(a.extractedAt).getTime() - new Date(b.extractedAt).getTime())
    .map(bill => ({
      date: new Date(bill.extractedAt).toLocaleDateString('en-PK', { month: 'short', day: 'numeric' }),
      units: bill.totalUnits,
      amount: bill.totalAmount,
      month: bill.billingMonth,
    }));

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-pak-green/20 text-pak-green flex items-center justify-center shadow-lg border border-pak-green/30">
            <History className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-display font-bold text-slate-100">History & Trends</h2>
            <p className="text-slate-400 text-sm">View and compare your previous bill scans.</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 px-4 py-2 rounded-2xl shadow-sm">
            <Filter className="w-4 h-4 text-slate-400" />
            <select 
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="text-sm font-bold text-slate-600 bg-transparent border-none focus:ring-0 cursor-pointer outline-none min-w-[120px]"
            >
              <option value="all">All Months</option>
              {uniqueMonths.map(month => (
                <option key={month} value={month}>{month}</option>
              ))}
            </select>
          </div>
          
          <button 
            onClick={handleExportHistory}
            disabled={filteredBills.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-2xl text-sm font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)]"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export History</span>
          </button>
        </div>
      </div>

      {/* Trend Chart Section */}
      {filteredBills.length > 1 && (
        <div className="card-white p-6 md:p-8 animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="w-4 h-4 text-pak-green" />
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-[0.25em]">Consumption & Cost Trend</h3>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 600, fill: '#cbd5e1' }} 
                  dy={10}
                />
                <YAxis 
                  yAxisId="left"
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontBold: 600, fill: '#10b981' }}
                />
                <YAxis 
                  yAxisId="right" 
                  orientation="right"
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontBold: 600, fill: '#94a3b8' }}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: '1px solid #334155', backgroundColor: '#1e293b', color: '#f8fafc', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.3)' }}
                  formatter={(value: any, name: string) => [
                    name === 'amount' ? formatCurrency(value) : value, 
                    name === 'amount' ? 'Amount (PKR)' : 'Units'
                  ]}
                />
                <Legend iconType="circle" />
                <Line 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="amount" 
                  stroke="#10b981" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#1e293b' }}
                  activeDot={{ r: 6 }}
                  name="Cost (PKR)"
                />
                <Line 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="units" 
                  stroke="#cbd5e1" 
                  strokeWidth={2} 
                  strokeDasharray="5 5"
                  dot={{ r: 4, fill: '#cbd5e1', strokeWidth: 2, stroke: '#1e293b' }}
                  name="Units"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="overflow-x-auto pb-4">
        <div className="flex gap-4">
          {filteredBills.length === 0 ? (
            <div className="w-full py-12 text-center card-white border-dashed bg-transparent">
              <p className="text-slate-400 font-medium italic">No bills found for this month.</p>
            </div>
          ) : (
            filteredBills.map((bill) => (
              <div
                key={bill.id}
                onClick={() => onSelect(bill)}
                className="flex-shrink-0 w-64 glass p-5 rounded-3xl cursor-pointer hover:border-pak-green/40 hover:scale-[1.02] transition-all group relative"
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(bill.id!);
                  }}
                  className="absolute top-4 right-4 p-2 opacity-0 group-hover:opacity-100 hover:bg-red-50 text-red-400 rounded-full transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">
                  <Calendar className="w-3 h-3" />
                  {new Date(bill.extractedAt).toLocaleDateString()}
                </div>
                <h4 className="font-bold text-slate-100 truncate mb-1">{bill.consumerName}</h4>
                <p className="text-xs text-slate-400 mb-4">{bill.billingMonth}</p>
                
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Units</p>
                    <p className="font-bold text-slate-300">{bill.totalUnits}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Total</p>
                    <p className="font-bold text-pak-green">{formatCurrency(bill.totalAmount)}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
