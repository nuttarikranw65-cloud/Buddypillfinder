
import React, { useState } from 'react';
import { ClinicalInfo, IdentificationResponse } from '../types';

interface PillResultProps {
  data: IdentificationResponse;
  onClose: () => void;
}

const PillResult: React.FC<PillResultProps> = ({ data, onClose }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const info = data.candidates[selectedIndex];

  if (!info) return null;

  const getConfidenceColor = (score: number) => {
    if (score > 0.8) return 'text-emerald-600';
    if (score > 0.5) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-emerald-100 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="bg-emerald-50 px-6 py-5 flex justify-between items-center border-b border-emerald-100">
        <div className="flex-1">
          <div className="flex items-center space-x-3">
            <h2 className="text-2xl font-bold text-slate-800">{info.drugName}</h2>
            {info.imprintFound && (
              <span className="bg-emerald-500 text-white px-3 py-1 rounded-full text-xs font-mono font-bold shadow-sm">
                IMPRINT: {info.imprintFound}
              </span>
            )}
          </div>
          <p className={`text-xs font-bold uppercase tracking-widest mt-1 ${getConfidenceColor(info.confidenceScore)}`}>
            <i className="fa-solid fa-shield-check mr-1"></i> AI Confidence: {Math.round(info.confidenceScore * 100)}%
          </p>
        </div>
        <button 
          onClick={onClose}
          className="text-emerald-400 hover:text-emerald-600 p-2 hover:bg-white rounded-full transition-all shadow-sm"
        >
          <i className="fa-solid fa-times text-xl"></i>
        </button>
      </div>

      {data.candidates.length > 1 && (
        <div className="bg-slate-50 border-b border-slate-100 p-3 overflow-x-auto whitespace-nowrap scrollbar-hide">
          <div className="flex space-x-3">
            {data.candidates.map((c, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedIndex(idx)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  selectedIndex === idx 
                    ? 'bg-emerald-500 text-white shadow-lg scale-105' 
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-emerald-300'
                }`}
              >
                {c.drugName}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <section>
            <h3 className="flex items-center text-xs font-black text-emerald-600 uppercase tracking-widest mb-3">
              <i className="fa-solid fa-clipboard-check mr-2"></i> Clinical Indications
            </h3>
            <ul className="space-y-2 text-slate-700">
              {info.indications.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm">
                  <span className="mt-1.5 w-1.5 h-1.5 bg-emerald-400 rounded-full flex-shrink-0"></span>
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="flex items-center text-xs font-black text-emerald-600 uppercase tracking-widest mb-3">
              <i className="fa-solid fa-user-doctor mr-2"></i> Adult Dosing
            </h3>
            <p className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100/50 text-slate-800 text-sm leading-relaxed">{info.adultDosing}</p>
          </section>

          <section>
            <h3 className="flex items-center text-xs font-black text-emerald-600 uppercase tracking-widest mb-3">
              <i className="fa-solid fa-child mr-2"></i> Pediatric Dosing
            </h3>
            <p className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-slate-800 text-sm leading-relaxed">{info.pediatricDosing}</p>
          </section>
        </div>

        <div className="space-y-6">
          {info.physicalMatch && (
            <section>
              <h3 className="flex items-center text-xs font-black text-emerald-600 uppercase tracking-widest mb-3">
                <i className="fa-solid fa-eye mr-2"></i> Visual Match Summary
              </h3>
              <p className="bg-sky-50 p-4 rounded-2xl border border-sky-100 text-sky-900 text-sm italic">{info.physicalMatch}</p>
            </section>
          )}

          <section>
            <h3 className="flex items-center text-xs font-black text-orange-600 uppercase tracking-widest mb-3">
              <i className="fa-solid fa-triangle-exclamation mr-2"></i> Critical Adjustments
            </h3>
            <p className="bg-orange-50 p-4 rounded-2xl border border-orange-100 text-slate-800 text-sm">{info.doseAdjustments}</p>
          </section>

          <section>
            <h3 className="flex items-center text-xs font-black text-emerald-600 uppercase tracking-widest mb-3">
              <i className="fa-solid fa-hand-holding-medical mr-2"></i> Administration
            </h3>
            <ul className="space-y-2 text-slate-700">
              {info.administration.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm">
                  <span className="mt-1.5 w-1.5 h-1.5 bg-sky-400 rounded-full flex-shrink-0"></span>
                  {item}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <div className="bg-slate-50 px-6 py-5 border-t border-slate-200 text-[10px] text-slate-500 text-center uppercase font-bold tracking-tighter">
        <i className="fa-solid fa-rabbit mr-1 text-emerald-400"></i> {data.summary || "Clinical verification active."} 
        <br/>
        Professional support only. Verify with local protocols.
      </div>
    </div>
  );
};

export default PillResult;
