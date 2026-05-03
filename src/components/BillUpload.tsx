import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Image as ImageIcon, Camera } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface BillUploadProps {
  onUpload: (file: File) => void;
  isLoading: boolean;
}

export function BillUpload({ onUpload, isLoading }: BillUploadProps) {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onUpload(acceptedFiles[0]);
    }
  }, [onUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    disabled: isLoading,
    multiple: false,
  } as any);

  return (
    <div
      {...getRootProps()}
      className={cn(
        "relative group cursor-pointer transition-all duration-300",
        "w-full rounded-2xl overflow-hidden",
        "border-2 border-dashed",
        isDragActive ? "border-pak-green bg-pak-green/5 shadow-inner" : "border-slate-700 bg-slate-800/50 hover:border-pak-green/40 hover:bg-slate-800/80",
        isLoading && "opacity-50 cursor-not-allowed"
      )}
    >
      <input {...getInputProps()} />
      <div className="p-10 flex flex-col items-center text-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-slate-900 shadow-md flex items-center justify-center text-pak-green border border-slate-700 group-hover:scale-110 transition-transform">
          {isDragActive ? <Upload className="w-8 h-8 animate-bounce" /> : <ImageIcon className="w-8 h-8" />}
        </div>

        <div className="space-y-1">
          <p className="text-sm font-bold text-slate-100">
            {isDragActive ? "Drop here" : "Choose Bill File"}
          </p>
          <p className="text-[11px] text-slate-400 max-w-[200px] mx-auto leading-tight font-medium">
            LESCO, K-Electric, or IESCO bill images supported.
          </p>
        </div>
        
        <button className="mt-2 bg-emerald-500 text-slate-950 px-8 py-2 rounded-full text-xs font-bold shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)] hover:bg-emerald-400 transition-all">
          Upload Image
        </button>
      </div>

      {isLoading && (
        <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 border-4 border-pak-green border-t-transparent rounded-full animate-spin" />
            <p className="text-pak-green font-bold uppercase tracking-widest text-xs">AI Initializing...</p>
          </div>
        </div>
      )}
    </div>
  );
}
