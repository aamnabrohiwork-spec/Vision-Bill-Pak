import { useState, useEffect, ReactNode } from 'react';
import { collection, addDoc, getDocs, query, orderBy, deleteDoc, doc, limit, where } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError, signInWithGoogle, signOutUser } from './services/firebase';
import { analyzeBillImage } from './services/gemini';
import { BillData, AnalysisStatus } from './types';
import { BillUpload } from './components/BillUpload';
import { BillDashboard } from './components/BillDashboard';
import { StatusTimeline } from './components/StatusTimeline';
import { TaxGuide } from './components/TaxGuide';
import { SavingsTips } from './components/SavingsTips';
import { BillHistory } from './components/BillHistory';
import { Search, Zap, AlertCircle, LogIn, LogOut, User as UserIcon, History, Globe, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from './context/AuthContext';
import { useLanguage } from './context/LanguageContext';

function FeatureCard({ icon, title, desc, delay }: { icon: ReactNode, title: string, desc: string, delay: number }) {
  return (
    <motion.div
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay }}
      className="card-white p-8 group hover:border-pak-green/30 transition-all"
    >
      <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-6 group-hover:bg-emerald-500/20 group-hover:scale-110 transition-all shadow-inner">
        {icon}
      </div>
      <h4 className="text-xl font-bold text-slate-50 mb-3">{title}</h4>
      <p className="text-sm text-slate-300 leading-relaxed font-medium">
        {desc}
      </p>
    </motion.div>
  );
}

function LandingView({ onStart }: { onStart: () => void, key?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col items-center justify-center max-w-6xl mx-auto py-8 md:py-12 px-6 gap-12 md:gap-16 min-h-[calc(100vh-12rem)]"
    >
      <section className="text-center space-y-6">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-50 to-teal-50 text-pak-green rounded-full text-xs font-bold uppercase tracking-widest border border-emerald-100 shadow-sm backdrop-blur-sm"
        >
          <Zap className="w-4 h-4 fill-pak-green" />
          AI-Powered Billing Intelligence
        </motion.div>

        <motion.h2
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-5xl md:text-7xl font-display font-extrabold text-slate-100 tracking-tight leading-[1.1] max-w-4xl mx-auto"
        >
          Analyze Electricity & <br />
          <span className="text-pak-green">Gas Bills in seconds.</span>
        </motion.h2>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed"
        >
          Stop guessing. Let Gemini AI analyze your taxes and predict your costs in seconds.
        </motion.p>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="pt-4"
        >
          <button
            onClick={onStart}
            className="px-8 py-4 bg-gradient-to-r from-pak-green to-teal-600 text-white rounded-2xl text-lg font-bold shadow-xl shadow-pak-green/30 hover:shadow-2xl hover:shadow-pak-green/40 hover:-translate-y-1 active:translate-y-0 transition-all flex items-center gap-3 mx-auto group"
          >
            Get Started
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
              <Search className="w-4 h-4" />
            </div>
          </button>
        </motion.div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl">
        <FeatureCard
          icon={<Search className="w-6 h-6" />}
          title="AI Extraction"
          desc="Automatic data capture from LESCO, K-Electric, and IESCO bills with 99% accuracy."
          delay={0.4}
        />
        <FeatureCard
          icon={<AlertCircle className="w-6 h-6" />}
          title="Tax Explainer"
          desc="Understand complex taxes (FPA, Sales Tax, Duties) in plain language and simple Roman Urdu."
          delay={0.5}
        />
        <FeatureCard
          icon={<History className="w-6 h-6" />}
          title="Smart Archive"
          desc="Securely store your billing history and track consumption trends over time with Firebase."
          delay={0.6}
        />
      </section>
    </motion.div>
  );
}

