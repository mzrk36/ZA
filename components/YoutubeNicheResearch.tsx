import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getKeywordInsights, getNicheAnalysis, analyzeThumbnails, extractVideoTags, KeywordInsights, NicheAnalysis, ThumbnailAnalysis, ExtractedTag } from '../services/geminiService';
import ResearchIcon from './icons/ResearchIcon';
import ImageIcon from './icons/ImageIcon';
import { Card, CardDescription, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Textarea } from './ui/Textarea';
import { Badge } from './ui/Badge';

// --- HELPER & UI COMPONENTS ---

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

const Gauge: React.FC<{ score: number; title: string }> = ({ score, title }) => {
    const getScoreColor = (s: number) => {
        if (s > 80) return 'stroke-emerald-400';
        if (s > 50) return 'stroke-amber-400';
        return 'stroke-rose-400';
    };
    const circumference = 2 * Math.PI * 40;
    const offset = circumference - (score / 100) * circumference;

    return (
        <div className="flex flex-col items-center">
            <div className="relative w-32 h-32">
                <svg className="w-full h-full" viewBox="0 0 100 100">
                    <circle className="stroke-current text-muted" strokeWidth="10" cx="50" cy="50" r="40" fill="transparent" />
                    <circle 
                        className={`transition-all duration-1000 ease-out ${getScoreColor(score)}`}
                        strokeWidth="10" cx="50" cy="50" r="40" fill="transparent"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        strokeLinecap="round"
                        transform="rotate(-90 50 50)"
                    />
                    <text x="50" y="50" className="font-bold text-2xl fill-foreground" textAnchor="middle" dy=".3em">{score}</text>
                </svg>
            </div>
            <p className="mt-3 text-sm font-semibold text-muted-foreground">{title}</p>
        </div>
    );
};

const ScoreBar: React.FC<{ label: string; value: 'Excellent' | 'Good' | 'Fair' | 'Poor' }> = ({ label, value }) => {
    const valueMap = {
        Excellent: { color: 'bg-emerald-500', width: '100%' },
        Good: { color: 'bg-emerald-400', width: '75%' },
        Fair: { color: 'bg-amber-400', width: '50%' },
        Poor: { color: 'bg-rose-400', width: '25%' },
    };
    const { color, width } = valueMap[value] || { color: 'bg-muted', width: '0%' };
    return (
        <div>
            <div className="flex justify-between items-center text-sm mb-1">
                <span className="text-muted-foreground">{label}</span>
                <span className="font-semibold text-foreground">{value}</span>
            </div>
            <div className="w-full bg-muted/40 rounded-full h-2.5">
                <div className={`${color} h-2.5 rounded-full transition-all`} style={{ width }}></div>
            </div>
        </div>
    );
};

// --- TAB ICONS ---

const PieChartIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
    </svg>
);

const BarChartIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
);

const TagIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5a2 2 0 012 2v5a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2zM17 17h.01M17 13h5a2 2 0 012 2v5a2 2 0 01-2 2h-5a2 2 0 01-2-2v-5a2 2 0 012-2z" />
    </svg>
);


type Tab = 'keywordExplorer' | 'nicheAnalyser' | 'channelAnalytics' | 'thumbnailTester' | 'tagExtractor';

