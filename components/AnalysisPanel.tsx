import React, { useState } from 'react';
import { AnalysisResult, BuildingType } from '../types';
import { speakText } from '../services/geminiService';

interface AnalysisPanelProps {
  result: AnalysisResult | null;
  buildingType: BuildingType;
  loading: boolean;
  onClose: () => void;
}

const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ result, buildingType, loading, onClose }) => {
  const [speaking, setSpeaking] = useState(false);

  const handleSpeak = async () => {
    if (!result) return;
    setSpeaking(true);
    try {
      const textToSpeak = `Оценка участка для объекта ${buildingType}: ${result.score} баллов. ${result.summary}`;
      await speakText(textToSpeak);
    } catch (e) {
      console.error(e);
      alert("Error playing audio");
    } finally {
      setSpeaking(false);
    }
  };

  if (!result && !loading) return null;

  // Determine score color
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-500 border-emerald-500';
    if (score >= 50) return 'text-amber-500 border-amber-500';
    return 'text-rose-500 border-rose-500';
  };

  const getScoreBg = (score: number) => {
     if (score >= 80) return 'bg-emerald-50';
     if (score >= 50) return 'bg-amber-50';
     return 'bg-rose-50';
  };

  return (
    <div className="absolute top-4 bottom-4 right-4 w-[420px] bg-white shadow-2xl rounded-2xl z-[1000] flex flex-col border border-slate-200 overflow-hidden animate-slideInRight">
      {/* Header */}
      <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-white z-10">
        <div>
            <h2 className="text-xl font-bold text-slate-800">Отчет по участку</h2>
            <p className="text-sm text-slate-500">Тип: <span className="font-medium text-indigo-600">{buildingType}</span></p>
        </div>
        {!loading && (
             <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
             </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-0 scroll-smooth">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full space-y-6 p-10">
             <div className="relative w-20 h-20">
                 <div className="absolute top-0 left-0 w-full h-full border-4 border-slate-100 rounded-full"></div>
                 <div className="absolute top-0 left-0 w-full h-full border-4 border-indigo-600 rounded-full animate-spin border-t-transparent"></div>
             </div>
             <div className="text-center">
                <p className="text-slate-800 font-medium text-lg">Анализ данных...</p>
                <p className="text-slate-500 text-sm mt-1">Проверяем инфраструктуру и нормативы</p>
             </div>
          </div>
        ) : result ? (
          <div className="p-6 space-y-8">
            {/* Score Card */}
            <div className={`relative flex items-center p-6 rounded-2xl border ${getScoreBg(result.score)} border-opacity-50`}>
              <div className={`relative flex items-center justify-center w-20 h-20 rounded-full border-4 bg-white ${getScoreColor(result.score)}`}>
                  <span className="text-2xl font-bold">{result.score}</span>
              </div>
              <div className="ml-5 flex-1">
                 <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wide">Итоговая оценка</h3>
                 <p className="text-lg font-bold text-slate-800 leading-tight mt-1">
                    {result.score >= 80 ? "Отличный выбор" : result.score >= 50 ? "Есть ограничения" : "Не рекомендуется"}
                 </p>
              </div>
            </div>

            {/* Summary */}
            <div>
                <h3 className="flex items-center text-sm font-bold text-slate-800 uppercase tracking-wide mb-3">
                    <svg className="w-4 h-4 mr-2 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    Заключение
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                    {result.summary}
                </p>
            </div>

            {/* Action Button */}
            <button 
                onClick={handleSpeak}
                disabled={speaking}
                className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-white border border-slate-200 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50 text-slate-600 rounded-xl transition font-medium shadow-sm"
            >
                {speaking ? (
                   <span className="flex items-center">
                     <span className="flex h-2 w-2 relative mr-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                     </span>
                     Озвучивание...
                   </span>
                ) : (
                   <>
                     <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                       <path d="M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.508c-1.141 0-2.318.664-2.66 1.905A9.76 9.76 0 001.5 12c0 .898.121 1.768.35 2.595.341 1.24 1.518 1.905 2.659 1.905h1.93l4.5 4.5c.945.945 2.561.276 2.561-1.06V4.06zM18.584 5.106a.75.75 0 011.06 0c3.808 3.807 3.808 9.98 0 13.788a.75.75 0 11-1.06-1.06 8.25 8.25 0 000-11.668.75.75 0 010-1.06z" />
                     </svg>
                     <span>Прослушать отчет</span>
                   </>
                )}
            </button>

            {/* Explanations */}
            <div>
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide mb-3">Детали оценки</h3>
                <ul className="space-y-3">
                    {result.explanation.map((item, idx) => (
                        <li key={idx} className="flex items-start text-sm text-slate-600 group">
                             <span className="mt-1.5 mr-3 h-1.5 w-1.5 rounded-full bg-indigo-400 flex-shrink-0 group-hover:scale-125 transition-transform"></span>
                             <span className="leading-relaxed">{item}</span>
                        </li>
                    ))}
                </ul>
            </div>

             {/* Recommendations */}
             <div>
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide mb-3">Рекомендации</h3>
                <div className="space-y-3">
                    {result.recommendations.map((item, idx) => (
                        <div key={idx} className="flex items-start text-sm bg-emerald-50/50 p-3 rounded-xl border border-emerald-100">
                             <span className="mt-0.5 mr-2 text-emerald-600 flex-shrink-0">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                             </span>
                             <span className="text-emerald-900 leading-relaxed">{item}</span>
                        </div>
                    ))}
                </div>
            </div>

             {/* Clarifications */}
             {result.clarifications && result.clarifications.length > 0 && (
                <div className="bg-amber-50 p-5 rounded-2xl border border-amber-100">
                    <h3 className="font-bold text-amber-900 mb-2 text-xs uppercase tracking-wide flex items-center">
                        <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                        Требует уточнения
                    </h3>
                    <ul className="space-y-1">
                        {result.clarifications.map((item, idx) => (
                            <li key={idx} className="text-sm text-amber-800/80">
                                • {item}
                            </li>
                        ))}
                    </ul>
                </div>
             )}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default AnalysisPanel;