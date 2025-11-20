import React from 'react';

interface ConfirmJsonGenerationProps {
    onConfirm: () => void;
    onCancel: () => void;
    onBack: () => void;
}

const ConfirmJsonGeneration: React.FC<ConfirmJsonGenerationProps> = ({ onConfirm, onCancel, onBack }) => {
    return (
        <div className="flex flex-col items-center justify-center h-full text-center animate-fade-in">
            <h2 className="text-2xl font-bold text-cyan-300 mb-4">Final Step: Generate JSON Prompts</h2>
            <p className="text-slate-400 mb-8 max-w-lg">
                This will convert your animation prompts into a structured JSON format, optimized for advanced text-to-video AI models.
                Would you like to proceed?
            </p>

            <div className="flex flex-col sm:flex-row-reverse gap-4 w-full max-w-md">
                <button
                    onClick={onConfirm}
                    className="w-full sm:w-auto flex-grow px-8 py-3 bg-gradient-to-r from-purple-500 to-cyan-500 text-white font-bold rounded-lg hover:opacity-90 transition-opacity duration-200 shadow-lg"
                >
                    Yes, Generate JSON
                </button>
                <button
                    type="button"
                    onClick={onCancel}
                    className="w-full sm:w-auto px-6 py-3 bg-red-600/80 hover:bg-red-500/80 text-white font-semibold rounded-lg transition-colors duration-200"
                >
                    No, Start Over
                </button>
            </div>
             <div className="mt-6">
                <button
                    type="button"
                    onClick={onBack}
                    className="px-6 py-2 bg-transparent border border-slate-600 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg transition-colors duration-200"
                >
                    Back to Animation Prompts
                </button>
            </div>
        </div>
    );
};

export default ConfirmJsonGeneration;
