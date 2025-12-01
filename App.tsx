import React, { useState } from 'react';
import MapController from './components/MapController';
import AnalysisPanel from './components/AnalysisPanel';
import ChatBot from './components/ChatBot';
import ImageAnalyzer from './components/ImageAnalyzer';
import { analyzeLand } from './services/geminiService';
import { BuildingType, AnalysisResult, Coordinates } from './types';

// Tab Enum
enum Tab {
  MAP = 'map',
  CHAT = 'chat',
  VISION = 'vision'
}

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.MAP);
  const [selectedBuilding, setSelectedBuilding] = useState<BuildingType>(BuildingType.RESIDENTIAL);
  const [coords, setCoords] = useState<Coordinates[]>([]);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);

  const handlePolygonCreated = (newCoords: Coordinates[]) => {
    setCoords(newCoords);
  };

  const handleClearMap = () => {
    setCoords([]);
    setAnalysisResult(null);
    setShowAnalysis(false);
  };

  const runAnalysis = async () => {
    if (coords.length === 0) {
      alert("Сначала выделите участок на карте!");
      return;
    }
    
    setIsAnalyzing(true);
    setShowAnalysis(true); // Open the panel
    try {
      const result = await analyzeLand(coords, selectedBuilding);
      setAnalysisResult(result);
    } catch (error) {
      console.error("Analysis failed", error);
      alert("Не удалось провести анализ. Проверьте API ключ или попробуйте позже.");
      setShowAnalysis(false);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-50 font-sans text-slate-800 overflow-hidden">
      
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-sm z-50 h-16 flex items-center px-4 md:px-8 justify-between border-b border-slate-200 sticky top-0">
        <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-br from-indigo-600 to-indigo-700 p-2 rounded-xl shadow-lg shadow-indigo-200">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-white">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
                </svg>
            </div>
            <div>
                 <h1 className="text-lg font-bold text-slate-900 tracking-tight leading-none">SmartBuilder <span className="text-indigo-600">Bishkek</span></h1>
                 <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider mt-0.5">AI Construction Assistant</p>
            </div>
        </div>

        {/* Tab Navigation */}
        <nav className="hidden md:flex bg-slate-100/50 p-1.5 rounded-xl border border-slate-200/50">
            {[
                { id: Tab.MAP, label: 'Карта', icon: 'M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 00-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0z' },
                { id: Tab.CHAT, label: 'Чат-бот', icon: 'M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z' },
                { id: Tab.VISION, label: 'Анализ Фото', icon: 'M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z' }
            ].map(tab => (
                <button 
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as Tab)}
                    className={`flex items-center space-x-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-200 ${
                        activeTab === tab.id 
                        ? 'bg-white text-indigo-600 shadow-sm border border-slate-200' 
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
                    }`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d={tab.icon} />
                    </svg>
                    <span>{tab.label}</span>
                </button>
            ))}
        </nav>
        
        {/* Mobile Nav Button (Placeholder) */}
        <button className="md:hidden text-slate-500 hover:text-slate-700">
             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
             </svg>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative overflow-hidden flex bg-slate-50">
        
        {/* MAP TAB */}
        <div className={`flex-1 relative h-full transition-opacity duration-300 ${activeTab === Tab.MAP ? 'opacity-100 z-10' : 'opacity-0 z-0 absolute inset-0 pointer-events-none'}`}>
             
             {/* Map Controls Card */}
             <div className="absolute top-6 left-6 z-[500] w-80">
                 <div className="bg-white/95 backdrop-blur rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
                    <div className="bg-indigo-600 px-6 py-4">
                        <h2 className="text-white font-bold text-lg">Оценка Участка</h2>
                        <p className="text-indigo-100 text-xs mt-1">ИИ-анализ территории для застройки</p>
                    </div>
                    
                    <div className="p-6 space-y-6">
                        {/* Step 1 */}
                        <div className="relative pl-6 border-l-2 border-indigo-100">
                             <div className="absolute -left-[9px] top-0 bg-white border-2 border-indigo-500 w-4 h-4 rounded-full"></div>
                             <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide mb-1">Шаг 1</h3>
                             <p className="text-sm text-slate-500 leading-snug">
                                Выделите участок на карте, используя <span className="text-indigo-600 font-medium">прямоугольник</span> вверху справа.
                             </p>
                             {coords.length > 0 && (
                                <div className="mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                    <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path></svg>
                                    Участок выбран
                                </div>
                             )}
                        </div>

                        {/* Step 2 */}
                        <div className="relative pl-6 border-l-2 border-slate-100">
                            <div className="absolute -left-[9px] top-0 bg-white border-2 border-slate-300 w-4 h-4 rounded-full"></div>
                            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide mb-2">Шаг 2</h3>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Тип будущего здания</label>
                            <div className="relative">
                                <select 
                                    value={selectedBuilding}
                                    onChange={(e) => setSelectedBuilding(e.target.value as BuildingType)}
                                    className="block w-full pl-3 pr-10 py-2.5 text-sm border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg bg-slate-50 text-slate-700 transition-shadow cursor-pointer appearance-none border"
                                >
                                    {Object.values(BuildingType).map((type) => (
                                        <option key={type} value={type}>{type}</option>
                                    ))}
                                </select>
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                </div>
                            </div>
                        </div>

                        {/* Action Button */}
                        <button
                            onClick={runAnalysis}
                            disabled={coords.length === 0 || isAnalyzing}
                            className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-slate-300 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-200"
                        >
                            {isAnalyzing ? (
                                <div className="flex items-center">
                                    <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Анализируем...
                                </div>
                            ) : (
                                <span className="flex items-center">
                                    Запустить оценку
                                    <svg className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                    </svg>
                                </span>
                            )}
                        </button>
                    </div>
                 </div>
             </div>

             <MapController onPolygonCreated={handlePolygonCreated} onClear={handleClearMap} />
             
             {showAnalysis && (
                <AnalysisPanel 
                    result={analysisResult} 
                    buildingType={selectedBuilding} 
                    loading={isAnalyzing} 
                    onClose={() => setShowAnalysis(false)} 
                />
             )}
        </div>

        {/* CHAT TAB */}
        {activeTab === Tab.CHAT && (
            <div className="absolute inset-0 bg-slate-50 flex items-center justify-center p-4 md:p-8 z-20">
                <div className="w-full max-w-5xl h-full shadow-2xl rounded-2xl overflow-hidden ring-1 ring-slate-900/5">
                    <ChatBot />
                </div>
            </div>
        )}

        {/* VISION TAB */}
        {activeTab === Tab.VISION && (
            <div className="absolute inset-0 bg-slate-50 flex items-center justify-center p-4 md:p-8 z-20">
                 <div className="w-full max-w-6xl h-full shadow-2xl rounded-2xl overflow-hidden ring-1 ring-slate-900/5">
                    <ImageAnalyzer />
                </div>
            </div>
        )}

      </main>
    </div>
  );
};

export default App;