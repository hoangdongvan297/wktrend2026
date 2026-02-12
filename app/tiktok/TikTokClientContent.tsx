'use client';

import { useState, useEffect, Fragment } from 'react';
import TikTokCard from '@/components/TikTokCard';
import { Music2, TrendingUp, Loader2, AlertCircle, Hash, Disc } from 'lucide-react';
import { getTikTokTrendsAction, getTikTokHashtagsAction, getTikTokMusicAction } from '@/app/actions/tiktok-actions';
import { TikTokVideo, TikTokHashtag, TikTokMusic } from '@/lib/tiktok-service';
import { motion } from 'framer-motion';
import AdUnit from '@/components/AdUnit';


const MusicItem = ({ song }: { song: TikTokMusic }) => {
    const [imgError, setImgError] = useState(false);

    return (
        <div className="glossy-card p-5 flex items-center gap-6 group hover:border-[#ff0050]/50 transition-all duration-500">
            <div className="w-20 h-20 rounded-2xl bg-gray-100 dark:bg-white/5 overflow-hidden relative shadow-lg group-hover:scale-105 transition-transform duration-500">
                {!imgError && song.coverThumb ? (
                    <img
                        src={song.coverThumb}
                        alt={song.title}
                        className="w-full h-full object-cover"
                        onError={() => setImgError(true)}
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-800 to-black">
                        <Disc className="w-8 h-8 text-white/20 animate-spin-slow" />
                    </div>
                )}
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-lg">
                        <div className="w-0 h-0 border-l-[6px] border-l-black border-y-[4px] border-y-transparent ml-0.5"></div>
                    </div>
                </div>
            </div>
            <div className="flex-1 min-w-0">
                <h3 className="text-gray-900 dark:text-white font-black text-lg line-clamp-1 mb-1 group-hover:text-[#ff0050] transition-colors">{song.title}</h3>
                <p className="text-gray-500 dark:text-white/50 text-sm font-bold mb-3">{song.author}</p>
                <div className="flex items-center gap-2">
                    <div className="text-[10px] font-black py-1 px-2 bg-[#ff0050]/10 text-[#ff0050] rounded-md uppercase tracking-widest">
                        {song.stats.videoCount.toLocaleString()} vids
                    </div>
                    <div className="text-[10px] font-black py-1 px-2 bg-black/5 dark:bg-white/5 text-gray-500 rounded-md uppercase tracking-widest">
                        {song.duration}s
                    </div>
                </div>
            </div>
        </div>
    );
};

