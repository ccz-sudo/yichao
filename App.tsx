import React, { useState, useRef, useEffect } from 'react';
import { generateCarWrap } from './services/geminiService';
import { Button } from './components/Button';
import { UploadIcon, MagicIcon, DownloadIcon, RefreshIcon, TrashIcon } from './components/Icons';
import { AppStep, GenerationState, UploadedFileState, PresetStyle } from './types';

const PRESETS: PresetStyle[] = [
  { id: 'matte-black', name: 'Matte Stealth', prompt: 'Matte black stealth finish with carbon fiber accents', thumbnailColor: '#1a1a1a' },
  { id: 'racing', name: 'Racing Livery', prompt: 'Professional racing livery with geometric shapes, red and white color scheme, sponsor decals', thumbnailColor: '#ef4444' },
  { id: 'cyberpunk', name: 'Cyberpunk', prompt: 'Neon cyberpunk aesthetic, holographic textures, purple and cyan lighting effects', thumbnailColor: '#d946ef' },
  { id: 'camo', name: 'Urban Camo', prompt: 'Digital urban camouflage pattern in greys and whites', thumbnailColor: '#94a3b8' },
];

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>(AppStep.UPLOAD);
  const [uploadState, setUploadState] = useState<UploadedFileState>({ file: null, previewUrl: null, base64: null });
  const [prompt, setPrompt] = useState('');
  const [genState, setGenState] = useState<GenerationState>({ isLoading: false, error: null, generatedImage: null });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Clean up object URLs to avoid memory leaks
  useEffect(() => {
    return () => {
      if (uploadState.previewUrl) URL.revokeObjectURL(uploadState.previewUrl);
    };
  }, [uploadState.previewUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setUploadState({
        file,
        previewUrl: URL.createObjectURL(file),
        base64: reader.result as string
      });
      setStep(AppStep.PROMPT);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    if (!uploadState.base64 || !prompt.trim()) return;

    setGenState({ isLoading: true, error: null, generatedImage: null });
    setStep(AppStep.RESULT);

    try {
      const resultImage = await generateCarWrap(uploadState.base64, prompt);
      setGenState({
        isLoading: false,
        error: null,
        generatedImage: resultImage
      });
    } catch (err: any) {
      setGenState({
        isLoading: false,
        error: err.message || "Failed to generate design",
        generatedImage: null
      });
    }
  };

  const handleDownload = () => {
    if (genState.generatedImage) {
      const link = document.createElement('a');
      link.href = genState.generatedImage;
      link.download = `autowrap-design-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const resetFlow = () => {
    setStep(AppStep.UPLOAD);
    setUploadState({ file: null, previewUrl: null, base64: null });
    setPrompt('');
    setGenState({ isLoading: false, error: null, generatedImage: null });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-cyan-500/30">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              AutoWrap AI
            </span>
          </div>
          {step !== AppStep.UPLOAD && (
            <button onClick={resetFlow} className="text-sm text-slate-400 hover:text-white transition-colors">
              Start New Project
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Progress Steps */}
        <div className="mb-12 flex justify-center">
           <div className="flex items-center space-x-4">
              <div className={`flex items-center space-x-2 ${step === AppStep.UPLOAD ? 'text-cyan-400' : 'text-slate-500'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${step === AppStep.UPLOAD ? 'border-cyan-400 bg-cyan-400/10' : 'border-slate-700'}`}>1</div>
                <span className="hidden sm:inline font-medium">Upload Car</span>
              </div>
              <div className="w-12 h-px bg-slate-800"></div>
              <div className={`flex items-center space-x-2 ${step === AppStep.PROMPT ? 'text-cyan-400' : 'text-slate-500'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${step === AppStep.PROMPT ? 'border-cyan-400 bg-cyan-400/10' : 'border-slate-700'}`}>2</div>
                <span className="hidden sm:inline font-medium">Describe Design</span>
              </div>
              <div className="w-12 h-px bg-slate-800"></div>
              <div className={`flex items-center space-x-2 ${step === AppStep.RESULT ? 'text-cyan-400' : 'text-slate-500'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${step === AppStep.RESULT ? 'border-cyan-400 bg-cyan-400/10' : 'border-slate-700'}`}>3</div>
                <span className="hidden sm:inline font-medium">Generate</span>
              </div>
           </div>
        </div>

        {/* Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
          
          {/* Left Column: Controls */}
          <div className="space-y-8">
            
            {/* Step 1: Upload */}
            <div className={`bg-slate-900 rounded-2xl border border-slate-800 p-6 transition-all duration-300 ${step === AppStep.UPLOAD ? 'ring-2 ring-cyan-500/50 shadow-lg shadow-cyan-900/20' : 'opacity-50 pointer-events-none'}`}>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-white">1. 上传原车照片</h2>
                {uploadState.file && (
                   <button onClick={resetFlow} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-red-400 transition-colors">
                     <TrashIcon />
                   </button>
                )}
              </div>
              
              {!uploadState.previewUrl ? (
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-700 rounded-xl p-12 flex flex-col items-center justify-center cursor-pointer hover:border-cyan-500 hover:bg-slate-800/50 transition-all group"
                >
                  <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <UploadIcon />
                  </div>
                  <p className="text-lg font-medium text-slate-300">Click to upload vehicle image</p>
                  <p className="text-sm text-slate-500 mt-2">Supports JPG, PNG, WEBP</p>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleFileChange}
                  />
                </div>
              ) : (
                <div className="relative rounded-xl overflow-hidden aspect-video group">
                  <img src={uploadState.previewUrl} alt="Original Car" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                     <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>Change Image</Button>
                  </div>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleFileChange}
                  />
                </div>
              )}
            </div>

            {/* Step 2: Prompt */}
            <div className={`bg-slate-900 rounded-2xl border border-slate-800 p-6 transition-all duration-300 ${step === AppStep.PROMPT ? 'ring-2 ring-cyan-500/50 shadow-lg shadow-cyan-900/20' : step === AppStep.RESULT ? '' : 'opacity-50 pointer-events-none'}`}>
               <h2 className="text-xl font-semibold text-white mb-4">2. 描述您的设计想法</h2>
               
               <div className="space-y-4">
                 <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="例如：哑光黑色全车改色，侧面带有红色的火焰赛车条纹，碳纤维引擎盖..."
                    className="w-full h-32 bg-slate-950 border border-slate-700 rounded-xl p-4 text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-transparent resize-none"
                 />
                 
                 <div>
                   <label className="text-sm text-slate-400 mb-2 block">Or try a preset style:</label>
                   <div className="grid grid-cols-2 gap-2">
                     {PRESETS.map(preset => (
                       <button
                         key={preset.id}
                         onClick={() => setPrompt(preset.prompt)}
                         className="flex items-center space-x-2 p-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700 hover:border-slate-600 text-left"
                       >
                         <div className="w-4 h-4 rounded-full" style={{ backgroundColor: preset.thumbnailColor }}></div>
                         <span className="text-sm text-slate-300">{preset.name}</span>
                       </button>
                     ))}
                   </div>
                 </div>

                 <div className="pt-4">
                   <Button 
                      onClick={handleGenerate} 
                      className="w-full" 
                      disabled={!prompt || !uploadState.base64 || genState.isLoading}
                      isLoading={genState.isLoading}
                      icon={<MagicIcon />}
                    >
                      {genState.isLoading ? 'Generating Design...' : 'Generate Auto Wrap'}
                   </Button>
                 </div>
               </div>
            </div>

          </div>

          {/* Right Column: Preview */}
          <div className="lg:sticky lg:top-24">
             <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden h-full min-h-[500px] flex flex-col">
                <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-800/30">
                  <h3 className="font-semibold text-slate-200">Design Preview</h3>
                  {genState.generatedImage && (
                    <div className="flex space-x-2">
                      <Button variant="outline" onClick={handleGenerate} icon={<RefreshIcon />}>
                         Regenerate
                      </Button>
                      <Button variant="primary" onClick={handleDownload} icon={<DownloadIcon />}>
                         Download
                      </Button>
                    </div>
                  )}
                </div>
                
                <div className="flex-1 relative bg-slate-950 flex items-center justify-center p-4">
                  {genState.isLoading ? (
                    <div className="text-center">
                       <div className="relative w-24 h-24 mx-auto mb-6">
                          <div className="absolute inset-0 rounded-full border-4 border-slate-800"></div>
                          <div className="absolute inset-0 rounded-full border-4 border-cyan-500 border-t-transparent animate-spin"></div>
                       </div>
                       <h3 className="text-xl font-medium text-white mb-2">Applying Wrap...</h3>
                       <p className="text-slate-400">AI is analyzing the vehicle geometry and applying textures.</p>
                    </div>
                  ) : genState.error ? (
                    <div className="text-center max-w-sm p-6 bg-red-500/10 rounded-xl border border-red-500/20">
                      <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4 text-red-500">!</div>
                      <h3 className="text-lg font-medium text-red-400 mb-2">Generation Failed</h3>
                      <p className="text-slate-400 text-sm">{genState.error}</p>
                      <button onClick={handleGenerate} className="mt-4 text-sm text-red-400 underline hover:text-red-300">Try Again</button>
                    </div>
                  ) : genState.generatedImage ? (
                    <img 
                      src={genState.generatedImage} 
                      alt="Generated Car Wrap" 
                      className="w-full h-auto rounded-lg shadow-2xl"
                    />
                  ) : (
                    <div className="text-center text-slate-600">
                       <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-800">
                          <MagicIcon />
                       </div>
                       <p>Upload a car and enter a prompt to see the preview here.</p>
                    </div>
                  )}
                </div>

                {/* Info Footer */}
                <div className="p-4 border-t border-slate-800 bg-slate-900/50 text-xs text-slate-500 flex justify-between">
                   <span>Powered by Google Gemini</span>
                   <span>Resolution: 1K (Preview)</span>
                </div>
             </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;