'use client';

import { useState, useEffect } from 'react';
import { Sparkles, Zap, Brain, FileText, Globe, Video, ArrowRight, CheckCircle, Loader2, AlertTriangle, Lightbulb } from 'lucide-react';
import { generateArticleAction } from '@/app/actions/ai-content-actions';
import { getTrendingVideosAction } from '@/app/actions/video-actions';
import { checkDuplicateTitleAction, suggestArticleTopicsAction } from '@/app/actions/ai-recommendations-actions';
import { COUNTRIES } from '@/lib/constants';
import { CATEGORIES } from '@/lib/constants';
import { useRouter } from 'next/navigation';

const AI_PROVIDERS = [
    {
        id: 'claude' as const,
        name: 'Claude 3.5 Sonnet',
        icon: Brain,
        color: 'from-purple-500 to-pink-500',
        description: 'Best for professional, well-structured content',
        speed: 'Fast',
        quality: 'Excellent',
        cost: '$0.015/article'
    },
    {
        id: 'gemini' as const,
        name: 'Google Gemini 1.5 Pro',
        icon: Sparkles,
        color: 'from-blue-500 to-indigo-500',
        description: 'Google\'s most capable AI model',
        speed: 'Fast',
        quality: 'Excellent',
        cost: '$0.01/article'
    },
    {
        id: 'openrouter' as const,
        name: 'Grok 4.1 (OpenRouter)',
        icon: Zap,
        color: 'from-cyan-500 to-teal-500',
        description: 'X.AI\'s Grok via OpenRouter',
        speed: 'Ultra Fast',
        quality: 'Excellent',
        cost: '$0.005/article'
    },
    {
        id: 'gpt4' as const,
        name: 'GPT-4o',
        icon: Lightbulb,
        color: 'from-green-500 to-emerald-500',
        description: 'Balanced quality and creativity',
        speed: 'Medium',
        quality: 'Excellent',
        cost: '$0.02/article'
    }
];

const TEMPLATES = [
    {
        id: 'top10' as const,
        name: 'Top 10 Trending',
        description: 'Comprehensive article about the top trending videos',
        icon: '🔥',
        example: '"Top 10 Viral Videos Taking Over YouTube Right Now"'
    },
    {
        id: 'category' as const,
        name: 'Category Deep Dive',
        description: 'In-depth analysis of trending videos in a specific category',
        icon: '📊',
        example: '"What\'s Trending in Gaming: Top Videos This Week"'
    },
    {
        id: 'breakdown' as const,
        name: 'Trend Breakdown',
        description: 'Analytical breakdown of why videos are trending',
        icon: '🔍',
        example: '"Why These Videos Are Going Viral: A Deep Analysis"'
    }
];

