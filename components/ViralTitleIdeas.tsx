import React, { useState } from 'react';
import { analyzeCompetitorsForTitleIdeas, generateTitlesFromAnalysis, selectClickbaitTitles, ChannelAnalysis, GeneratedTitle } from '../services/geminiService';
import CopyIcon from './icons/CopyIcon';
import CheckIcon from './icons/CheckIcon';
import DownloadIcon from './icons/DownloadIcon';
import TrashIcon from './icons/TrashIcon';
import { Card, CardDescription, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Textarea } from './ui/Textarea';
import { Badge } from './ui/Badge';

interface CompetitorSlot {
    id: number;
    url: string;
    transcript: string;
    comments: string;
}

const ViralTitleIdeas: React.FC = () => {
    const [step, setStep] = useState<'input' | 'analysis' | 'generation' | 'clickbait'>('input');
    const [competitorSlots, setCompetitorSlots] = useState<CompetitorSlot[]>([
        { id: 1, url: '', transcript: '', comments: '' },
    ]);
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [analysisResult, setAnalysisResult] = useState<ChannelAnalysis | null>(null);
    const [titleCount, setTitleCount] = useState(50);
    const [generatedTitles, setGeneratedTitles] = useState<GeneratedTitle[]>([]);
    const [clickbaitCount, setClickbaitCount] = useState(30);
    const [clickbaitTitles, setClickbaitTitles] = useState<string[]>([]);
    const [copied, setCopied] = useState(false);

    const handleSlotChange = (id: number, field: keyof Omit<CompetitorSlot, 'id'>, value: string) => {
        setCompetitorSlots(prev => prev.map(slot => slot.id === id ? { ...slot, [field]: value } : slot));
    };

    const addCompetitor = () => {
        if (competitorSlots.length < 5) {
            setCompetitorSlots(prev => [...prev, { id: Date.now(), url: '', transcript: '', comments: '' }]);
        }
    };

    const removeCompetitor = (id: number) => {
        setCompetitorSlots(prev => prev.filter(item => item.id !== id));
    };

    const handleAnalyze = async () => {
        const nonEmptySlots = competitorSlots.filter(
            s => s.transcript.trim() || s.comments.trim()
        );

        if (nonEmptySlots.length === 0) {
            setError("Please provide at least one transcript or set of comments.");
            return;
        }

        setIsLoading(true);
        setLoadingMessage('Analyzing competitor data...');
        setError(null);

        try {
            const result = await analyzeCompetitorsForTitleIdeas(nonEmptySlots);
            setAnalysisResult(result);
            setStep('analysis');
        } catch (err: any) {
            setError(err.message || 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleGenerateTitles = async () => {
        if (!analysisResult || titleCount <= 0) {
            setError("Analysis data is missing or title count is invalid.");
            return;
        }
        setIsLoading(true);
        setLoadingMessage(`Generating ${titleCount} titles...`);
        setError(null);
        try {
            const result = await generateTitlesFromAnalysis(analysisResult, titleCount);
            setGeneratedTitles(result);
            setStep('generation');
        } catch (err: any) {
            setError(err.message || 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSelectClickbait = async () => {
        if (generatedTitles.length === 0 || clickbaitCount <= 0) {
            setError("No generated titles to select from or count is invalid.");
            return;
        }
        const titlesToAnalyze = generatedTitles.map(t => t.title);
        setIsLoading(true);
        setLoadingMessage(`Selecting ${clickbaitCount} clickbait titles...`);
        setError(null);
        try {
            const result = await selectClickbaitTitles(titlesToAnalyze, clickbaitCount);
            setClickbaitTitles(result);
            setStep('clickbait');
        } catch (err: any) {
            setError(err.message || 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleReset = () => {
        setStep('input');
        setCompetitorSlots([{ id: 1, url: '', transcript: '', comments: '' }]);
        setIsLoading(false);
        setError(null);
        setAnalysisResult(null);
        setGeneratedTitles([]);
        setClickbaitTitles([]);
    };
    
    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    const downloadAsTxt = (text: string, filename: string) => {
        const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const renderInputStep = () => (
        <Card className="space-y-6 animate-fade-in">
            <CardHeader className="space-y-2">
                <div className="flex items-center gap-3">
                    <Badge variant="accent">Step 1</Badge>
                    <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">Signal Intake</p>
                </div>
                <CardTitle>Input competitor video data</CardTitle>
                <CardDescription>
                    Paste transcripts + high-signal comments from competitor uploads. ZRK analyzes linguistic patterns,
                    audience sentiment and narrative devices.
                </CardDescription>
            </CardHeader>
            <div className="space-y-5">
                {competitorSlots.map((slot, index) => (
                    <div key={slot.id} className="rounded-2xl border border-border/70 bg-muted/20 p-4 shadow-inner shadow-black/5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-muted-foreground">Competitor {index + 1}</p>
                                <p className="text-xs text-muted-foreground/80">URL · transcript · comment set</p>
                            </div>
                            {competitorSlots.length > 1 && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className="rounded-full text-muted-foreground hover:text-rose-400"
                                    onClick={() => removeCompetitor(slot.id)}
                                >
                                    <TrashIcon className="h-4 w-4" />
                                </Button>
                            )}
                        </div>
                        <div className="mt-4 space-y-3">
                            <label htmlFor={`url-${slot.id}`} className="ui-label">
                                Video URL
                            </label>
                            <Input
                                type="url"
                                id={`url-${slot.id}`}
                                value={slot.url}
                                onChange={(e) => handleSlotChange(slot.id, 'url', e.target.value)}
                                placeholder="https://youtube.com/watch?v=…"
                                disabled={isLoading}
                            />
                            <div className="grid gap-3 md:grid-cols-2">
                                <div className="space-y-2">
                                    <label className="ui-label">Transcript</label>
                                    <Textarea
                                        value={slot.transcript}
                                        onChange={(e) => handleSlotChange(slot.id, 'transcript', e.target.value)}
                                        placeholder="Paste transcript..."
                                        rows={6}
                                        disabled={isLoading}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="ui-label">Top comments</label>
                                    <Textarea
                                        value={slot.comments}
                                        onChange={(e) => handleSlotChange(slot.id, 'comments', e.target.value)}
                                        placeholder="Paste curated comment set..."
                                        rows={6}
                                        disabled={isLoading}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
                {competitorSlots.length < 5 && (
                    <button
                        type="button"
                        onClick={addCompetitor}
                        className="w-full rounded-2xl border-2 border-dashed border-border/70 px-6 py-3 text-sm font-semibold text-muted-foreground transition hover:border-ring hover:text-foreground"
                    >
                        + Add another competitor
                    </button>
                )}
                <Button
                    onClick={handleAnalyze}
                    disabled={isLoading}
                    className="w-full rounded-2xl py-3 text-base"
                >
                    Analyze competitor patterns
                </Button>
            </div>
        </Card>
    );

    const renderAnalysisStep = () => analysisResult && (
        <Card className="space-y-6 animate-fade-in">
            <CardHeader className="space-y-2">
                <div className="flex items-center gap-3">
                    <Badge variant="accent">Step 2</Badge>
                    <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">Pattern intelligence</p>
                </div>
                <CardTitle>Top performing concepts</CardTitle>
                <CardDescription>Heat map of structure, sentiment and topical freshness extracted from the competitor set.</CardDescription>
            </CardHeader>
            <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-3 rounded-2xl border border-border/60 bg-card/70 p-4">
                    <p className="text-sm font-semibold text-muted-foreground">Top video concepts</p>
                    {analysisResult.topVideos.map((video, index) => (
                        <div key={index} className="rounded-xl border border-border/50 bg-muted/30 p-3">
                            <p className="font-semibold text-foreground">{video.title}</p>
                            <p className="text-xs text-muted-foreground">
                                <span className="font-semibold text-foreground/80">Why it works:</span> {video.views} ·{' '}
                                <span className="font-semibold text-foreground/80">Recency:</span> {video.date}
                            </p>
                        </div>
                    ))}
                </div>
                <div className="space-y-3 rounded-2xl border border-border/60 bg-card/70 p-4 text-sm text-muted-foreground">
                    <p className="text-sm font-semibold text-muted-foreground">Observed patterns</p>
                    <p><span className="font-semibold text-foreground">Title architecture:</span> {analysisResult.patterns.titleStructure}</p>
                    <p><span className="font-semibold text-foreground">Length vs performance:</span> {analysisResult.patterns.videoLengthVsPerformance}</p>
                    <p><span className="font-semibold text-foreground">Winning angles:</span> {analysisResult.patterns.topicsThatPerformWell}</p>
                    <p><span className="font-semibold text-foreground">Rising trends:</span> {analysisResult.patterns.trends}</p>
                </div>
            </div>
            <div className="flex flex-wrap items-center gap-4 border-t border-border/70 pt-4">
                <label htmlFor="titleCount" className="text-sm font-semibold text-muted-foreground">Generate</label>
                <Input
                    id="titleCount"
                    type="number"
                    value={titleCount}
                    onChange={(e) => setTitleCount(Number(e.target.value))}
                    step={10}
                    min={10}
                    className="w-28"
                />
                <span className="text-sm text-muted-foreground">titles</span>
                <Button
                    onClick={handleGenerateTitles}
                    disabled={isLoading}
                    className="ml-auto rounded-2xl px-6"
                >
                    Generate titles
                </Button>
            </div>
        </Card>
    );
    
    const renderListWithActions = (titleList: string[], listTitle: string, filename: string) => (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
                <h3 className="text-xl font-semibold text-foreground">{listTitle}</h3>
                <div className="ml-auto flex gap-2">
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => copyToClipboard(titleList.join('\n'))}
                        className="rounded-xl"
                    >
                        {copied ? <CheckIcon className="h-4 w-4 text-emerald-400" /> : <CopyIcon className="h-4 w-4" />}
                        {copied ? 'Copied' : 'Copy all'}
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => downloadAsTxt(titleList.join('\n'), filename)}
                        className="rounded-xl border border-border/70"
                    >
                        <DownloadIcon className="h-4 w-4" />
                        Export .txt
                    </Button>
                </div>
            </div>
            <div className="max-h-96 space-y-2 overflow-y-auto rounded-2xl border border-border/70 bg-card/80 p-4">
                {titleList.map((title, index) => (
                    <p key={index} className="rounded-xl bg-muted/40 p-3 text-sm font-medium text-foreground">{title}</p>
                ))}
            </div>
        </div>
    );

    const renderGenerationStep = () => (
        <Card className="space-y-6 animate-fade-in">
            {renderListWithActions(generatedTitles.map(t => t.title), 'Generated titles', 'generated-titles.txt')}
            <div className="flex flex-wrap items-center gap-4 border-t border-border/70 pt-4">
                <label htmlFor="clickbaitCount" className="text-sm font-semibold text-muted-foreground">Select top</label>
                <Input
                    id="clickbaitCount"
                    type="number"
                    value={clickbaitCount}
                    onChange={(e) => setClickbaitCount(Number(e.target.value))}
                    step={5}
                    min={5}
                    max={generatedTitles.length}
                    className="w-28"
                />
                <span className="text-sm text-muted-foreground">clickbait titles</span>
                <Button
                    onClick={handleSelectClickbait}
                    disabled={isLoading}
                    className="ml-auto rounded-2xl px-6"
                >
                    Select highlights
                </Button>
            </div>
        </Card>
    );
    
    const renderClickbaitStep = () => (
        <Card className="space-y-6 animate-fade-in">
            {renderListWithActions(clickbaitTitles, `Top ${clickbaitTitles.length} clickbait titles`, 'clickbait-titles.txt')}
        </Card>
    );

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {isLoading && (
                 <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50">
                    <div className="flex flex-col items-center">
                        <svg className="animate-spin h-8 w-8 text-white mb-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <p className="text-white text-lg">{loadingMessage}</p>
                    </div>
                </div>
            )}
            
            {error && <div className="p-4 bg-red-500/20 text-red-300 border border-red-500 rounded-lg">{error}</div>}

            {step === 'input' && renderInputStep()}
            {step === 'analysis' && renderAnalysisStep()}
            {step === 'generation' && renderGenerationStep()}
            {step === 'clickbait' && renderClickbaitStep()}
            
            {step !== 'input' && (
                <div className="text-center">
                    <button onClick={handleReset} className="text-gray-400 hover:text-white transition-colors text-sm font-semibold disabled:opacity-50">
                        Start Over
                    </button>
                </div>
            )}
            <style>{`.animate-fade-in { animation: fadeIn 0.5s ease-in-out; } @keyframes fadeIn { 0% { opacity: 0; } 100% { opacity: 1; } }`}</style>
        </div>
    );
};

export default ViralTitleIdeas;