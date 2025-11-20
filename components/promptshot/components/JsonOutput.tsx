import React, { useState } from 'react';
import type { JsonPrompt } from '../types';
import { DownloadIcon } from './icons/DownloadIcon';
import { ClipboardIcon } from './icons/ClipboardIcon';

interface JsonOutputProps {
  prompts: JsonPrompt[];
  onReset: () => void;
  onBack: () => void;
}

const JsonOutput: React.FC<JsonOutputProps> = ({ prompts, onReset, onBack }) => {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied'>('idle');

  const fullTextContent = JSON.stringify(prompts, null, 2);

  const handleDownload = () => {
    const blob = new Blob([fullTextContent], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'promptshot_video_prompts.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(fullTextContent).then(() => {
        setCopyStatus('copied');
        setTimeout(() => setCopyStatus('idle'), 2000);
    });
  };

  return (
    <div className="flex flex-col h-full animate-fade-in">
        <h2 className="text-2xl font-bold text-center text-cyan-300 mb-2">🤖 Your JSON Video Prompts Are Ready!</h2>
        <p className="text-center text-slate-400 mb-6">I've generated <strong>{prompts.length}</strong> structured JSON prompts for video AI.</p>

        <div className="flex-grow overflow-y-auto max-h-[300px] bg-slate-900/70 p-4 rounded-lg border border-slate-700 mb-6 space-y-4">
            {prompts.map((prompt, index) => (
                <div key={prompt.prompt_number || index}>
                    <h4 className="font-bold text-slate-300">Prompt {prompt.prompt_number || index + 1}</h4>
                    <pre className="text-sm text-purple-300 font-mono whitespace-pre-wrap p-2 mt-1 bg-black/20 rounded-md break-words">
                        <code>
                            {JSON.stringify(prompt, null, 2)}
                        </code>
                    </pre>
                </div>
            ))}
        </div>

        <div className="bg-slate-900 p-4 rounded-lg border border-purple-500/30">
            <h3 className="font-bold text-lg text-center">⬇️ Download Your JSON File</h3>
            <p className="text-slate-400 text-sm text-center mt-1 mb-4">Get all {prompts.length} prompts in a single JSON file.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                 <button
                    onClick={handleDownload}
                    className="flex items-center justify-center gap-2 px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition-colors duration-200"
                >
                    <DownloadIcon />
                    Download .json
                </button>
                 <button
                    onClick={handleCopy}
                    className="flex items-center justify-center gap-2 px-6 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold rounded-lg transition-colors duration-200"
                >
                    <ClipboardIcon />
                    {copyStatus === 'idle' ? 'Copy All JSON' : 'Copied!'}
                </button>
            </div>
        </div>

        <div className="mt-8 text-center flex flex-col sm:flex-row-reverse justify-center items-center gap-4">
             <button
                onClick={onReset}
                className="w-full sm:w-auto px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition-colors duration-200"
            >
                Start Over
            </button>
             <button
                onClick={onBack}
                className="w-full sm:w-auto px-6 py-2 bg-transparent border border-slate-600 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg transition-colors duration-200"
            >
                Back
            </button>
        </div>
    </div>
  );
};

export default JsonOutput;
