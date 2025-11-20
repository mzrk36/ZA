import React, { useState, useEffect } from 'react';
import type { StyleConfigType } from '../types';
import { COLOR_MOODS } from '../constants';

interface ReviewConfigProps {
  onSubmit: (config: { characters: string; colorMood: string; }) => void;
  initialConfig: StyleConfigType;
  error: string | null;
  onBack: () => void;
}

const ReviewConfig: React.FC<ReviewConfigProps> = ({ onSubmit, initialConfig, error, onBack }) => {
  const [characters, setCharacters] = useState(initialConfig.characters);
  const [colorMood, setColorMood] = useState(initialConfig.colorMood);

  useEffect(() => {
    setCharacters(initialConfig.characters);
  }, [initialConfig.characters]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ characters, colorMood });
  };

  return (
    <div className="flex flex-col h-full animate-fade-in">
        <h2 className="text-2xl font-bold text-center text-cyan-300 mb-2">Step 4: Review & Refine</h2>
        <p className="text-center text-slate-400 mb-6">Review the AI-generated characters and set the final color mood.</p>
        
        {error && <p className="bg-red-500/20 text-red-300 p-3 rounded-md mb-4 text-center">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-6 flex-grow flex flex-col">
            <div>
                <label htmlFor="characters" className="block text-sm font-medium text-slate-300 mb-2">1. Character List (Editable)</label>
                <textarea
                    id="characters"
                    rows={5}
                    value={characters}
                    onChange={(e) => setCharacters(e.target.value)}
                    placeholder="e.g., Host: A friendly robot with silver plating and blue LED eyes."
                    className="w-full p-2 bg-slate-900 border-2 border-slate-700 rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-colors duration-200"
                />
                 <p className="text-xs text-slate-500 mt-1">The AI tried its best to find characters. Feel free to edit or add more!</p>
            </div>

            <div>
                <label htmlFor="colorMood" className="block text-sm font-medium text-slate-300 mb-2">2. Color Mood</label>
                <select
                    id="colorMood"
                    value={colorMood}
                    onChange={(e) => setColorMood(e.target.value)}
                    className="w-full p-2 bg-slate-900 border-2 border-slate-700 rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-colors duration-200"
                >
                    {COLOR_MOODS.map(mood => <option key={mood} value={mood}>{mood}</option>)}
                </select>
            </div>


            <div className="mt-auto pt-6 flex flex-col sm:flex-row-reverse gap-4">
                 <button
                    type="submit"
                    className="w-full sm:w-auto flex-grow px-8 py-3 bg-gradient-to-r from-purple-500 to-cyan-500 text-white font-bold rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity duration-200 shadow-lg"
                >
                    Generate Storyboard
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

export default ReviewConfig;