export default function App() {
  const { user, loading: authLoading } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();
  const [showAnalyzer, setShowAnalyzer] = useState(false);
  const [status, setStatus] = useState<AnalysisStatus>('idle');
  const [currentBill, setCurrentBill] = useState<BillData | null>(null);
  const [history, setHistory] = useState<BillData[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    if (!authLoading) {
      loadHistory();
    }
  }, [user, authLoading]);

  const loadHistory = async () => {
    try {
      const billsRef = collection(db, 'bills');
      const userId = user?.uid || 'anonymous';
      const q = query(
        billsRef,
        where('userId', '==', userId),
        orderBy('extractedAt', 'desc'),
        limit(10)
      );
      const querySnapshot = await getDocs(q);
      const bills = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as BillData));
      setHistory(bills);
    } catch (err) {
      console.error("Failed to load history", err);
    }
  };

  const handleUpload = async (file: File) => {
    setStatus('scanning');
    setError(null);
    setCurrentBill(null);

    const reader = new FileReader();
    reader.onload = async () => {
      let isCancelled = false;
      try {
        const base64 = (reader.result as string).split(',')[1];

        setTimeout(() => { if (!isCancelled) setStatus('extracting') }, 1500);
        setTimeout(() => { if (!isCancelled) setStatus('analyzing') }, 3000);

        const analyzedData = await analyzeBillImage(base64, file.type);
        isCancelled = true;

        const billToSave = {
          ...analyzedData,
          userId: user?.uid || 'anonymous'
        };

        const docRef = await addDoc(collection(db, 'bills'), billToSave);
        const finalBill = { ...billToSave, id: docRef.id };

        setCurrentBill(finalBill);
        setHistory(prev => [finalBill, ...prev.slice(0, 9)]);
        setStatus('complete');
      } catch (err) {
        console.error("Gemini API Error:", err);
        isCancelled = true;
        setError("Afsos! Bill analyze nahi ho saka. Please try a clearer image.");
        setStatus('error');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'bills', id));
      setHistory(prev => prev.filter(b => b.id !== id));
      if (currentBill?.id === id) setCurrentBill(null);
    } catch (err) {
      console.error("Delete failed", err);
    }
  };

  if (authLoading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-12 h-12 border-4 border-pak-green border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="w-full max-w-6xl h-full glass rounded-[2rem] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-700">
      {/* Navigation */}
      <nav className="bg-slate-900/80 px-8 py-4 border-b border-slate-700/50 flex justify-between items-center">
        <div
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => setShowAnalyzer(false)}
        >
          <div className="w-10 h-10 bg-pak-green rounded-2xl flex items-center justify-center shadow-lg shadow-pak-green/20">
            <Zap className="w-6 h-6 text-slate-900 fill-slate-900" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">
            Vision-Bill <span className="text-pak-green">Pak</span>
          </h1>
        </div>

        <div className="flex items-center gap-4 text-sm font-medium text-slate-400">
          <div className="hidden md:flex items-center gap-6 mr-4 border-r border-slate-700/50 pr-6">
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-2 text-slate-400 hover:text-pak-green transition-colors font-bold uppercase tracking-wider text-xs"
            >
              <Globe className="w-4 h-4" />
              {language === 'en' ? 'UR' : 'EN'}
            </button>
            {showAnalyzer && (
              <button
                onClick={() => { 
                  setCurrentBill(null); 
                  setStatus('idle'); 
                  document.getElementById('main-scroll-area')?.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-emerald-400 hover:text-emerald-300 transition-colors font-bold"
              >
                New Analysis
              </button>
            )}
            {user || isGuest ? (
              <div className="flex items-center gap-3">
                {user?.photoURL ? (
                  <img src={user.photoURL} className="w-8 h-8 rounded-full border border-emerald-500/50" alt="profile" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
                    <UserIcon className="w-4 h-4 text-emerald-400" />
                  </div>
                )}
                <button 
                  onClick={() => {
                    if (user) signOutUser();
                    setIsGuest(false);
                  }} 
                  className="flex items-center gap-2 hover:text-emerald-400 transition-colors font-bold text-slate-300"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  if (showAnalyzer) {
                    document.getElementById('login-required-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  } else {
                    setShowLoginModal(true);
                  }
                }}
                className="flex items-center gap-2 text-emerald-400 hover:text-emerald-300 transition-colors font-bold"
              >
                <LogIn className="w-4 h-4" />
                Login for History
              </button>
            )}
          </div>
          <span className="hidden sm:inline">Analysis Active</span>
          <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div>
        </div>
      </nav>

      <main id="main-scroll-area" className="flex-1 overflow-y-auto overflow-x-hidden">
        <AnimatePresence mode="wait">
          {!showAnalyzer ? (
            <LandingView key="landing" onStart={() => setShowAnalyzer(true)} />
          ) : (
            <motion.div
              key="analyzer"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-6 md:p-8 space-y-8"
            >
              <div className="grid grid-cols-12 gap-8">
                {/* Left Side: Upload & Status */}
                <div className={`col-span-12 lg:col-span-4 flex flex-col gap-8 transition-all duration-500 ${currentBill ? 'lg:col-span-3' : ''}`}>
                  <div className="card-white flex flex-col h-full min-h-[400px]">
                    <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-200">
                      <Search className="w-5 h-5 text-pak-green" />
                      Analyze Bill
                    </h2>

                    <BillUpload onUpload={handleUpload} isLoading={status !== 'idle' && status !== 'complete' && status !== 'error'} />

                    <AnimatePresence>
                      {error && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="mt-4 p-3 bg-red-50 border border-red-100 rounded-xl flex items-center gap-2 text-red-700"
                        >
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <p className="text-xs font-semibold">{error}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="mt-auto pt-8">
                      <StatusTimeline status={status} />
                    </div>
                  </div>
                </div>

                {/* Right Side: Results */}
                <div className={`col-span-12 lg:col-span-8 space-y-8 transition-all duration-500 ${currentBill ? 'lg:col-span-9' : ''}`}>
                  {!currentBill && (
                    <div className="h-full flex items-center justify-center w-full lg:border-l border-slate-800/50 min-h-[400px] relative px-6">
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-emerald-500 opacity-[0.08] blur-3xl rounded-full pointer-events-none"></div>
                      
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="flex flex-col items-center justify-center max-w-md text-center relative z-10"
                      >
                        <motion.h3 
                          className="text-3xl font-bold mb-4 font-display bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent flex flex-wrap justify-center w-full"
                          variants={{
                            hidden: { opacity: 0 },
                            visible: {
                              opacity: 1,
                              transition: { staggerChildren: 0.04, delayChildren: 0.2 }
                            }
                          }}
                          initial="hidden"
                          animate="visible"
                        >
                          {Array.from("Don't just pay—understand.").map((letter, index) => (
                            <motion.span 
                              key={index}
                              variants={{
                                hidden: { opacity: 0, y: 10 },
                                visible: { opacity: 1, y: 0 }
                              }}
                            >
                              {letter === " " ? "\u00A0" : letter}
                            </motion.span>
                          ))}
                        </motion.h3>

                        <div className="flex flex-col items-center gap-3 mt-2">
                          <p className="text-sm text-slate-400 leading-relaxed font-medium max-w-sm">
                            Billing shouldn't be stressful. Analyze your taxes and consumption first so you know exactly what you are paying for.
                          </p>
                          <AnimatePresence>
                            {(status !== 'idle' && status !== 'complete' && status !== 'error') && (
                              <motion.div 
                                initial={{ opacity: 0, scale: 0.5 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.5 }}
                                className="flex shrink-0 mt-4"
                              >
                                <span className="relative flex h-4 w-4">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500"></span>
                                </span>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </motion.div>
                    </div>
                  )}

                  <AnimatePresence>
                    {currentBill && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="space-y-8"
                      >
                        <BillDashboard bill={currentBill}>
                          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                            <TaxGuide bill={currentBill} />
                            <div className="bg-slate-800 border border-slate-700 text-slate-100 p-6 rounded-2xl flex flex-col justify-between shadow-xl">
                              <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-2xl bg-pak-green/20 flex items-center justify-center">
                                    <Zap className="w-4 h-4 text-pak-green" />
                                  </div>
                                  <p className="text-xs font-bold text-pak-green uppercase tracking-widest">Quick Reco</p>
                                </div>
                                <p className="text-lg leading-snug">
                                  {currentBill.totalUnits > 400
                                    ? "Units are high! Target consumption under 300 to avoid additional peak-load surcharges."
                                    : "Good job! Stay under 200 units to maintain 'Protected' consumer subsidies."}
                                </p>
                              </div>
                              <button className="mt-6 w-full py-2.5 rounded-2xl bg-slate-700/50 border border-slate-600 text-sm font-bold hover:bg-slate-700 transition-all text-slate-200">
                                View Detailed Tips Below
                              </button>
                            </div>
                          </div>

                          <SavingsTips bill={currentBill} />
                        </BillDashboard>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* History Footer for Analyzer */}
              <div className="pt-8 border-t border-slate-800">
                {(user || isGuest) ? (
                  <BillHistory bills={history} onSelect={setCurrentBill} onDelete={handleDelete} />
                ) : (
                  <div id="login-required-section" className="text-center py-16 bg-slate-800/30 rounded-[2rem] border border-slate-700/50">
                    <History className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold text-slate-200 mb-2 font-display">History is locked</h3>
                    <p className="text-slate-400 mb-8 max-w-sm mx-auto text-sm leading-relaxed">Please login or continue as a guest to securely view your previous bill analyses and consumption trends.</p>
                    <button 
                      onClick={() => setShowLoginModal(true)}
                      className="px-8 py-3 bg-emerald-500 text-slate-950 rounded-xl font-bold shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)] hover:bg-emerald-400 transition-all"
                    >
                      Login to View History
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="bg-slate-900/50 px-8 py-4 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em]">© 2024 VISION-BILL PAK • SMART ANALYTICS</p>
        <div className="flex gap-6">
          <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            SECURE CLOUD
          </div>
          <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            REAL-TIME EXTRACTION
          </div>
        </div>
      </footer>

      {/* Login Modal */}
      <AnimatePresence>
        {showLoginModal && (
          <div 
            className="fixed top-0 left-0 w-screen h-screen z-[9999] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-[8px]"
            onClick={() => setShowLoginModal(false)}
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-800 border border-slate-700 p-8 rounded-[2rem] w-[90%] md:max-w-md shadow-2xl relative"
            >
              <button 
                onClick={() => setShowLoginModal(false)}
                className="absolute top-6 right-6 text-slate-400 hover:text-slate-100 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
              <h2 className="text-2xl font-bold text-slate-100 mb-2 font-display">Sign In</h2>
              <p className="text-slate-400 mb-8 text-sm leading-relaxed">Sign in to save and compare your bills over time, or continue as a guest for a temporary session.</p>
              
              <div className="space-y-4">
                <button 
                  onClick={() => { signInWithGoogle(); setShowLoginModal(false); }}
                  className="w-full py-3.5 px-4 bg-slate-900 hover:bg-slate-950 border border-slate-700 rounded-xl text-slate-100 font-bold transition-all flex items-center justify-center gap-3 shadow-inner"
                >
                  <Globe className="w-5 h-5 text-emerald-400" />
                  Sign in with Google
                </button>
                
                <div className="flex items-center gap-4 my-6">
                  <div className="h-px bg-slate-700 flex-1"></div>
                  <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">OR</span>
                  <div className="h-px bg-slate-700 flex-1"></div>
                </div>

                <button 
                  onClick={() => { setIsGuest(true); setShowLoginModal(false); }}
                  className="w-full py-3.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl font-bold transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)] flex items-center justify-center gap-3"
                >
                  <UserIcon className="w-5 h-5" />
                  Continue as Guest
                </button>
              </div>

              <button 
                onClick={() => setShowLoginModal(false)}
                className="mt-6 w-full py-2 text-sm text-slate-500 hover:text-slate-300 font-bold transition-colors"
              >
                Cancel
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
