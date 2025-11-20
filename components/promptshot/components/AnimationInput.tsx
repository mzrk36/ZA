import React, { useState, useRef } from 'react';
import { UploadIcon } from './icons/UploadIcon';

interface AnimationInputProps {
  onSubmit: (prompts: string) => void;
  error: string | null;
  onBack: () => void;
  initialValue: string;
}

const AnimationInput: React.FC<AnimationInputProps> = ({ onSubmit, error, onBack, initialValue }) => {
  const [prompts, setPrompts] = useState(initialValue);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = () => {
    onSubmit(prompts);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type === 'text/plain') {
        const reader = new FileReader();
        reader.onload = (e) => {
          const text = e.target?.result as string;
          setPrompts(text);
          setFileName(file.name);
        };
        reader.readAsText(file);
      } else {
        alert("Only .txt files are supported.");
      }
    }
  };
  
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col h-full animate-fade-in">
        <h2 className="text-2xl font-bold text-center text-cyan-300 mb-2">🎬 Animation Prompts</h2>
        <p className="text-center text-slate-400 mb-6">Provide your storyboard prompts below to convert them into dynamic animation prompts.</p>

        {error && <p className="bg-red-500/20 text-red-300 p-3 rounded-md mb-4 text-center">{error}</p>}
        
        <div className="relative flex-grow">
            <textarea
                value={prompts}
                onChange={(e) => {
                  setPrompts(e.target.value);
                  if (fileName) setFileName(null);
                }}
                placeholder="Paste your storyboard prompts here..."
                className="w-full h-full min-h-[250px] p-4 bg-slate-900 border-2 border-slate-700 rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-colors duration-200 resize-none"
            />
            {fileName && <div className="absolute bottom-3 right-3 bg-slate-700 text-slate-300 text-xs px-2 py-1 rounded">
                {fileName}
            </div>}
        </div>

        <div className="flex flex-col sm:flex-row-reverse mt-6 gap-4">
            <button
                onClick={handleSubmit}
                disabled={!prompts.trim()}
                className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-purple-500 to-cyan-500 text-white font-bold rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity duration-200 shadow-lg"
            >
                Generate Animation Prompts
            </button>
            <button
                onClick={handleUploadClick}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition-colors duration-200"
            >
                <UploadIcon />
                Upload .txt File
            </button>
            <button
                type="button"
                onClick={onBack}
                className="w-full sm:w-auto px-6 py-3 bg-transparent border border-slate-600 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg transition-colors duration-200"
            >
                Back
            </button>
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".txt"
                className="hidden"
            />
        </div>
    </div>
  );
};

export default AnimationInput;
