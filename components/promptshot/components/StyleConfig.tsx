import React, { useState } from 'react';

interface StyleConfigProps {
  onSubmit: (artStyle: string) => void;
  initialArtStyle: string;
  onBack: () => void;
}

const StyleConfig: React.FC<StyleConfigProps> = ({ onSubmit, initialArtStyle, onBack }) => {
  const [artStyle, setArtStyle] = useState<string>(initialArtStyle);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (artStyle.trim()) {
        onSubmit(artStyle);
    }
  };

  return (
    <div className="flex flex-col h-full animate-fade-in">
        <h2 className="text-2xl font-bold text-center text-cyan-300 mb-2">Step 3: Art Style</h2>
        <p className="text-center text-slate-400 mb-6">Describe the visual style for your storyboard. This will guide the AI in generating characters and scenes.</p>

        <form onSubmit={handleSubmit} className="space-y-6 flex-grow flex flex-col justify-center">
            <div>
                <label htmlFor="artStyle" className="block text-lg font-medium text-slate-300 mb-3 text-center">Enter Your Art Style</label>
                <textarea
                    id="artStyle"
                    rows={3}
                    value={artStyle}
                    onChange={(e) => setArtStyle(e.target.value)}
                    placeholder="e.g., Cinematic realism, dark moody shadows, 4k..."
                    className="w-full max-w-md mx-auto p-3 bg-slate-900 border-2 border-slate-700 rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-colors duration-200 resize-none"
                />
                <p className="text-xs text-slate-500 mt-2 text-center max-w-md mx-auto">Be descriptive! You can include details about lighting, quality, and artistic influence.</p>
            </div>

            <div className="mt-auto pt-6 flex flex-col sm:flex-row-reverse gap-4 max-w-md mx-auto w-full">
                 <button
                    type="submit"
                    disabled={!artStyle.trim()}
                    className="w-full sm:w-auto flex-grow px-8 py-3 bg-gradient-to-r from-purple-500 to-cyan-500 text-white font-bold rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity duration-200 shadow-lg"
                >
                    Extract Characters
                </button>
                 <button
                    type="button"
                    onClick={onBack}
                    className="w-full sm:w-auto px-6 py-3 bg-transparent border border-slate-600 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg transition-colors duration-200"
                >
                    Back
                </button>
            </div>
        </form>
    </div>
  );
};

export default StyleConfig;
