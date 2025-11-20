import React, { useState } from 'react';
import type { StoryboardPrompt } from '../types';
import { DownloadIcon } from './icons/DownloadIcon';
import { ClipboardIcon } from './icons/ClipboardIcon';

interface AnimationOutputProps {
  prompts: StoryboardPrompt[];
  onReset: () => void;
  onBack: () => void;
  onContinueToJson: () => void;
}

const AnimationOutput: React.FC<AnimationOutputProps> = ({ prompts, onReset, onBack, onContinueToJson }) => {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied'>('idle');

  const fullTextContent = prompts
    .map((p, index) => `Animation Prompt ${index + 1}: ${p.prompt}`)
    .join('\n\n');

  const handleDownload = () => {
    const blob = new Blob([fullTextContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'promptshot_animation_prompts.txt';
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
        <div>
            <h2 className="text-2xl font-bold text-center text-cyan-300 mb-2">🎬 Your Animation Prompts Are Ready!</h2>
            <p className="text-center text-slate-400 mb-6">I've converted your storyboard into <strong>{prompts.length}</strong> dynamic animation prompts.</p>

            <div className="overflow-y-auto max-h-[200px] bg-slate-900/70 p-4 rounded-lg border border-slate-700 space-y-4 mb-6">
                {prompts.slice(0, 3).map((p, index) => (
                    <div key={index} className="border-b border-slate-800 pb-2 last:border-b-0">
                        <p className="font-semibold text-slate-300">Scene {index + 1}: <span className="font-normal italic">{p.sceneDescription}</span></p>
                        <code className="block text-sm text-purple-300 bg-black/20 p-2 rounded-md mt-1 font-mono">{p.prompt}</code>
                    </div>
                ))}
                {prompts.length > 3 && <p className="text-center text-slate-500 pt-2">...and {prompts.length - 3} more.</p>}
            </div>

            <div className="bg-slate-900 p-4 rounded-lg border border-purple-500/30 mb-6">
                <h3 className="font-bold text-lg text-center">⬇️ Download Your Animation Prompts</h3>
                <p className="text-slate-400 text-sm text-center mt-1 mb-4">Get all {prompts.length} prompts in a single text file.</p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button
                        onClick={handleDownload}
                        className="flex items-center justify-center gap-2 px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition-colors duration-200"
                    >
                        <DownloadIcon />
                        Download .txt
                    </button>
                    <button
                        onClick={handleCopy}
                        className="flex items-center justify-center gap-2 px-6 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold rounded-lg transition-colors duration-200"
                    >
                        <ClipboardIcon />
                        {copyStatus === 'idle' ? 'Copy All Prompts' : 'Copied!'}
                    </button>
                </div>
            </div>
        </div>

        <div className="mt-auto pt-6 border-t border-slate-700">
            <div className="text-center">
                <h3 className="text-xl font-bold text-cyan-300">Ready for the Final Step?</h3>
                <p className="text-slate-400 mt-1 mb-4">Generate structured JSON for advanced text-to-video models.</p>
                <button 
                    onClick={onContinueToJson}
                    className="px-8 py-3 bg-gradient-to-r from-purple-500 to-cyan-500 text-white font-bold rounded-lg hover:opacity-90 transition-opacity duration-200 shadow-lg"
                >
                    Generate JSON Prompts
                </button>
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
    </div>
  );
};

export default AnimationOutput;
