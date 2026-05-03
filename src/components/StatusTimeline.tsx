import { motion } from 'motion/react';
import { Check, Loader2, Search, FileText, BrainCircuit } from 'lucide-react';
import { AnalysisStatus } from '../types';

interface StatusTimelineProps {
  status: AnalysisStatus;
}

const steps = [
  { id: 'scanning', label: 'Scanning', icon: Search, color: 'bg-blue-500' },
  { id: 'extracting', label: 'Extracting', icon: FileText, color: 'bg-amber-500' },
  { id: 'analyzing', label: 'Analyzing', icon: BrainCircuit, iconColor: 'text-purple-500' },
];

export function StatusTimeline({ status }: StatusTimelineProps) {
  if (status === 'idle' || status === 'error') return null;

  const getStepStatus = (stepId: string) => {
    const statusOrder = ['idle', 'scanning', 'extracting', 'analyzing', 'complete'];
    const currentIndex = statusOrder.indexOf(status);
    const stepIndex = statusOrder.indexOf(stepId);

    if (currentIndex > stepIndex) return 'complete';
    if (currentIndex === stepIndex) return 'active';
    return 'pending';
  };

  return (
    <div className="w-full space-y-6">
      <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.25em] mb-4">Pipeline Status</h3>
      <div className="space-y-4">
        {steps.map((step) => {
          const stepStatus = getStepStatus(step.id);
          const Icon = step.icon;

          return (
            <div key={step.id} className={`flex gap-4 items-center transition-opacity duration-500 ${stepStatus === 'pending' ? 'opacity-30' : 'opacity-100'}`}>
              <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                stepStatus === 'complete' ? 'bg-pak-green border-pak-green text-white' : 
                stepStatus === 'active' ? 'border-pak-green text-pak-green' : 'border-slate-700 text-slate-600'
              }`}>
                {stepStatus === 'complete' ? <Check className="w-4 h-4" /> : 
                 stepStatus === 'active' ? <div className="w-2 h-2 rounded-full bg-pak-green animate-pulse" /> :
                 <Icon className="w-4 h-4" />}
              </div>
              <div>
                <p className={`text-sm font-bold ${stepStatus === 'active' ? 'text-pak-green' : 'text-slate-200'}`}>{step.label}</p>
                {stepStatus === 'complete' && <p className="text-[10px] text-slate-400 font-medium">Verified ✓</p>}
                {stepStatus === 'active' && <p className="text-[10px] text-pak-green font-medium animate-pulse">Running AI Model...</p>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