export default function TikTokClientContent() {
    const [region, setRegion] = useState('VN');
    const [activeTab, setActiveTab] = useState<'videos' | 'hashtags' | 'music'>('videos');

    // Data States
    const [videos, setVideos] = useState<TikTokVideo[]>([]);
    const [hashtags, setHashtags] = useState<TikTokHashtag[]>([]);
    const [music, setMusic] = useState<TikTokMusic[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Sync with Header's country selector
    useEffect(() => {
        const saved = localStorage.getItem('selectedCountry');
        if (saved) setRegion(saved);

        const handleCountryChange = (e: any) => setRegion(e.detail);
        window.addEventListener('countryChanged', handleCountryChange);
        return () => window.removeEventListener('countryChanged', handleCountryChange);
    }, []);

    // Fetch Data when Tab or Region changes
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError(null);
            try {
                if (activeTab === 'videos') {
                    const { videos: data, error: err } = await getTikTokTrendsAction(region, 30);
                    if (err) setError(err);
                    else setVideos(data || []);
                } else if (activeTab === 'hashtags') {
                    const { hashtags: data, error: err } = await getTikTokHashtagsAction(region, 20);
                    if (err) setError(err);
                    else setHashtags(data || []);
                } else if (activeTab === 'music') {
                    const { music: data, error: err } = await getTikTokMusicAction(region, 20);
                    if (err) setError(err);
                    else setMusic(data || []);
                }
            } catch (err) {
                console.error(err);
                setError('An unexpected error occurred');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [region, activeTab]);

    return (
        <div className="relative min-h-screen">
            <main className="relative z-10">
                {/* Hero section redesigned */}
                <div className="relative py-20 mb-8 overflow-hidden">
                    <div className="container-custom relative z-10 text-center">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400 font-black text-[11px] uppercase tracking-widest mb-6 backdrop-blur-md"
                        >
                            <Music2 className="w-4 h-4" />
                            <span>Trending on TikTok</span>
                        </motion.div>

                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-5xl md:text-7xl font-black tracking-tight mb-6 dark:text-white"
                        >
                            TikTok <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00f2ea] to-[#ff0050]">Universe</span>
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="text-lg md:text-xl text-gray-500 dark:text-white/60 max-w-2xl mx-auto font-medium"
                        >
                            Explore viral videos, hot hashtags and popular sounds in <span className="text-[#ff0050] font-black">{region}</span>.
                        </motion.p>
                    </div>
                </div>

                <div className="container-custom pb-20">
                    {/* Tabs / Selection redesigned */}
                    <div className="flex justify-center mb-12">
                        <div className="inline-flex p-1.5 bg-white/50 dark:bg-black/20 backdrop-blur-xl border border-black/5 dark:border-white/10 rounded-2xl shadow-xl">
                            {[
                                { id: 'videos', label: 'Videos', icon: TrendingUp },
                                { id: 'hashtags', label: 'Hashtags', icon: Hash },
                                { id: 'music', label: 'Music', icon: Disc }
                            ].map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id as any)}
                                    className={`relative flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-black transition-all duration-300 ${activeTab === tab.id
                                        ? 'bg-gradient-to-r from-[#00f2ea] to-[#ff0050] text-white shadow-lg'
                                        : 'text-gray-500 dark:text-white/40 hover:text-gray-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5'
                                        }`}
                                >
                                    <tab.icon className="w-4 h-4" />
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Content Section */}
                    {loading ? (
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                            {[...Array(8)].map((_, i) => (
                                <div key={i} className="aspect-[9/16] rounded-3xl bg-white/40 dark:bg-white/5 animate-pulse backdrop-blur-md border border-black/5 dark:border-white/10" />
                            ))}
                        </div>
                    ) : error ? (
                        <div className="py-24 text-center glossy-card border-red-500/20 max-w-2xl mx-auto">
                            <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-6" />
                            <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Analysis Interrupted</h3>
                            <p className="text-gray-500 dark:text-white/60">{error}</p>
                        </div>
                    ) : (
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            {activeTab === 'videos' && (
                                <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                                    {videos.map((video, index) => (
                                        <Fragment key={video.id}>
                                            {/* Insert Ad after 4th item (index 3) */}
                                            {index === 4 && (
                                                <div className="col-span-full py-6">
                                                    <AdUnit slot="article" className="max-w-4xl mx-auto" />
                                                </div>
                                            )}
                                            <TikTokCard key={video.id} video={video} />
                                        </Fragment>
                                    ))}
                                </div>
                            )}

                            {activeTab === 'hashtags' && (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {hashtags.map((tag) => (
                                        <div key={tag.id} className="glossy-card p-6 flex items-center gap-6 group hover:border-[#00f2ea]/50 transition-all duration-500">
                                            <div className="w-14 h-14 rounded-2xl bg-[#00f2ea]/10 flex items-center justify-center text-[#00f2ea] group-hover:bg-[#00f2ea] group-hover:text-white transition-all duration-500 shadow-sm">
                                                <Hash className="w-7 h-7" />
                                            </div>
                                            <div>
                                                <h3 className="text-gray-900 dark:text-white font-black text-xl mb-1 flex items-center gap-2 group-hover:text-[#00f2ea] transition-colors">
                                                    #{tag.title}
                                                </h3>
                                                <p className="text-gray-500 dark:text-white/40 text-sm font-bold tracking-tight uppercase mb-2">Trending Hashtag</p>
                                                <div className="text-[11px] font-black py-1 px-2.5 bg-black/5 dark:bg-white/5 rounded-full text-black/60 dark:text-white/60 inline-block uppercase tracking-widest">
                                                    {tag.stats.viewCount.toLocaleString()} views
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {activeTab === 'music' && (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {music.map((song) => (
                                        <MusicItem key={song.id} song={song} />
                                    ))}
                                </div>
                            )}
                        </motion.div>
                    )}
                </div>
            </main>
        </div>
    );
}
