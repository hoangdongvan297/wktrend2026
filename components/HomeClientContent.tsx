'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import VideoCard from '@/components/VideoCard';
import CategoryBar from '@/components/CategoryBar';
import AdUnit from '@/components/AdUnit';
import { getTrendingVideosAction } from '@/app/actions/video-actions';
import { Loader2, AlertCircle } from 'lucide-react';
import { SUPPORTED_REGIONS } from '@/config/regions';

export default function HomeClientContent() {
    const [region, setRegion] = useState('US');
    const [category, setCategory] = useState('0'); // '0' = All

    const [videos, setVideos] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);


    // Sync with Header's country selector & Auto-detect location
    useEffect(() => {
        const saved = localStorage.getItem('selectedCountry');
        if (saved) {
            setRegion(saved);
        } else {
            // No saved preference, try to detect location
            fetch('https://ipapi.co/json/')
                .then(res => res.json())
                .then(data => {
                    if (data && data.country_code) {
                        const detectedCode = data.country_code.toUpperCase();
                        const isSupported = SUPPORTED_REGIONS.some(r => r.code === detectedCode);

                        if (isSupported) {
                            console.log(`📍 Auto-detected supported region: ${detectedCode}`);
                            setRegion(detectedCode);
                            localStorage.setItem('selectedCountry', detectedCode);

                            // Dispatch event to update Header
                            window.dispatchEvent(new CustomEvent('countryChanged', { detail: detectedCode }));
                        } else {
                            console.log(`📍 Detected region ${detectedCode} not supported. Defaulting to US.`);
                            // Optionally save 'US' to avoid checking again, or leave it to re-check next time
                            // Saving 'US' ensures we don't spam the API on every reload
                            localStorage.setItem('selectedCountry', 'US');
                        }
                    }
                })
                .catch(err => {
                    console.warn('⚠️ Geolocation detection failed:', err);
                    // Silently fail to default 'US'
                });
        }

        const handleCountryChange = (e: any) => {
            setRegion(e.detail);
        };

        window.addEventListener('countryChanged', handleCountryChange);
        return () => window.removeEventListener('countryChanged', handleCountryChange);
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError(null);
            try {
                const { videos: fetchedVideos, error: fetchError } = await getTrendingVideosAction(region, category);
                if (fetchError) {
                    setError(fetchError);
                } else {
                    setVideos(fetchedVideos || []);
                }
            } catch (err) {
                setError('Failed to load videos');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [region, category]);

    return (
        <div className="min-h-screen pb-10">

            {/* Filters Header - Normal flow (not sticky) */}
            <div className="bg-white/40 dark:bg-black/40 backdrop-blur-md border-b border-black/5 dark:border-white/10 transition-all duration-300 py-4 mt-8">
                <div className="container-custom">
                    {/* Category Bar */}
                    <CategoryBar selectedCategory={category} onSelect={setCategory} />
                </div>
            </div>

            <main className="container-custom pt-14 pb-20">

                {/* Status Line */}
                <div className="mb-16 flex items-center justify-between">
                    <h1 className="text-3xl font-extrabold flex items-center gap-2 text-gradient-primary tracking-tight">
                        🔥 Trending Now
                        {category !== '0' && <span className="text-gray-400 text-lg font-medium ml-2 tracking-normal">in {category === '10' ? 'Music' : category === '20' ? 'Gaming' : 'Category'}</span>}
                    </h1>
                </div>

                {/* Header Ad Slot */}
                <div className="mb-12">
                    <AdUnit slot="header" />
                </div>

                {/* Content */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-y-10 gap-x-6">
                        {[...Array(8)].map((_, i) => (
                            <div key={i} className="flex flex-col gap-4 animate-pulse">
                                <div className="aspect-video bg-gray-200 rounded-xl"></div>
                                <div className="flex gap-3">
                                    <div className="w-10 h-10 rounded-full bg-gray-200 flex-shrink-0"></div>
                                    <div className="flex-1 space-y-2">
                                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : error ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
                        <h3 className="text-xl font-bold mb-2 text-gray-900">Oops! Something went wrong</h3>
                        <p className="text-gray-500 mb-6">{error}</p>
                        <button
                            onClick={() => window.location.reload()}
                            className="px-6 py-2 rounded-full bg-gray-900 text-white font-semibold hover:bg-black transition-colors"
                        >
                            Try Again
                        </button>
                    </div>
                ) : videos.length === 0 ? (
                    <div className="text-center py-20">
                        <p className="text-xl text-gray-500">No trending videos found for this category/region.</p>
                    </div>
                ) : (
                    <>
                        {/* Regional SEO Links */}
                        <div className="mb-12 flex flex-wrap gap-2 items-center">
                            <span className="text-xs font-black uppercase tracking-widest text-gray-500 mr-2">Top Markets:</span>
                            {[
                                { id: 'VN', name: 'Vietnam', flag: '🇻🇳' },
                                { id: 'US', name: 'USA', flag: '🇺🇸' },
                                { id: 'JP', name: 'Japan', flag: '🇯🇵' },
                                { id: 'KR', name: 'Korea', flag: '🇰🇷' },
                                { id: 'TH', name: 'Thailand', flag: '🇹🇭' },
                            ].map(c => (
                                <Link
                                    key={c.id}
                                    href={`/trending/${c.id.toLowerCase()}`}
                                    className="px-4 py-2 rounded-full bg-white/50 dark:bg-white/5 border border-black/5 dark:border-white/10 text-xs font-bold text-gray-600 dark:text-white/60 hover:text-black dark:hover:text-white transition-all flex items-center gap-1.5"
                                >
                                    <span>{c.flag}</span>
                                    <span>{c.name}</span>
                                </Link>
                            ))}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-y-12 gap-x-6">
                            {/* Insert Inline Ad after 4th item (first row on desktop) */}
                            {videos.length > 0 && (
                                <div className="col-span-full mb-8">
                                    <AdUnit slot="article" className="max-w-4xl mx-auto" />
                                </div>
                            )}

                            {videos.map((video, index) => (
                                <VideoCard
                                    key={typeof video.id === 'string' ? video.id : video.id?.videoId}
                                    video={video}
                                    rank={index + 1}
                                    region={region}
                                    priority={index < 4}
                                />
                            ))}
                        </div>
                    </>
                )}

            </main>
        </div>
    );
}
