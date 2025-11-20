import React, { useState, useEffect, useRef, useCallback } from 'react';
import JSZip from 'jszip';
import { analyzeStyleImage, analyzeFaceImage, generateImage } from '../services/geminiService';

// --- TYPE DEFINITIONS ---
type Tab = 'create' | 'face' | 'history';
type AspectRatio = '1:1' | '16:9' | '9:16' | '4:3' | '3:4';
type MediaItem = {
    id: string;
    type: 'image' | 'video' | 'skeleton';
    prompt: string;
    imageUrl: string; // For images and video thumbnails
    videoUrl?: string; // For videos
};
type GenerationSession = {
    id: string;
    timestamp: number;
    items: MediaItem[];
    settings: {
        prompts: string;
        stylePrompt: string;
        faceDna: string;
        aspectRatio: AspectRatio;
        imagesPerPrompt: number;
    };
};

// --- INLINE SVG ICONS ---
const AppIcon: React.FC = () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2L2 7V17L12 22L22 17V7L12 2Z" stroke="#00A67E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M2 7L12 12" stroke="#00A67E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M12 22V12" stroke="#00A67E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M22 7L12 12" stroke="#00A67E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M17 4.5L7 9.5" stroke="#00A67E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);
const SpinnerIcon: React.FC<{className?: string}> = ({ className = 'w-5 h-5' }) => (
    <div className={`animate-spin rounded-full border-t-2 border-b-2 border-white ${className}`}></div>
);
const UploadIcon: React.FC<{className?: string}> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
);
const CheckboxIcon: React.FC<{checked: boolean}> = ({ checked }) => (
    <div className={`w-5 h-5 border-2 rounded ${checked ? 'bg-accent-secondary border-accent-secondary' : 'border-gray-400 bg-black/30'}`}>
        {checked && <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3} className="text-white"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
    </div>
);
const PlayIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 text-white drop-shadow-lg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8.068v3.864a1 1 0 001.555.832l3.197-1.932a1 1 0 000-1.664l-3.197-1.932z" clipRule="evenodd" /></svg>
);

