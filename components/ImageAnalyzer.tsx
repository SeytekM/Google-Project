import React, { useState } from 'react';
import { analyzeImage } from '../services/geminiService';

const ImageAnalyzer: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [result, setResult] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setResult(''); // clear previous result
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedImage) return;
    setLoading(true);
    try {
      // Extract base64 part
      const base64Data = selectedImage.split(',')[1];
      const analysisText = await analyzeImage(base64Data, "Проанализируй данное фото строительного участка или объекта. Определи стадию строительства, примерные технологии, возможные нарушения или риски, а также окружающую среду.");
      setResult(analysisText);
    } catch (e) {
      setResult("Ошибка при анализе изображения. Пожалуйста, попробуйте другое фото.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="bg-white p-4 px-6 border-b border-slate-100 flex items-center space-x-3 z-10">
         <div className="h-10 w-10 bg-indigo-50 rounded-lg flex items-center justify-center border border-indigo-100">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-indigo-600">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
            </svg>
         </div>
         <h2 className="font-bold text-lg text-slate-800">Визуальный Анализ</h2>
      </div>
      
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* Left Side: Upload & Preview */}
        <div className="w-full md:w-5/12 p-6 border-r border-slate-100 flex flex-col bg-slate-50 overflow-y-auto">
             <div className="flex-1 flex flex-col items-center justify-center min-h-[300px]">
                <label htmlFor="dropzone-file" className={`relative flex flex-col items-center justify-center w-full aspect-[4/3] rounded-2xl border-2 border-dashed cursor-pointer transition-all overflow-hidden group ${selectedImage ? 'border-indigo-400' : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-100'}`}>
                    {selectedImage ? (
                        <>
                           <img src={selectedImage} alt="Selected" className="absolute inset-0 w-full h-full object-cover" />
                           <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <p className="text-white font-medium bg-black/50 px-3 py-1 rounded-full text-sm">Изменить фото</p>
                           </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center p-6">
                            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4 group-hover:scale-110 transition-transform">
                                <svg className="w-8 h-8 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                            </div>
                            <p className="mb-2 text-sm text-slate-700 font-semibold">Нажмите или перетащите фото</p>
                            <p className="text-xs text-slate-500">JPG, PNG (Макс. 10MB)</p>
                        </div>
                    )}
                    <input id="dropzone-file" type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                </label>
             </div>

             <div className="mt-6">
                <button 
                    onClick={handleAnalyze} 
                    disabled={!selectedImage || loading}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-indigo-200 disabled:opacity-50 disabled:shadow-none disabled:cursor-not-allowed transition-all flex items-center justify-center"
                >
                    {loading ? (
                        <>
                           <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                             <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                             <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                           </svg>
                           Обработка...
                        </>
                    ) : "Анализировать изображение"}
                </button>
             </div>
        </div>

        {/* Right Side: Results */}
        <div className="w-full md:w-7/12 p-8 overflow-y-auto bg-white">
            {!result && !loading && (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-50">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="w-24 h-24 mb-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                    </svg>
                    <p className="text-lg font-medium">Результаты появятся здесь</p>
                </div>
            )}

            {loading && (
                <div className="space-y-4 animate-pulse">
                    <div className="h-6 bg-slate-200 rounded w-1/3 mb-6"></div>
                    <div className="space-y-2">
                        <div className="h-4 bg-slate-100 rounded w-full"></div>
                        <div className="h-4 bg-slate-100 rounded w-full"></div>
                        <div className="h-4 bg-slate-100 rounded w-5/6"></div>
                    </div>
                    <div className="space-y-2 mt-8">
                        <div className="h-4 bg-slate-100 rounded w-full"></div>
                        <div className="h-4 bg-slate-100 rounded w-4/5"></div>
                    </div>
                </div>
            )}

            {result && (
                 <div className="prose prose-slate prose-indigo max-w-none">
                    <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
                        <span className="bg-indigo-100 text-indigo-600 p-1.5 rounded-lg mr-3">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                        </span>
                        Отчет эксперта
                    </h3>
                    <div className="text-slate-600 leading-relaxed whitespace-pre-wrap">
                        {result}
                    </div>
                 </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default ImageAnalyzer;