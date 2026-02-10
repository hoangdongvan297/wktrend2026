'use client';

import { useState } from 'react';
import { Zap, Globe, Sparkles, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { generateArticleAction } from '@/app/actions/ai-content-actions';
import { COUNTRIES } from '@/lib/constants';
import { useRouter } from 'next/navigation';

interface GenerationTask {
    id: string;
    region: string;
    provider: 'claude' | 'gpt4' | 'grok';
    status: 'pending' | 'generating' | 'success' | 'error';
    articleId?: string;
    title?: string;
    error?: string;
}

export default function BulkGeneratePage() {
    const router = useRouter();
    const [selectedRegions, setSelectedRegions] = useState<string[]>(['US', 'GB', 'IN']);
    const [providerDistribution, setProviderDistribution] = useState({
        claude: 50,
        gpt4: 30,
        grok: 20
    });
    const [isGenerating, setIsGenerating] = useState(false);
    const [tasks, setTasks] = useState<GenerationTask[]>([]);
    const [currentTaskIndex, setCurrentTaskIndex] = useState(0);

    const toggleRegion = (code: string) => {
        setSelectedRegions(prev =>
            prev.includes(code)
                ? prev.filter(c => c !== code)
                : [...prev, code]
        );
    };

    const selectAllRegions = () => {
        setSelectedRegions(COUNTRIES.map(c => c.code));
    };

    const clearRegions = () => {
        setSelectedRegions([]);
    };

    const assignProvider = (index: number): 'claude' | 'gpt4' | 'grok' => {
        const rand = Math.random() * 100;
        if (rand < providerDistribution.claude) return 'claude';
        if (rand < providerDistribution.claude + providerDistribution.gpt4) return 'gpt4';
        return 'grok';
    };

    const startBulkGeneration = async () => {
        if (selectedRegions.length === 0) {
            alert('Please select at least one region');
            return;
        }

        setIsGenerating(true);
        setCurrentTaskIndex(0);

        // Create tasks
        const newTasks: GenerationTask[] = selectedRegions.map((region, index) => ({
            id: `${region}-${Date.now()}`,
            region,
            provider: assignProvider(index),
            status: 'pending'
        }));

        setTasks(newTasks);

        // Generate articles sequentially
        for (let i = 0; i < newTasks.length; i++) {
            setCurrentTaskIndex(i);
            const task = newTasks[i];

            // Update status to generating
            setTasks(prev => prev.map((t, idx) =>
                idx === i ? { ...t, status: 'generating' } : t
            ));

            try {
                const result = await generateArticleAction({
                    provider: task.provider,
                    template: 'top10',
                    region: task.region,
                    videoCount: 10
                });

                if (result.error) {
                    setTasks(prev => prev.map((t, idx) =>
                        idx === i ? { ...t, status: 'error', error: result.error } : t
                    ));
                } else {
                    setTasks(prev => prev.map((t, idx) =>
                        idx === i ? {
                            ...t,
                            status: 'success',
                            articleId: result.article?.id,
                            title: result.article?.title
                        } : t
                    ));
                }
            } catch (error: any) {
                setTasks(prev => prev.map((t, idx) =>
                    idx === i ? { ...t, status: 'error', error: error.message } : t
                ));
            }

            // Small delay between generations
            await new Promise(resolve => setTimeout(resolve, 1000));
        }

        setIsGenerating(false);
    };

    const successCount = tasks.filter(t => t.status === 'success').length;
    const errorCount = tasks.filter(t => t.status === 'error').length;
    const pendingCount = tasks.filter(t => t.status === 'pending').length;

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white mb-2">Bulk Article Generation</h1>
                <p className="text-slate-400">Generate multiple articles across regions simultaneously</p>
            </div>

            {!isGenerating && tasks.length === 0 && (
                <>
                    {/* Region Selection */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                                <Globe className="w-5 h-5" />
                                Select Regions ({selectedRegions.length})
                            </h2>
                            <div className="flex gap-2">
                                <button
                                    onClick={selectAllRegions}
                                    className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm transition-colors"
                                >
                                    Select All
                                </button>
                                <button
                                    onClick={clearRegions}
                                    className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm transition-colors"
                                >
                                    Clear
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                            {COUNTRIES.map((country) => (
                                <button
                                    key={country.code}
                                    onClick={() => toggleRegion(country.code)}
                                    className={`p-3 rounded-xl text-left transition-all ${selectedRegions.includes(country.code)
                                            ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white'
                                            : 'glass-dark hover:bg-white/10 text-slate-300'
                                        }`}
                                >
                                    <div className="text-2xl mb-1">{country.flag}</div>
                                    <div className="text-xs font-semibold">{country.code}</div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Provider Distribution */}
                    <div className="space-y-4">
                        <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                            <Sparkles className="w-5 h-5" />
                            AI Provider Distribution
                        </h2>

                        <div className="glass-dark p-6 rounded-2xl space-y-4">
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-white font-semibold">Claude</span>
                                    <span className="text-slate-400">{providerDistribution.claude}%</span>
                                </div>
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={providerDistribution.claude}
                                    onChange={(e) => setProviderDistribution(prev => ({
                                        ...prev,
                                        claude: parseInt(e.target.value)
                                    }))}
                                    className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer"
                                />
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-white font-semibold">GPT-4</span>
                                    <span className="text-slate-400">{providerDistribution.gpt4}%</span>
                                </div>
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={providerDistribution.gpt4}
                                    onChange={(e) => setProviderDistribution(prev => ({
                                        ...prev,
                                        gpt4: parseInt(e.target.value)
                                    }))}
                                    className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer"
                                />
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-white font-semibold">Grok</span>
                                    <span className="text-slate-400">{providerDistribution.grok}%</span>
                                </div>
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={providerDistribution.grok}
                                    onChange={(e) => setProviderDistribution(prev => ({
                                        ...prev,
                                        grok: parseInt(e.target.value)
                                    }))}
                                    className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Start Button */}
                    <div className="flex justify-end">
                        <button
                            onClick={startBulkGeneration}
                            disabled={selectedRegions.length === 0}
                            className="px-8 py-4 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold text-lg flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg"
                        >
                            <Zap className="w-5 h-5" />
                            Generate {selectedRegions.length} Articles
                        </button>
                    </div>
                </>
            )}

            {/* Progress View */}
            {(isGenerating || tasks.length > 0) && (
                <div className="space-y-6">
                    {/* Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="glass-dark p-4 rounded-xl">
                            <div className="text-sm text-slate-400 mb-1">Total</div>
                            <div className="text-2xl font-bold text-white">{tasks.length}</div>
                        </div>
                        <div className="glass-dark p-4 rounded-xl">
                            <div className="text-sm text-slate-400 mb-1">Success</div>
                            <div className="text-2xl font-bold text-green-500">{successCount}</div>
                        </div>
                        <div className="glass-dark p-4 rounded-xl">
                            <div className="text-sm text-slate-400 mb-1">Failed</div>
                            <div className="text-2xl font-bold text-red-500">{errorCount}</div>
                        </div>
                        <div className="glass-dark p-4 rounded-xl">
                            <div className="text-sm text-slate-400 mb-1">Pending</div>
                            <div className="text-2xl font-bold text-slate-400">{pendingCount}</div>
                        </div>
                    </div>

                    {/* Task List */}
                    <div className="space-y-3">
                        {tasks.map((task, index) => (
                            <div
                                key={task.id}
                                className={`glass-dark p-4 rounded-xl flex items-center justify-between ${task.status === 'generating' ? 'ring-2 ring-purple-500' : ''
                                    }`}
                            >
                                <div className="flex items-center gap-4">
                                    <div className="text-2xl">
                                        {COUNTRIES.find(c => c.code === task.region)?.flag}
                                    </div>
                                    <div>
                                        <div className="text-white font-semibold">
                                            {COUNTRIES.find(c => c.code === task.region)?.name}
                                        </div>
                                        <div className="text-sm text-slate-400">
                                            {task.provider.toUpperCase()}
                                            {task.title && ` • ${task.title.substring(0, 50)}...`}
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    {task.status === 'pending' && (
                                        <div className="text-slate-500">Waiting...</div>
                                    )}
                                    {task.status === 'generating' && (
                                        <Loader2 className="w-5 h-5 text-purple-500 animate-spin" />
                                    )}
                                    {task.status === 'success' && (
                                        <CheckCircle className="w-5 h-5 text-green-500" />
                                    )}
                                    {task.status === 'error' && (
                                        <XCircle className="w-5 h-5 text-red-500" />
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Actions */}
                    {!isGenerating && (
                        <div className="flex gap-4">
                            <button
                                onClick={() => {
                                    setTasks([]);
                                    setCurrentTaskIndex(0);
                                }}
                                className="flex-1 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors"
                            >
                                Start New Batch
                            </button>
                            <button
                                onClick={() => router.push('/admin/content')}
                                className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-semibold transition-all shadow-lg"
                            >
                                View All Articles
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