// --- MAIN COMPONENT ---
const YoutubeNicheResearch: React.FC = () => {
    const [activeTab, setActiveTab] = useState<Tab>('keywordExplorer');
    
    // Feature States
    const [keyword, setKeyword] = useState('san diego surfing');
    const [isKeywordLoading, setIsKeywordLoading] = useState(false);
    const [keywordResults, setKeywordResults] = useState<KeywordInsights | null>(null);

    const [niche, setNiche] = useState('Sustainable Living');
    const [isNicheLoading, setIsNicheLoading] = useState(false);
    const [nicheResults, setNicheResults] = useState<NicheAnalysis | null>(null);

    const [thumbA, setThumbA] = useState<{ file: File; base64: string; mime: string; url: string } | null>(null);
    const [thumbB, setThumbB] = useState<{ file: File; base64: string; mime: string; url: string } | null>(null);
    const [thumbTitle, setThumbTitle] = useState('I Tried Every Airbnb Category');
    const [isThumbLoading, setIsThumbLoading] = useState(false);
    const [thumbResults, setThumbResults] = useState<ThumbnailAnalysis | null>(null);

    const [videoUrl, setVideoUrl] = useState('https://www.youtube.com/watch?v=example');
    const [isTagLoading, setIsTagLoading] = useState(false);
    const [tagResults, setTagResults] = useState<ExtractedTag[]>([]);

    const [error, setError] = useState<string | null>(null);

    const handleTabClick = (tab: Tab) => {
        setActiveTab(tab);
        setError(null);
    };
    
    // --- API Handlers ---
    const handleKeywordExplore = async () => {
        setIsKeywordLoading(true);
        setError(null);
        try {
            const results = await getKeywordInsights(keyword);
            setKeywordResults(results);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsKeywordLoading(false);
        }
    };

    const handleNicheAnalyse = async () => {
        setIsNicheLoading(true);
        setError(null);
        try {
            const results = await getNicheAnalysis(niche);
            setNicheResults(results);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsNicheLoading(false);
        }
    };

    const handleThumbFileChange = async (e: React.ChangeEvent<HTMLInputElement>, thumb: 'A' | 'B') => {
        const file = e.target.files?.[0];
        if (file) {
            try {
                const { data, mimeType } = await fileToBase64(file);
                const obj = { file, base64: data, mime: mimeType, url: URL.createObjectURL(file) };
                if (thumb === 'A') setThumbA(obj); else setThumbB(obj);
            } catch (err) {
                setError("Failed to read image file.");
            }
        }
    };

    const handleThumbTest = async () => {
        if (!thumbA || !thumbB || !thumbTitle.trim()) {
            setError("Please upload two thumbnails and provide a title.");
            return;
        }
        setIsThumbLoading(true);
        setError(null);
        try {
            const results = await analyzeThumbnails(thumbA.base64, thumbA.mime, thumbB.base64, thumbB.mime, thumbTitle);
            setThumbResults(results);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsThumbLoading(false);
        }
    };
    
    const handleTagExtract = async () => {
        setIsTagLoading(true);
        setError(null);
        try {
            const results = await extractVideoTags(videoUrl);
            setTagResults(results);
        } catch(err: any) {
            setError(err.message);
        } finally {
            setIsTagLoading(false);
        }
    };

    // --- RENDER FUNCTIONS ---
    
    const renderKeywordExplorer = () => (
        <Card className="space-y-6">
            <CardHeader className="space-y-2">
                <div className="flex items-center gap-3">
                    <Badge variant="accent">Signal</Badge>
                    <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">Keyword explorer</p>
                </div>
                <CardTitle>Discover high-converting keywords</CardTitle>
                <CardDescription>
                    Map intent, saturation and trendline confidence before investing in production. ZRK blends search interest with competition heuristics.
                </CardDescription>
            </CardHeader>
            <div className="flex flex-col gap-3 md:flex-row">
                <Input value={keyword} onChange={e => setKeyword(e.target.value)} placeholder="e.g. sustainable travel hacks" />
                <Button onClick={handleKeywordExplore} disabled={isKeywordLoading} className="rounded-2xl px-8">
                    {isKeywordLoading ? 'Exploring…' : 'Explore'}
                </Button>
            </div>
            {isKeywordLoading && <p className="text-center text-sm text-muted-foreground">Loading keyword insights…</p>}
            {keywordResults && (
                <div className="grid gap-6 lg:grid-cols-3">
                    <Card padded={false} className="bg-card/70 p-6">
                        <p className="text-sm font-semibold text-muted-foreground text-center">Overall score</p>
                        <Gauge score={keywordResults.overallScore} title={keywordResults.overallScore > 70 ? 'Excellent' : keywordResults.overallScore > 40 ? 'Good' : 'Needs work'} />
                        <div className="space-y-3">
                            <ScoreBar label="Search volume" value={keywordResults.scoreAnalysis.searchVolume} />
                            <ScoreBar label="Competition" value={keywordResults.scoreAnalysis.competition} />
                            <ScoreBar label="Optimization strength" value={keywordResults.scoreAnalysis.optimizationStrength} />
                        </div>
                    </Card>
                    <Card padded={false} className="lg:col-span-2 bg-card/70 p-6">
                        <div className="grid gap-6 md:grid-cols-2">
                            <div>
                                <h3 className="text-sm font-semibold text-muted-foreground mb-3">Interest over time</h3>
                                <ResponsiveContainer width="100%" height={220}>
                                    <LineChart data={keywordResults.interestOverTime}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.25)" />
                                        <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                                        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                                        <Tooltip contentStyle={{ background: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(148, 163, 184, 0.2)' }} />
                                        <Line type="monotone" dataKey="interest" stroke="#38bdf8" strokeWidth={2} dot={false} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                            <div>
                                <h3 className="text-sm font-semibold text-muted-foreground mb-3">Related searches</h3>
                                <ul className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                                    {keywordResults.relatedSearches.map((s) => (
                                        <li key={s.keyword} className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/20 px-3 py-2 text-sm">
                                            <span>{s.keyword}</span>
                                            <span className="rounded-full bg-sky-500/10 px-2.5 py-0.5 font-mono text-xs text-sky-300">{s.score}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </Card>
                </div>
            )}
        </Card>
    );
    
    const renderNicheAnalyser = () => (
        <Card className="space-y-6">
            <CardHeader className="space-y-2">
                <div className="flex items-center gap-3">
                    <Badge>Step 2</Badge>
                    <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">Niche viability</p>
                </div>
                <CardTitle>Niche analysis</CardTitle>
                <CardDescription>Quantify market size, saturation pressure and monetization headroom.</CardDescription>
            </CardHeader>
            <div className="flex flex-col gap-3 md:flex-row">
                <Input value={niche} onChange={e => setNiche(e.target.value)} placeholder="e.g. regenerative finance explainer" />
                <Button onClick={handleNicheAnalyse} disabled={isNicheLoading} className="rounded-2xl px-8">
                    {isNicheLoading ? 'Analyzing…' : 'Analyze'}
                </Button>
            </div>
            {isNicheLoading && <p className="text-center text-sm text-muted-foreground">Loading niche analysis…</p>}
            {nicheResults && (
                <div className="grid gap-6 md:grid-cols-3">
                    {(Object.keys(nicheResults) as Array<keyof NicheAnalysis>).map((key) => {
                        const data = nicheResults[key];
                        return (
                            <Card key={key} padded={false} className="space-y-4 rounded-2xl bg-card/80 p-6 text-center">
                                <p className="text-sm font-semibold text-muted-foreground capitalize">{key}</p>
                                <Gauge score={data.score} title="Score" />
                                <p className="text-sm text-muted-foreground">{data.summary}</p>
                                <div className="space-y-2 rounded-2xl border border-border/60 bg-muted/10 p-4 text-left text-sm">
                                    {key === 'marketSize' && (
                                        <>
                                            <p><span className="font-semibold text-foreground">TAM:</span> {data.addressableMarket}</p>
                                            <p><span className="font-semibold text-foreground">Loyal fans:</span> {data.loyalFans}</p>
                                        </>
                                    )}
                                    {key === 'saturation' && (
                                        <>
                                            <p><span className="font-semibold text-foreground">Reach beyond subs:</span> {data.reachBeyondSubscribers}</p>
                                            <p><span className="font-semibold text-foreground">Avg. views:</span> {data.avgViews}</p>
                                        </>
                                    )}
                                    {key === 'monetization' && (
                                        <>
                                            <p><span className="font-semibold text-foreground">Viewer loyalty:</span> {data.viewersLoyalty}</p>
                                            <p><span className="font-semibold text-foreground">RPM range:</span> {data.rpmEstimation}</p>
                                        </>
                                    )}
                                </div>
                            </Card>
                        );
                    })}
                </div>
            )}
        </Card>
    );
    
    const renderChannelAnalytics = () => {
        const geoData = [{ name: 'United States', value: 66.3 }, { name: 'Canada', value: 8.9 }, { name: 'Spain', value: 4.9 }, { name: 'Norway', value: 2.2 }];
        return (
            <Card className="space-y-6">
                <CardHeader className="space-y-2">
                    <div className="flex items-center gap-3">
                        <Badge variant="accent">Benchmarks</Badge>
                        <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">Channel analytics</p>
                    </div>
                    <CardTitle>Channel performance benchmarks</CardTitle>
                    <CardDescription>Directional metrics to calibrate your growth expectations.</CardDescription>
                </CardHeader>
                <div className="grid gap-4 md:grid-cols-3">
                    <Card padded={false} className="bg-gradient-to-br from-emerald-500/10 to-teal-500/5 p-6 text-center">
                        <p className="text-sm text-muted-foreground">Channel revenue</p>
                        <p className="mt-2 text-4xl font-bold text-emerald-300">$59,000</p>
                        <p className="text-xs text-muted-foreground">Last 30 days</p>
                    </Card>
                    <Card padded={false} className="p-6 text-center">
                        <p className="text-sm text-muted-foreground">Saturation score</p>
                        <Gauge score={60} title="Market density" />
                    </Card>
                    <Card padded={false} className="space-y-3 p-6">
                        <p className="text-sm font-semibold text-muted-foreground">Top geographies</p>
                        {geoData.map((g) => (
                            <div key={g.name}>
                                <div className="flex justify-between text-xs text-muted-foreground"><span>{g.name}</span><span>{g.value}%</span></div>
                                <div className="mt-1 h-1.5 w-full rounded-full bg-muted/40">
                                    <div className="h-full rounded-full bg-sky-400" style={{ width: `${g.value}%` }}></div>
                                </div>
                            </div>
                        ))}
                    </Card>
                </div>
                <Card padded={false} className="p-6">
                    <p className="text-sm font-semibold text-muted-foreground mb-4 text-center">Channel growth rate benchmark (30 days)</p>
                    <div className="relative h-10">
                        <div className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400" />
                        <div className="absolute top-1/2 -translate-y-1/2" style={{ left: '20%' }}>
                            <div className="h-4 w-4 -translate-x-1/2 rounded-full border-2 border-white bg-rose-400" />
                            <p className="mt-2 -translate-x-1/2 text-xs text-muted-foreground">Lowest</p>
                        </div>
                        <div className="absolute top-1/2 -translate-y-1/2" style={{ left: '80%' }}>
                            <div className="h-4 w-4 -translate-x-1/2 rounded-full border-2 border-white bg-emerald-300" />
                            <p className="mt-2 -translate-x-1/2 text-xs text-muted-foreground">Highest</p>
                        </div>
                        <div className="absolute top-1/2 -translate-y-1/2" style={{ left: '45%' }}>
                            <div className="h-5 w-5 -translate-x-1/2 rounded-full border-2 border-white bg-sky-400" />
                            <p className="mt-3 -translate-x-1/2 text-xs font-semibold text-foreground">Your channel</p>
                        </div>
                        <div className="absolute top-1/2 -translate-y-1/2" style={{ left: '60%' }}>
                            <div className="h-5 w-5 -translate-x-1/2 rounded-full border-2 border-white bg-indigo-400" />
                            <p className="mt-3 -translate-x-1/2 text-xs font-semibold text-foreground">Niche median</p>
                        </div>
                    </div>
                </Card>
            </Card>
        );
    };
    
    const renderThumbnailTester = () => (
         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 bg-gray-700/50 p-4 rounded-lg space-y-4">
                <h3 className="font-bold">Thumbnail Tester</h3>
                <input type="text" value={thumbTitle} onChange={e => setThumbTitle(e.target.value)} placeholder="Video Title" className="w-full p-2 bg-gray-800 border border-gray-600 rounded-md"/>
                <div>
                    <label className="text-sm">Thumbnail A</label>
                    <input type="file" accept="image/*" onChange={e => handleThumbFileChange(e, 'A')} className="text-xs file:mr-2 file:py-1 file:px-2 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-500/20 file:text-blue-300 hover:file:bg-blue-500/30"/>
                </div>
                <div>
                    <label className="text-sm">Thumbnail B</label>
                    <input type="file" accept="image/*" onChange={e => handleThumbFileChange(e, 'B')} className="text-xs file:mr-2 file:py-1 file:px-2 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-500/20 file:text-blue-300 hover:file:bg-blue-500/30"/>
                </div>
                <button onClick={handleThumbTest} disabled={isThumbLoading} className="w-full px-6 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 disabled:bg-gray-600">
                    {isThumbLoading ? 'Analyzing...' : 'Test Thumbnails'}
                </button>
            </div>
             <div className="lg:col-span-2 bg-gray-700/50 p-4 rounded-lg">
                <div className="flex gap-4 mb-4">
                    <div className="w-1/2">{thumbA ? <img src={thumbA.url} className="rounded" /> : <div className="aspect-video bg-gray-800 rounded flex items-center justify-center">A</div>}</div>
                    <div className="w-1/2">{thumbB ? <img src={thumbB.url} className="rounded" /> : <div className="aspect-video bg-gray-800 rounded flex items-center justify-center">B</div>}</div>
                </div>
                {thumbResults && (
                    <div className="bg-gray-800 p-4 rounded-lg">
                        <h3 className="font-bold mb-2">AI Analysis</h3>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="font-semibold">Thumbnail A Score: <span className="text-blue-400">{thumbResults.scoreA}/100</span></p>
                                <ul className="list-disc list-inside text-gray-400">
                                    <li>Clarity: {thumbResults.analysisA.clarity}</li>
                                    <li>Emotion: {thumbResults.analysisA.emotion}</li>
                                    <li>Branding: {thumbResults.analysisA.branding}</li>
                                </ul>
                            </div>
                             <div>
                                <p className="font-semibold">Thumbnail B Score: <span className="text-blue-400">{thumbResults.scoreB}/100</span></p>
                                <ul className="list-disc list-inside text-gray-400">
                                    <li>Clarity: {thumbResults.analysisB.clarity}</li>
                                    <li>Emotion: {thumbResults.analysisB.emotion}</li>
                                    <li>Branding: {thumbResults.analysisB.branding}</li>
                                </ul>
                            </div>
                        </div>
                         <div className="mt-4 pt-2 border-t border-gray-600">
                             <p className="font-bold">Recommendation: <span className="text-green-400">Thumbnail {thumbResults.winner} is the predicted winner.</span></p>
                            <p className="text-sm text-gray-400">{thumbResults.recommendation}</p>
                         </div>
                    </div>
                )}
             </div>
         </div>
    );
    
    const renderTagExtractor = () => (
        <div className="space-y-6">
            <div className="flex gap-4 items-end p-4 bg-gray-700/50 rounded-lg">
                <input type="text" value={videoUrl} onChange={e => setVideoUrl(e.target.value)} className="flex-1 p-2 bg-gray-800 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Enter YouTube Video URL..." />
                <button onClick={handleTagExtract} disabled={isTagLoading} className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 disabled:bg-gray-600">
                    {isTagLoading ? 'Extracting...' : 'Extract Tags'}
                </button>
            </div>
             {isTagLoading && <p className="text-center">Loading tags...</p>}
            {tagResults.length > 0 && (
                <div className="overflow-x-auto bg-gray-700/50 p-4 rounded-lg">
                    <table className="w-full text-sm">
                        <thead className="text-xs text-gray-300 uppercase">
                            <tr><th className="p-2 text-left">Tag</th><th className="p-2 text-center">Search Volume</th><th className="p-2 text-center">Competition</th><th className="p-2 text-center">Overall Score</th></tr>
                        </thead>
                        <tbody>
                            {tagResults.map(t => (
                                <tr key={t.tag} className="border-b border-gray-600">
                                    <td className="p-2 font-medium text-white">{t.tag}</td>
                                    <td className="p-2 text-center font-mono">{t.searchVolume.toLocaleString()}</td>
                                    <td className="p-2 text-center">{t.competition}</td>
                                    <td className="p-2 text-center"><span className="font-mono bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full text-xs">{t.overallScore}</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );


    const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
        { id: 'keywordExplorer', label: 'Keyword Explorer', icon: <ResearchIcon /> },
        { id: 'nicheAnalyser', label: 'Niche Analyser', icon: <PieChartIcon /> },
        { id: 'channelAnalytics', label: 'Channel Analytics', icon: <BarChartIcon /> },
        { id: 'thumbnailTester', label: 'Thumbnail Tester', icon: <ImageIcon /> },
        { id: 'tagExtractor', label: 'Tag Extractor', icon: <TagIcon /> },
    ];

    const renderContent = () => {
        switch (activeTab) {
            case 'keywordExplorer': return renderKeywordExplorer();
            case 'nicheAnalyser': return renderNicheAnalyser();
            case 'channelAnalytics': return renderChannelAnalytics();
            case 'thumbnailTester': return renderThumbnailTester();
            case 'tagExtractor': return renderTagExtractor();
            default: return null;
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-white">YouTube Content Strategy Toolkit</h1>
            <div className="flex border-b border-gray-700 flex-wrap">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => handleTabClick(tab.id)}
                        className={`flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                            activeTab === tab.id
                                ? 'border-blue-500 text-white'
                                : 'border-transparent text-gray-400 hover:text-white'
                        }`}
                    >
                        {tab.icon} {tab.label}
                    </button>
                ))}
            </div>
            {error && <div className="p-4 bg-red-500/20 text-red-300 border border-red-500 rounded-lg">{error}</div>}
            <div className="animate-fade-in">
                {renderContent()}
            </div>
            <style>{`.animate-fade-in { animation: fadeIn 0.5s ease-in-out; } @keyframes fadeIn { 0% { opacity: 0; } 100% { opacity: 1; } }`}</style>
        </div>
    );
};

export default YoutubeNicheResearch;