const SNSImageGenerator: React.FC = () => {
    const [activeTab, setActiveTab] = useState<Tab>('create');
    const [prompts, setPrompts] = useState('');
    const [styleImage, setStyleImage] = useState<{ file: File; url: string } | null>(null);
    const [isAnalyzingStyle, setIsAnalyzingStyle] = useState(false);
    const [quickStyle, setQuickStyle] = useState('None');
    const [isFlowMode, setIsFlowMode] = useState(false);
    const [sharedStylePrompt, setSharedStylePrompt] = useState('');
    const [imagesPerPrompt, setImagesPerPrompt] = useState(1);
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
    const [faceImage, setFaceImage] = useState<{ file: File; url: string } | null>(null);
    const [isAnalyzingFace, setIsAnalyzingFace] = useState(false);
    const [faceDna, setFaceDna] = useState('');
    const [history, setHistory] = useState<GenerationSession[]>([]);
    const [galleryItems, setGalleryItems] = useState<MediaItem[]>([]);
    const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [apiKey, setApiKey] = useState('');

    const styleImageInputRef = useRef<HTMLInputElement>(null);
    const faceImageInputRef = useRef<HTMLInputElement>(null);

    const quickStyles = ["None", "Photorealistic", "Vintage", "3D", "Pixar", "Claymation", "Low Poly", "Isometric", "Anime", "Comic Book", "Sketch", "Watercolor", "Impressionism", "Pop Art", "Cyberpunk", "Fantasy", "Steampunk", "Gothic", "Art Nouveau", "Synthwave", "Pixel Art"];

    const mockGenerateVideo = useCallback(async (image: MediaItem): Promise<MediaItem> => {
        return new Promise(resolve => {
            const delay = 2500 + Math.random() * 2000;
            setTimeout(() => {
                resolve({
                    ...image,
                    type: 'video',
                    videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
                });
            }, delay);
        });
    }, []);

    useEffect(() => {
        try {
            const storedHistory = localStorage.getItem('sns-img-gen-history');
            if (storedHistory) setHistory(JSON.parse(storedHistory));
        } catch (e) { console.error("Failed to load from localStorage", e); }
    }, []);

    const saveState = (newHistory: GenerationSession[]) => {
        try {
            localStorage.setItem('sns-img-gen-history', JSON.stringify(newHistory));
        } catch (e) { console.error("Failed to save to localStorage", e); }
    };

    const fileToBase64 = (file: File): Promise<{ data: string; mimeType: string }> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => {
                const result = reader.result as string;
                const base64Data = result.split(',')[1];
                resolve({ data: base64Data, mimeType: file.type });
            };
            reader.onerror = error => reject(error);
        });
    };

    const handleStyleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setStyleImage({ file, url: URL.createObjectURL(file) });
        setIsAnalyzingStyle(true);
        setError(null);
        try {
            const { data, mimeType } = await fileToBase64(file);
            const description = await analyzeStyleImage(data, mimeType);
            setSharedStylePrompt(description);
            setIsFlowMode(true);
        } catch (err: any) { setError(err.message || 'Failed to analyze style image.'); setStyleImage(null); }
        finally { setIsAnalyzingStyle(false); e.target.value = ''; }
    };

    const handleFaceImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setFaceImage({ file, url: URL.createObjectURL(file) });
        setIsAnalyzingFace(true);
        setError(null);
        try {
            const { data, mimeType } = await fileToBase64(file);
            const dna = await analyzeFaceImage(data, mimeType);
            setFaceDna(dna);
        } catch (err: any) { setError(err.message || 'Failed to analyze face image.'); setFaceImage(null); }
        finally { setIsAnalyzingFace(false); e.target.value = ''; }
    };

    const handleGenerate = async () => {
        const promptLines = prompts.split('\n').map(p => p.trim()).filter(Boolean);
        if (promptLines.length === 0) { setError('Please enter at least one prompt.'); return; }
        if (!apiKey.trim()) { setError('Please enter your API key to generate images.'); return; }


        setIsLoading(true);
        setError(null);
        setGalleryItems([]);
        setSelectedItems(new Set());

        const totalImages = promptLines.length * imagesPerPrompt;
        setGalleryItems(Array.from({ length: totalImages }, (_, i) => ({ id: `skel-${i}`, type: 'skeleton', prompt: '', imageUrl: '' })));
        
        const generatedItems: MediaItem[] = [];
        let completed = 0;
        
        for (const promptText of promptLines) {
            for (let i = 0; i < imagesPerPrompt; i++) {
                const fullPrompt = activeTab === 'face' && faceDna ? `${faceDna}, ${promptText}` : (isFlowMode && sharedStylePrompt) ? `${sharedStylePrompt}, ${promptText}` : quickStyle !== 'None' ? `${promptText}, in the style of ${quickStyle}` : promptText;
                generateImage(fullPrompt, aspectRatio)
                    .then(imageUrl => {
                        if (!imageUrl) throw new Error("Model didn't return an image.");
                        const newItem: MediaItem = { id: `img-${Date.now()}-${completed}`, type: 'image', prompt: promptText, imageUrl };
                        generatedItems.push(newItem);
                        setGalleryItems(prev => { const next = [...prev]; next[completed] = newItem; return next; });
                    })
                    .catch(err => {
                        setError(`Error on prompt "${promptText}": ${err.message}`);
                        setGalleryItems(prev => prev.filter((_, idx) => idx !== completed));
                    })
                    .finally(() => {
                        completed++;
                        if (completed === totalImages) {
                            setIsLoading(false);
                            if (generatedItems.length > 0) {
                                const newSession: GenerationSession = { id: `sess-${Date.now()}`, timestamp: Date.now(), items: generatedItems, settings: { prompts, stylePrompt: sharedStylePrompt, faceDna, aspectRatio, imagesPerPrompt } };
                                const newHistory = [newSession, ...history];
                                setHistory(newHistory);
                                saveState(newHistory);
                            }
                        }
                    });
            }
        }
    };

    const handleAnimate = async () => {
        const itemsToAnimate = galleryItems.filter(item => selectedItems.has(item.id) && item.type === 'image');
        if (itemsToAnimate.length === 0) return;
        
        setIsLoading(true);
        for (const item of itemsToAnimate) {
            const videoItem = await mockGenerateVideo(item);
            setGalleryItems(prev => prev.map(i => i.id === item.id ? videoItem : i));
        }
        
        setSelectedItems(new Set());
        setIsLoading(false);
    };

    const handleDownloadAll = async () => {
        const zip = new JSZip();
        for (const item of galleryItems) {
            if (item.type === 'image' || item.type === 'video') {
                const response = await fetch(item.imageUrl);
                const blob = await response.blob();
                zip.file(`${item.id}.${item.type === 'image' ? 'png' : 'jpg'}`, blob);
            }
        }
        zip.generateAsync({ type: 'blob' }).then(content => {
            const link = document.createElement('a');
            link.href = URL.createObjectURL(content);
            link.download = `sns-generation-${Date.now()}.zip`;
            link.click();
        });
    };

    const handleHistoryLoad = (session: GenerationSession) => {
        setPrompts(session.settings.prompts);
        setSharedStylePrompt(session.settings.stylePrompt);
        setFaceDna(session.settings.faceDna);
        setAspectRatio(session.settings.aspectRatio);
        setImagesPerPrompt(session.settings.imagesPerPrompt);
        setGalleryItems(session.items);
        setActiveTab('create');
    };

    const toggleSelection = (id: string) => {
        setSelectedItems(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const renderCreateTab = () => (
        <div className="space-y-4">
            <textarea value={prompts} onChange={e => setPrompts(e.target.value)} placeholder="Enter one or more prompts, each on a new line..." rows={5} className="w-full p-2 bg-background-tertiary rounded-md" />
            
            <div className="flex items-center gap-2">
                <button onClick={() => styleImageInputRef.current?.click()} className="flex-1 p-2 text-sm bg-background-tertiary rounded-md flex items-center justify-center gap-2">
                    {isAnalyzingStyle ? <SpinnerIcon className="w-4 h-4" /> : <UploadIcon className="w-4 h-4" />} Style Reference
                </button>
                <input type="file" ref={styleImageInputRef} onChange={handleStyleImageUpload} accept="image/*" className="hidden" />
                {styleImage && <img src={styleImage.url} className="w-10 h-10 rounded object-cover" />}
            </div>

            <select value={quickStyle} onChange={e => setQuickStyle(e.target.value)} className="w-full p-2 bg-background-tertiary rounded-md text-sm">
                {quickStyles.map(s => <option key={s}>{s}</option>)}
            </select>
            
            <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={isFlowMode} onChange={e => setIsFlowMode(e.target.checked)} className="accent-accent-primary" />
                <span className="text-sm font-medium">Flow Mode</span>
            </label>
            {isFlowMode && <textarea value={sharedStylePrompt} onChange={e => setSharedStylePrompt(e.target.value)} rows={3} placeholder="Shared style prompt will appear here..." className="w-full p-2 text-xs bg-background-tertiary rounded-md" />}

            <div>
                <label className="text-sm">Images per Prompt: {imagesPerPrompt}</label>
                <input type="range" min="1" max="8" value={imagesPerPrompt} onChange={e => setImagesPerPrompt(parseInt(e.target.value))} className="w-full" />
            </div>

            <div className="grid grid-cols-5 gap-2">
                {(['1:1', '16:9', '9:16', '4:3', '3:4'] as AspectRatio[]).map(ar => 
                    <button key={ar} onClick={() => setAspectRatio(ar)} className={`py-1 text-xs rounded ${aspectRatio === ar ? 'bg-accent-secondary' : 'bg-background-tertiary'}`}>{ar}</button>
                )}
            </div>
        </div>
    );
    
    const renderFaceStudioTab = () => (
        <div className="space-y-4">
            <p className="text-sm text-text-secondary">Maintain character consistency across images. Upload a face, and we'll create a "Face DNA" prompt.</p>
            <div className="flex items-center gap-2">
                <button onClick={() => faceImageInputRef.current?.click()} className="flex-1 p-2 text-sm bg-background-tertiary rounded-md flex items-center justify-center gap-2">
                    {isAnalyzingFace ? <SpinnerIcon className="w-4 h-4" /> : <UploadIcon className="w-4 h-4" />} Upload Face
                </button>
                <input type="file" ref={faceImageInputRef} onChange={handleFaceImageUpload} accept="image/*" className="hidden" />
                {faceImage && <img src={faceImage.url} className="w-10 h-10 rounded object-cover" />}
            </div>
            <textarea value={faceDna} readOnly placeholder="Face DNA appears here..." rows={4} className="w-full p-2 text-xs bg-background-tertiary rounded-md"/>
            <textarea value={prompts} onChange={e => setPrompts(e.target.value)} placeholder="Enter prompts (e.g., 'smiling', 'wearing a hat')..." rows={5} className="w-full p-2 bg-background-tertiary rounded-md" disabled={!faceDna} />
        </div>
    );

    const renderHistoryTab = () => (
        <div className="space-y-2">
            {history.length === 0 ? <p className="text-sm text-center text-text-secondary">No past generations.</p> :
            history.map(session => (
                <div key={session.id} onClick={() => handleHistoryLoad(session)} className="p-2 bg-background-tertiary rounded-md cursor-pointer hover:bg-white/10">
                    <div className="flex justify-between items-center text-xs">
                        <span className="font-bold">{new Date(session.timestamp).toLocaleString()}</span>
                        <span className="text-text-secondary">{session.items.length} items</span>
                    </div>
                    <p className="text-xs text-text-secondary truncate mt-1">"{session.settings.prompts.split('\n')[0]}"</p>
                </div>
            ))}
        </div>
    );

    const MediaCard: React.FC<{ item: MediaItem; isSelected: boolean; onSelect: () => void }> = ({ item, isSelected, onSelect }) => (
        <div onClick={onSelect} className={`relative aspect-square rounded-md overflow-hidden cursor-pointer group ${isSelected ? 'ring-2 ring-accent-secondary' : ''}`}>
            {item.type === 'skeleton' ? <div className="w-full h-full bg-background-tertiary animate-pulse"></div> : <>
                <img src={item.imageUrl} alt={item.prompt} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2">
                    <p className="text-xs text-white line-clamp-3">{item.prompt}</p>
                </div>
                {item.type === 'video' && <div className="absolute inset-0 flex items-center justify-center"><PlayIcon /></div>}
                <div className="absolute top-2 right-2"><CheckboxIcon checked={isSelected} /></div>
            </>}
        </div>
    );
    
    return (
        <div className="flex flex-col lg:flex-row h-full max-h-screen gap-4 p-4 bg-background-primary text-text-primary font-sans" style={{'--background-primary': '#121212', '--background-secondary': '#1E1E1E', '--background-tertiary': '#2a2a2a', '--text-primary': '#E0E0E0', '--text-secondary': '#B3B3B3', '--accent-primary': '#00A67E', '--accent-secondary': '#367cff', '--border-color': '#333'}}>
            <style>{`@media (max-width: 899px) { .flex-col.lg\\:flex-row { flex-direction: column; } }`}</style>
            
            {/* Controls Panel */}
            <div className="w-full lg:w-[420px] lg:flex-shrink-0 bg-background-secondary rounded-lg p-4 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2"><AppIcon /><h1 className="text-lg font-bold">ZRK Image Generator</h1></div>
                </div>
                <div className="flex bg-background-tertiary rounded-md p-1">
                   {(['create', 'face', 'history'] as Tab[]).map(tab => (
                       <button key={tab} onClick={() => setActiveTab(tab)} className={`flex-1 py-1.5 text-sm font-semibold rounded capitalize transition-colors ${activeTab === tab ? 'bg-accent-primary text-white' : 'text-text-secondary hover:bg-white/10'}`}>{tab}</button>
                   ))}
                </div>
                {error && <div className="p-2 text-sm bg-red-500/20 text-red-300 rounded-md border border-red-500">{error}</div>}
                <div className="flex-grow overflow-y-auto pr-2 -mr-2">
                    {activeTab === 'create' && renderCreateTab()}
                    {activeTab === 'face' && renderFaceStudioTab()}
                    {activeTab === 'history' && renderHistoryTab()}
                </div>
                 <div className="space-y-2 pt-2 border-t border-border-color">
                    <label htmlFor="api-key-input" className="text-sm font-medium text-text-secondary">API Key for Processing</label>
                    <input 
                        id="api-key-input"
                        type="password" 
                        value={apiKey} 
                        onChange={e => setApiKey(e.target.value)} 
                        placeholder="Enter key to enable generation..." 
                        className="w-full p-2 bg-background-tertiary rounded-md text-sm"
                    />
                </div>
                <button onClick={handleGenerate} disabled={isLoading || !prompts.trim() || !apiKey.trim() || (activeTab==='face' && !faceDna)} className="w-full py-3 text-lg font-bold bg-accent-primary text-white rounded-md hover:opacity-90 transition-opacity disabled:bg-gray-500/50 disabled:cursor-not-allowed flex items-center justify-center">
                    {isLoading && <SpinnerIcon className="mr-3" />} {isLoading ? 'Generating...' : 'Generate Images'}
                </button>
            </div>

            {/* Gallery Panel */}
            <div className="flex-1 bg-background-secondary rounded-lg p-4 flex flex-col min-h-[400px]">
               <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
                    <h2 className="text-xl font-bold">Results</h2>
                    <div className="flex gap-2">
                        <button onClick={handleAnimate} disabled={isLoading || selectedItems.size === 0} className="px-3 py-1.5 text-sm bg-accent-secondary text-white rounded-md disabled:opacity-50">Animate ({selectedItems.size}) Selected</button>
                        <button onClick={handleDownloadAll} disabled={isLoading || galleryItems.length === 0} className="px-3 py-1.5 text-sm bg-background-tertiary text-white rounded-md disabled:opacity-50">Download All (.zip)</button>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto pr-2 -mr-2">
                    {galleryItems.length === 0 && !isLoading && (
                        <div className="h-full flex flex-col items-center justify-center text-text-secondary"><p className="text-lg">Your generated media will appear here.</p></div>
                    )}
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                        {galleryItems.map(item => <MediaCard key={item.id} item={item} isSelected={selectedItems.has(item.id)} onSelect={() => item.type !== 'skeleton' && toggleSelection(item.id)} />)}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SNSImageGenerator;