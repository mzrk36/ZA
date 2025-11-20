import React, { useState, useEffect, useCallback } from 'react';
import ScriptInput from './components/ScriptInput';
import SceneConfig from './components/SceneConfig';
import StyleConfig from './components/StyleConfig';
import ReviewConfig from './components/ReviewConfig';
import PromptOutput from './components/PromptOutput';
import LoadingIndicator from './components/LoadingIndicator';
import AnimationInput from './components/AnimationInput';
import AnimationOutput from './components/AnimationOutput';
import ConfirmJsonGeneration from './components/ConfirmJsonGeneration';
import JsonOutput from './components/JsonOutput';
import { summarizeScript, generatePromptsFromScript, extractCharacters, generateAnimationPrompts, generateJsonPrompts } from './services/geminiService';
import type { AppStep, StyleConfigType, StoryboardPrompt, JsonPrompt } from './types';
import { COLOR_MOODS } from './constants';
import WhatsappIcon from './components/icons/WhatsappIcon';

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>('INPUT');
  const [script, setScript] = useState<string>('');
  const [scriptSummary, setScriptSummary] = useState<string>('');
  const [sceneCount, setSceneCount] = useState<number>(3);
  const [styleConfig, setStyleConfig] = useState<StyleConfigType>({
    characters: '',
    artStyle: '',
    colorMood: COLOR_MOODS[0],
  });
  const [prompts, setPrompts] = useState<StoryboardPrompt[]>([]);
  const [animationPrompts, setAnimationPrompts] = useState<StoryboardPrompt[]>([]);
  const [jsonPrompts, setJsonPrompts] = useState<JsonPrompt[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleReset = () => {
    setStep('INPUT');
    setScript('');
    setScriptSummary('');
    setSceneCount(3);
    setStyleConfig({
        characters: '',
        artStyle: '',
        colorMood: COLOR_MOODS[0],
    });
    setPrompts([]);
    setAnimationPrompts([]);
    setJsonPrompts([]);
    setError(null);
  };

  const handleBack = () => {
    setError(null);
    switch (step) {
        case 'SCENE_CONFIG': setStep('INPUT'); break;
        case 'STYLE_CONFIG': setStep('SCENE_CONFIG'); break;
        case 'REVIEW_CONFIG': setStep('STYLE_CONFIG'); break;
        case 'OUTPUT': setStep('REVIEW_CONFIG'); break;
        case 'ANIMATION_INPUT': setStep('OUTPUT'); break;
        case 'ANIMATION_OUTPUT': setStep('ANIMATION_INPUT'); break;
        case 'CONFIRM_JSON_GENERATION': setStep('ANIMATION_OUTPUT'); break;
        case 'JSON_OUTPUT': setStep('CONFIRM_JSON_GENERATION'); break;
        default: break;
    }
  };

  const handleScriptSubmit = async (scriptText: string) => {
    if (!scriptText.trim()) {
        setError('Script cannot be empty.');
        return;
    }
    setStep('LOADING_SUMMARY');
    setError(null);
    setScript(scriptText);
    try {
        const summary = await summarizeScript(scriptText);
        setScriptSummary(summary);
        setStep('SCENE_CONFIG');
    } catch (e) {
        console.error(e);
        setError('Could not summarize the script. Please try again.');
        setStep('INPUT');
    }
  };

  const handleSceneConfigSubmit = (count: number) => {
    setSceneCount(count);
    setStep('STYLE_CONFIG');
  };

  const handleStyleConfigSubmit = (artStyle: string) => {
    setStyleConfig(prev => ({ ...prev, artStyle }));
    setStep('LOADING_CHARACTERS');
  };
  
  const handleReviewConfigSubmit = (config: { characters: string; colorMood: string }) => {
    setStyleConfig(prev => ({ ...prev, ...config }));
    setStep('GENERATING');
  };

  const generatePrompts = useCallback(async () => {
    if (step !== 'GENERATING') return;
    setError(null);
    try {
      const generatedPrompts = await generatePromptsFromScript(script, sceneCount, styleConfig);
      setPrompts(generatedPrompts);
      setStep('OUTPUT');
    } catch (e) {
      console.error(e);
      setError('An error occurred while generating prompts. Please check your setup and try again.');
      setStep('REVIEW_CONFIG');
    }
  }, [step, script, sceneCount, styleConfig]);

  const fetchCharacterDescriptions = useCallback(async () => {
    if (step !== 'LOADING_CHARACTERS') return;
    setError(null);
    try {
        const descriptions = await extractCharacters(script, styleConfig.artStyle);
        setStyleConfig(prev => ({ ...prev, characters: descriptions }));
        setStep('REVIEW_CONFIG');
    } catch (e) {
        console.error(e);
        setError('Could not extract characters. Please write them manually.');
        setStep('REVIEW_CONFIG'); // Go to next step anyway
    }
  }, [step, script, styleConfig.artStyle]);

  const handleAnimationRequest = () => {
    setStep('ANIMATION_INPUT');
  };

  const handleAnimationPromptsSubmit = async (storyboardPrompts: string) => {
    setStep('GENERATING_ANIMATION');
    setError(null);
    try {
      const generatedPrompts = await generateAnimationPrompts(storyboardPrompts);
      setAnimationPrompts(generatedPrompts);
      setStep('ANIMATION_OUTPUT');
    } catch (e) {
      console.error(e);
      setError('An error occurred while generating animation prompts. Please try again.');
      setStep('ANIMATION_INPUT');
    }
  };

  const handleContinueToJson = () => {
    setStep('CONFIRM_JSON_GENERATION');
  };

  const handleConfirmJsonGeneration = () => {
      setStep('GENERATING_JSON');
  };

  const generateJson = useCallback(async () => {
    if (step !== 'GENERATING_JSON') return;
    setError(null);
    try {
        const animationPromptsAsString = animationPrompts.map((p, index) => `Prompt ${index + 1}: ${p.prompt}`).join('\n\n');
        const generatedPrompts = await generateJsonPrompts(animationPromptsAsString);
        setJsonPrompts(generatedPrompts);
        setStep('JSON_OUTPUT');
    } catch (e) {
        console.error(e);
        setError('An error occurred while generating JSON prompts. Please try again.');
        setStep('CONFIRM_JSON_GENERATION');
    }
  }, [step, animationPrompts]);

  useEffect(() => {
    if (step === 'GENERATING') {
      generatePrompts();
    }
    if (step === 'LOADING_CHARACTERS') {
      fetchCharacterDescriptions();
    }
    if (step === 'GENERATING_JSON') {
        generateJson();
    }
  }, [step, generatePrompts, fetchCharacterDescriptions, generateJson]);


  const renderStep = () => {
    switch (step) {
      case 'INPUT':
        return <ScriptInput onSubmit={handleScriptSubmit} error={error} />;
      case 'LOADING_SUMMARY':
        return <LoadingIndicator message="Analyzing your script..." />;
      case 'SCENE_CONFIG':
        return <SceneConfig summary={scriptSummary} onSubmit={handleSceneConfigSubmit} initialCount={sceneCount} onBack={handleBack} />;
      case 'STYLE_CONFIG':
        return <StyleConfig onSubmit={handleStyleConfigSubmit} initialArtStyle={styleConfig.artStyle} onBack={handleBack}/>;
      case 'LOADING_CHARACTERS':
        return <LoadingIndicator message="AI is reading your script to find characters..." />;
      case 'REVIEW_CONFIG':
        return <ReviewConfig onSubmit={handleReviewConfigSubmit} initialConfig={styleConfig} error={error} onBack={handleBack} />;
      case 'GENERATING':
        return <LoadingIndicator message="Generating your storyboard prompts... This might take a moment." />;
      case 'OUTPUT':
        return <PromptOutput prompts={prompts} onReset={handleReset} onBack={handleBack} onGenerateAnimation={handleAnimationRequest}/>;
      case 'ANIMATION_INPUT':
        const initialAnimationInput = prompts.map((p, index) => `Prompt ${index + 1}: ${p.prompt}`).join('\n\n');
        return <AnimationInput onSubmit={handleAnimationPromptsSubmit} error={error} onBack={handleBack} initialValue={initialAnimationInput} />;
      case 'GENERATING_ANIMATION':
        return <LoadingIndicator message="Injecting motion into your prompts..." />;
      case 'ANIMATION_OUTPUT':
        return <AnimationOutput prompts={animationPrompts} onReset={handleReset} onBack={handleBack} onContinueToJson={handleContinueToJson} />;
      case 'CONFIRM_JSON_GENERATION':
        return <ConfirmJsonGeneration onConfirm={handleConfirmJsonGeneration} onCancel={handleReset} onBack={handleBack} />;
      case 'GENERATING_JSON':
        return <LoadingIndicator message="Generating structured JSON prompts..." />;
      case 'JSON_OUTPUT':
        return <JsonOutput prompts={jsonPrompts} onReset={handleReset} onBack={handleBack} />;
      default:
        return <ScriptInput onSubmit={handleScriptSubmit} error={error}/>;
    }
  };

  return (
    <div className="bg-slate-900 text-white min-h-screen flex flex-col items-center justify-center p-4 font-sans">
        <div className="w-full max-w-4xl mx-auto">
            <header className="text-center mb-8">
                <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-cyan-400">
                    PromptShot by ZRK
                </h1>
                <p className="text-slate-400 mt-2">Your AI First Assistant Director for YouTube Storyboards</p>
            </header>
            <main className="bg-slate-800/50 rounded-2xl shadow-2xl shadow-black/30 border border-slate-700 p-6 md:p-10 min-h-[500px] flex flex-col transition-all duration-300">
                {renderStep()}
            </main>
            <footer className="text-center mt-8 text-slate-500 text-sm">
                <div className="max-w-xs mx-auto mb-4">
                    <a
                      href="https://chat.whatsapp.com/H7dL5H5UQ4w5yL1WhE5604"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center w-full p-3 my-2 rounded-lg cursor-pointer transition-colors duration-200 bg-green-500 text-white hover:bg-green-600 font-semibold"
                      aria-label="Join our WhatsApp Group"
                    >
                      <WhatsappIcon className="w-5 h-5" />
                      <span className="ml-2">Join WhatsApp Group</span>
                    </a>
                </div>
                <p>Powered by Gemini API</p>
            </footer>
        </div>
    </div>
  );
};

export default App;