export default function GenerateArticlePage() {
    const router = useRouter();
    const [selectedProvider, setSelectedProvider] = useState<'claude' | 'gpt4' | 'grok' | 'gemini' | 'openrouter'>('gemini');
    const [selectedTemplate, setSelectedTemplate] = useState<'top10' | 'category' | 'breakdown'>('top10');
    const [selectedRegion, setSelectedRegion] = useState('US');
    const [selectedCategory, setSelectedCategory] = useState('0');
    const [videoCount, setVideoCount] = useState(10);
    const [previewVideos, setPreviewVideos] = useState<any[]>([]);
    const [isLoadingPreview, setIsLoadingPreview] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [generationProgress, setGenerationProgress] = useState('');
    const [generatedArticle, setGeneratedArticle] = useState<any>(null);
    const [duplicateCheck, setDuplicateCheck] = useState<any>(null);
    const [topicSuggestions, setTopicSuggestions] = useState<any[]>([]);

    // Load preview videos and topic suggestions when region/category changes
    useEffect(() => {
        loadPreviewVideos();
        loadTopicSuggestions();
    }, [selectedRegion, selectedCategory]);

    async function loadTopicSuggestions() {
        try {
            const suggestions = await suggestArticleTopicsAction(3);
            setTopicSuggestions(suggestions);
        } catch (error) {
            console.error('Failed to load topic suggestions:', error);
        }
    }

    async function loadPreviewVideos() {
        setIsLoadingPreview(true);
        try {
            const { videos } = await getTrendingVideosAction(selectedRegion, selectedCategory);
            setPreviewVideos(videos?.slice(0, 20) || []);
        } catch (error) {
            console.error('Failed to load preview videos:', error);
        } finally {
            setIsLoadingPreview(false);
        }
    }

    async function handleGenerate() {
        setIsGenerating(true);
        setGenerationProgress('Checking for duplicates...');

        try {
            // Generate potential title for duplicate check
            const potentialTitle = `Top Trending Videos in ${COUNTRIES.find(c => c.code === selectedRegion)?.name} Right Now`;
            const dupCheck = await checkDuplicateTitleAction(potentialTitle);
            setDuplicateCheck(dupCheck);

            if (dupCheck.isDuplicate) {
                const proceed = confirm(`⚠️ Similar content detected!\n\n"${dupCheck.similarArticles[0].title}"\n\nSimilarity: ${dupCheck.similarArticles[0].similarity}%\n\nDo you want to proceed anyway?`);
                if (!proceed) {
                    setIsGenerating(false);
                    return;
                }
            }

            setGenerationProgress('Fetching trending videos...');
            setGenerationProgress(`Generating article with ${AI_PROVIDERS.find(p => p.id === selectedProvider)?.name}...`);

            const result = await generateArticleAction({
                provider: selectedProvider,
                template: selectedTemplate,
                region: selectedRegion,
                category: selectedCategory === '0' ? undefined : selectedCategory,
                videoCount
            });

            if (result.error) {
                alert(`Error: ${result.error}`);
                return;
            }

            setGenerationProgress('Article generated successfully!');
            setGeneratedArticle(result.article);

        } catch (error: any) {
            alert(`Failed to generate article: ${error.message}`);
        } finally {
            setIsGenerating(false);
        }
    }

    if (generatedArticle) {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-white mb-2">Article Generated!</h1>
                        <p className="text-slate-400">Review and publish your AI-generated content</p>
                    </div>
                    <button
                        onClick={() => {
                            setGeneratedArticle(null);
                            setGenerationProgress('');
                        }}
                        className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                    >
                        Generate Another
                    </button>
                </div>

                <div className="glass-dark p-8 rounded-2xl space-y-6">
                    <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                        <CheckCircle className="w-6 h-6 text-green-500" />
                        <div>
                            <h2 className="text-2xl font-bold text-white">{generatedArticle.title}</h2>
                            <p className="text-sm text-slate-400">Generated by {generatedArticle.generatedBy?.toUpperCase()}</p>
                        </div>
                    </div>

                    <div className="prose prose-invert max-w-none">
                        <div className="text-slate-300 leading-relaxed whitespace-pre-wrap">
                            {generatedArticle.content}
                        </div>
                    </div>

                    <div className="flex gap-4 pt-6 border-t border-white/10">
                        <button
                            onClick={() => router.push(`/admin/content/edit/${generatedArticle.slug}`)}
                            className="flex-1 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors"
                        >
                            Edit Article
                        </button>
                        <button
                            onClick={() => router.push('/admin/content')}
                            className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-semibold transition-all shadow-lg"
                        >
                            View in Content Manager
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white mb-2">Generate AI Article</h1>
                <p className="text-slate-400">Create SEO-optimized articles from trending YouTube videos</p>
            </div>

            {/* Topic Suggestions */}
            {topicSuggestions.length > 0 && (
                <div className="glass-dark p-6 rounded-2xl">
                    <div className="flex items-center gap-2 mb-4">
                        <Lightbulb className="w-5 h-5 text-yellow-500" />
                        <h3 className="text-lg font-semibold text-white">Suggested Topics</h3>
                    </div>
                    <div className="space-y-3">
                        {topicSuggestions.map((suggestion, index) => (
                            <div key={index} className="p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <h4 className="text-white font-semibold mb-1">{suggestion.topic}</h4>
                                        <p className="text-sm text-slate-400">{suggestion.reason}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs px-2 py-1 rounded-full bg-green-500/20 text-green-400">
                                            {suggestion.trendingScore}% trending
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* AI Provider Selection */}
            <div className="space-y-4">
                <h2 className="text-xl font-semibold text-white">1. Choose AI Provider</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {AI_PROVIDERS.map((provider) => (
                        <button
                            key={provider.id}
                            onClick={() => setSelectedProvider(provider.id)}
                            className={`glass-dark p-6 rounded-2xl text-left transition-all ${selectedProvider === provider.id
                                ? 'ring-2 ring-white/50 bg-white/10'
                                : 'hover:bg-white/5'
                                }`}
                        >
                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${provider.color} flex items-center justify-center mb-4`}>
                                <provider.icon className="w-6 h-6 text-white" />
                            </div>
                            <h3 className="text-lg font-bold text-white mb-2">{provider.name}</h3>
                            <p className="text-sm text-slate-400 mb-4">{provider.description}</p>
                            <div className="flex gap-4 text-xs text-slate-500">
                                <span>⚡ {provider.speed}</span>
                                <span>⭐ {provider.quality}</span>
                                <span>💰 {provider.cost}</span>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Template Selection */}
            <div className="space-y-4">
                <h2 className="text-xl font-semibold text-white">2. Select Template</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {TEMPLATES.map((template) => (
                        <button
                            key={template.id}
                            onClick={() => setSelectedTemplate(template.id)}
                            className={`glass-dark p-6 rounded-2xl text-left transition-all ${selectedTemplate === template.id
                                ? 'ring-2 ring-white/50 bg-white/10'
                                : 'hover:bg-white/5'
                                }`}
                        >
                            <div className="text-4xl mb-3">{template.icon}</div>
                            <h3 className="text-lg font-bold text-white mb-2">{template.name}</h3>
                            <p className="text-sm text-slate-400 mb-3">{template.description}</p>
                            <p className="text-xs text-slate-500 italic">{template.example}</p>
                        </button>
                    ))}
                </div>
            </div>

            {/* Region & Category */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                    <label className="text-sm font-semibold text-white flex items-center gap-2">
                        <Globe className="w-4 h-4" />
                        Region
                    </label>
                    <select
                        value={selectedRegion}
                        onChange={(e) => setSelectedRegion(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-white/50"
                    >
                        {COUNTRIES.map((country) => (
                            <option key={country.code} value={country.code} className="bg-slate-900">
                                {country.flag} {country.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="space-y-3">
                    <label className="text-sm font-semibold text-white flex items-center gap-2">
                        <FileText className="w-4 h-4" />
                        Category
                    </label>
                    <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-white/50"
                    >
                        {CATEGORIES.map((cat) => (
                            <option key={cat.id} value={cat.id} className="bg-slate-900">
                                {cat.name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Video Count Slider */}
            <div className="space-y-3">
                <label className="text-sm font-semibold text-white flex items-center gap-2">
                    <Video className="w-4 h-4" />
                    Number of Videos: {videoCount}
                </label>
                <input
                    type="range"
                    min="5"
                    max="20"
                    value={videoCount}
                    onChange={(e) => setVideoCount(parseInt(e.target.value))}
                    className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer"
                />
            </div>

            {/* Video Preview */}
            <div className="space-y-4">
                <h2 className="text-xl font-semibold text-white">Preview Videos</h2>
                {isLoadingPreview ? (
                    <div className="glass-dark p-12 rounded-2xl flex items-center justify-center">
                        <Loader2 className="w-8 h-8 text-white animate-spin" />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {previewVideos.slice(0, videoCount).map((video, index) => (
                            <div key={index} className="glass-dark p-4 rounded-xl">
                                <div className="aspect-video bg-white/5 rounded-lg mb-3 overflow-hidden">
                                    <img
                                        src={video.snippet?.thumbnails?.medium?.url}
                                        alt={video.snippet?.title}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <h4 className="text-sm font-semibold text-white line-clamp-2">
                                    {video.snippet?.title}
                                </h4>
                                <p className="text-xs text-slate-400 mt-1">
                                    {video.snippet?.channelTitle}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Generate Button */}
            <div className="flex justify-end">
                <button
                    onClick={handleGenerate}
                    disabled={isGenerating || previewVideos.length === 0}
                    className="px-8 py-4 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold text-lg flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg"
                >
                    {isGenerating ? (
                        <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            {generationProgress}
                        </>
                    ) : (
                        <>
                            <Sparkles className="w-5 h-5" />
                            Generate Article
                            <ArrowRight className="w-5 h-5" />
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}
