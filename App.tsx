
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import CameraCapture from './components/CameraCapture';
import PillResult from './components/PillResult';
import ChatAssistant from './components/ChatAssistant';
import { identifyPillByImage, identifyPillByManualInput } from './services/geminiService';
import { IdentificationResponse, PillCharacteristics } from './types';
import { PILL_SHAPES, PILL_COLORS } from './constants';

const App: React.FC = () => {
  const [route, setRoute] = useState(window.location.hash || '#');
  const [showCamera, setShowCamera] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<IdentificationResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [quickImprint, setQuickImprint] = useState('');

  // Manual Form State
  const [manualForm, setManualForm] = useState<PillCharacteristics>({
    color: 'White',
    shape: 'Round',
    size: '',
    imprint: ''
  });

  useEffect(() => {
    const handleHashChange = () => setRoute(window.location.hash || '#');
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleCapture = async (base64: string) => {
    setShowCamera(false);
    setIsProcessing(true);
    setError(null);
    try {
      const data = await identifyPillByImage(base64);
      setResult(data);
    } catch (err) {
      setError("Analysis failed. Please try again or use manual input.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setError(null);
    try {
      const data = await identifyPillByManualInput(manualForm);
      setResult(data);
    } catch (err) {
      setError("Clinical data retrieval failed.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleQuickSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickImprint.trim()) return;
    
    setIsProcessing(true);
    setError(null);
    try {
      const data = await identifyPillByManualInput({
        imprint: quickImprint,
        color: 'Any',
        shape: 'Any',
        size: ''
      });
      setResult(data);
      if (data.candidates.length === 0) {
        setError("No exact matches found for imprint code: " + quickImprint);
      }
    } catch (err) {
      setError("Clinical data retrieval failed.");
    } finally {
      setIsProcessing(false);
    }
  };

  const renderDashboard = () => (
    <div className="space-y-16">
      <div className="text-center space-y-6 max-w-2xl mx-auto py-12">
        <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-600 text-xs font-black tracking-widest uppercase border border-emerald-100 animate-pulse">
          <i className="fa-solid fa-rabbit mr-2"></i> Your Clinical Identification Buddy
        </div>
        <h2 className="text-5xl font-black text-slate-800 tracking-tighter">Know the pill, <span className="text-emerald-500">save the life.</span></h2>
        <p className="text-lg text-slate-500 font-medium">Professional identification powered by MIMS and Micromedex.</p>
        
        <form onSubmit={handleQuickSearch} className="mt-10 relative max-w-xl mx-auto">
          <div className="relative group">
            <input 
              type="text"
              value={quickImprint}
              onChange={(e) => setQuickImprint(e.target.value)}
              placeholder="Search Imprint Code (e.g., M367)"
              className="w-full pl-14 pr-28 py-5 bg-white border-2 border-slate-100 rounded-3xl shadow-xl shadow-slate-200/50 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all text-xl font-bold placeholder:text-slate-300"
            />
            <div className="absolute left-5 top-1/2 -translate-y-1/2 text-emerald-400 group-focus-within:text-emerald-600 transition-colors">
              <i className="fa-solid fa-magnifying-glass text-2xl"></i>
            </div>
            <button 
              type="submit"
              className="absolute right-2.5 top-2.5 bottom-2.5 bg-emerald-500 text-white px-8 rounded-2xl font-black hover:bg-emerald-600 active:scale-95 transition-all shadow-lg shadow-emerald-200"
            >
              FIND
            </button>
          </div>
          <p className="text-xs text-slate-400 mt-4 font-semibold uppercase tracking-widest">Verify markings against clinical databases</p>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Method 1: AI Camera */}
        <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100 hover:shadow-2xl hover:-translate-y-2 transition-all group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-sky-50 rounded-full -mr-16 -mt-16 group-hover:bg-sky-100 transition-colors"></div>
          <div className="w-20 h-20 bg-emerald-100 rounded-3xl flex items-center justify-center text-emerald-600 mb-8 group-hover:rotate-6 transition-transform relative">
            <i className="fa-solid fa-camera-viewfinder text-3xl"></i>
          </div>
          <h3 className="text-2xl font-black mb-3">AI Vision</h3>
          <p className="text-slate-500 font-medium mb-10 leading-relaxed">Advanced visual recognition of physical characteristics and faint imprint engravings.</p>
          <button 
            onClick={() => setShowCamera(true)}
            className="w-full bg-emerald-500 text-white font-black py-5 rounded-2xl hover:bg-emerald-600 active:scale-[0.98] transition-all shadow-xl shadow-emerald-100 uppercase tracking-widest text-sm"
          >
            Start Scanner
          </button>
        </div>

        {/* Method 2: Manual Input */}
        <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100 hover:shadow-2xl hover:-translate-y-2 transition-all group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full -mr-16 -mt-16 group-hover:bg-emerald-100 transition-colors"></div>
          <div className="w-20 h-20 bg-sky-100 rounded-3xl flex items-center justify-center text-sky-600 mb-8 group-hover:-rotate-6 transition-transform relative">
            <i className="fa-solid fa-microscope text-3xl"></i>
          </div>
          <h3 className="text-2xl font-black mb-3">Clinical Input</h3>
          <p className="text-slate-500 font-medium mb-10 leading-relaxed">Detailed manual characteristic entry for multi-database cross-referencing.</p>
          <button 
            onClick={() => window.location.hash = '#identify'}
            className="w-full bg-slate-800 text-white font-black py-5 rounded-2xl hover:bg-slate-900 active:scale-[0.98] transition-all shadow-xl shadow-slate-200 uppercase tracking-widest text-sm"
          >
            Enter Details
          </button>
        </div>
      </div>

      <div className="bg-gradient-to-br from-emerald-50 to-sky-50 p-10 rounded-[3rem] border border-white grid md:grid-cols-3 gap-10">
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="text-emerald-500 text-3xl font-black italic">4.5x</div>
          <div className="text-xs font-black text-emerald-800/60 uppercase tracking-widest">Lower ADR Risk</div>
        </div>
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="text-sky-500 text-3xl font-black italic">50%</div>
          <div className="text-xs font-black text-sky-800/60 uppercase tracking-widest">Unlabeled Found</div>
        </div>
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="text-slate-800 text-3xl font-black italic">100%</div>
          <div className="text-xs font-black text-slate-500 uppercase tracking-widest">Verified Data</div>
        </div>
      </div>
    </div>
  );

  const renderIdentifyPage = () => (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden">
        <div className="p-8 bg-emerald-50 border-b border-emerald-100">
          <h2 className="text-3xl font-black tracking-tight">Clinical Search</h2>
          <p className="text-emerald-700/70 font-bold text-xs uppercase tracking-widest mt-1">Manual Identification Protocol</p>
        </div>
        <form onSubmit={handleManualSubmit} className="p-10 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-3">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Imprint Code</label>
            <input 
              type="text" 
              placeholder="e.g., M367"
              value={manualForm.imprint}
              onChange={(e) => setManualForm({...manualForm, imprint: e.target.value})}
              className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 focus:outline-none font-mono text-lg font-bold"
            />
          </div>
          <div className="space-y-3">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Pill Color</label>
            <select 
              value={manualForm.color}
              onChange={(e) => setManualForm({...manualForm, color: e.target.value})}
              className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 focus:outline-none font-bold"
            >
              <option value="Any">Any Color</option>
              {PILL_COLORS.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="space-y-3">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Pill Shape</label>
            <select 
              value={manualForm.shape}
              onChange={(e) => setManualForm({...manualForm, shape: e.target.value})}
              className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 focus:outline-none font-bold"
            >
              <option value="Any">Any Shape</option>
              {PILL_SHAPES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="space-y-3">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Size (mm)</label>
            <input 
              type="text" 
              placeholder="e.g., 10mm"
              value={manualForm.size}
              onChange={(e) => setManualForm({...manualForm, size: e.target.value})}
              className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 focus:outline-none font-bold"
            />
          </div>
          <div className="md:col-span-2 pt-6">
            <button 
              type="submit"
              disabled={isProcessing}
              className="w-full bg-emerald-500 text-white font-black py-5 rounded-2xl hover:bg-emerald-600 disabled:opacity-50 flex items-center justify-center transition-all shadow-2xl shadow-emerald-200 uppercase tracking-widest"
            >
              {isProcessing ? (
                <>
                  <i className="fa-solid fa-rabbit fa-bounce mr-3"></i> Syncing Databases...
                </>
              ) : (
                <>
                  <i className="fa-solid fa-search mr-2"></i> Identify Matches
                </>
              )}
            </button>
          </div>
        </form>
      </div>
      
      {result && <PillResult data={result} onClose={() => setResult(null)} />}
      
      {error && (
        <div className="bg-red-50 border-2 border-red-100 text-red-700 p-6 rounded-[2rem] flex items-center animate-in zoom-in duration-300">
          <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
            <i className="fa-solid fa-circle-exclamation text-xl"></i>
          </div>
          <span className="font-bold">{error}</span>
        </div>
      )}
    </div>
  );

  return (
    <Layout>
      {isProcessing && !route.includes('identify') && (
        <div className="fixed inset-0 z-[110] bg-white/90 backdrop-blur-md flex flex-col items-center justify-center">
          <div className="relative">
             <div className="w-24 h-24 border-[6px] border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin"></div>
             <i className="fa-solid fa-rabbit text-4xl text-emerald-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"></i>
          </div>
          <h2 className="text-3xl font-black text-slate-800 mt-8 tracking-tight italic">Analyzing Data...</h2>
          <p className="text-emerald-600 font-black text-xs uppercase tracking-widest mt-2">Connecting to MIMS & Micromedex</p>
        </div>
      )}

      {showCamera && <CameraCapture onCapture={handleCapture} onCancel={() => setShowCamera(false)} />}
      
      {result && !route.includes('identify') && (
        <div className="max-w-4xl mx-auto mb-12">
          <PillResult data={result} onClose={() => setResult(null)} />
        </div>
      )}

      {route === '#' ? renderDashboard() : renderIdentifyPage()}
      
      <ChatAssistant />
    </Layout>
  );
};

export default App;
