
import React, { useState } from 'react';

interface SceneConfigProps {
  summary: string;
  onSubmit: (sceneCount: number) => void;
  initialCount: number;
  onBack: () => void;
}

const SceneConfig: React.FC<SceneConfigProps> = ({ summary, onSubmit, initialCount, onBack }) => {
  const [count, setCount] = useState(initialCount);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (count > 0 && count <= 10) {
      onSubmit(count);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full text-center animate-fade-in">
        <div className="bg-green-500/10 border border-green-400 text-green-300 px-4 py-3 rounded-lg mb-6 max-w-2xl">
            <p className="font-bold">✅ Script Received!</p>
            <p className="text-sm">I see this is about: "{summary}"</p>
        </div>

        <h2 className="text-2xl font-bold text-cyan-300 mb-4">Step 2: Scene Pacing</h2>
        <p className="text-slate-400 mb-6 max-w-lg">How many scenes (or images) should I create from each major paragraph of your script? (1-10)</p>
        
        <form onSubmit={handleSubmit} className="w-full max-w-xs">
            <input
                type="number"
                min="1"
                max="10"
                value={count}
                onChange={(e) => setCount(parseInt(e.target.value, 10))}
                className="w-full text-center text-3xl font-bold p-4 bg-slate-900 border-2 border-slate-700 rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-colors duration-200"
            />
            <div className="mt-6 flex flex-col sm:flex-row-reverse gap-4">
                <button
                    type="submit"
                    className="w-full sm:w-auto flex-grow px-8 py-3 bg-gradient-to-r from-purple-500 to-cyan-500 text-white font-bold rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity duration-200 shadow-lg"
                >
                    Set Scene Count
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

export default SceneConfig;
