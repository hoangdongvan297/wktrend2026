'use client';

import { useState, useEffect, Fragment } from 'react';
import { motion } from 'framer-motion';
import { Music, PlayCircle, BarChart2, Radio, AlertCircle } from 'lucide-react';
import { getYouTubeMusicChartsAction } from '@/app/actions/youtube-music-actions';
import VideoCard from '@/components/VideoCard';
import MusicCategoryBar from '@/components/MusicCategoryBar';
import AdUnit from '@/components/AdUnit';

interface Props {
    country: {
        code: string;
        name: string;
        flag: string;
    };
}

export default function YouTubeMusicClientContent({ country }: Props) {
    const region = country.code;
    const [videos, setVideos] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [genre, setGenre] = useState('all');

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const { videos: fetchedVideos, error: fetchError } = await getYouTubeMusicChartsAction(region, genre);
                if (fetchError) {
                    setError(fetchError);
                } else {
                    setVideos(fetchedVideos || []);
                }
            } catch (err) {
                setError('Failed to load chart data');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [region, genre]);

    return (
        <div className="relative min-h-screen">
            <main className="relative z-10">
                {/* Hero / Banner Redesigned */}
                <div className="relative py-20 mb-8 overflow-hidden">
                    <div className="container-custom relative z-10 text-center">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-600/10 border border-red-500/20 text-red-600 dark:text-red-400 font-black text-[11px] uppercase tracking-widest mb-6 backdrop-blur-md"
                        >
                            <Music className="w-4 h-4" />
                            <span>Official Charts: {country.name}</span>
                        </motion.div>

                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-5xl md:text-7xl font-black tracking-tight mb-6 dark:text-white"
                        >
                            YouTube <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-rose-500">Music Charts</span>
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="text-lg md:text-xl text-gray-500 dark:text-white/60 max-w-2xl mx-auto font-medium"
                        >
                            The most played music videos on YouTube right now in <span className="text-red-600 font-black">{country.name}</span>. Updated hourly.
                        </motion.p>
                    </div>
                </div>

                <div className="container-custom pb-20">
                    {/* Stats / Highlight Cards Redesigned */}
                    <div className="grid grid-cols-3 gap-3 md:gap-8 mb-8 md:mb-12">
                        {[
                            { icon: PlayCircle, title: 'Top Songs', desc: 'Most played tracks', color: 'bg-red-50 dark:bg-red-500/10 text-red-600', delay: 0.3 },
                            { icon: BarChart2, title: 'Trending MVs', desc: 'Viral music videos', color: 'bg-purple-50 dark:bg-purple-500/10 text-purple-600', delay: 0.4 },
                            { icon: Radio, title: 'Discover', desc: 'Fresh hits & artists', color: 'bg-blue-50 dark:bg-blue-500/10 text-blue-600', delay: 0.5 }
                        ].map((stat, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: stat.delay }}
                                className="glossy-card p-3 md:p-8 group transition-all duration-500 hover:scale-105"
                            >
                                <div className={`w-10 h-10 md:w-14 md:h-14 rounded-xl md:rounded-2xl ${stat.color} flex items-center justify-center mb-2 md:mb-6 shadow-sm`}>
                                    <stat.icon className="w-5 h-5 md:w-7 md:h-7" />
                                </div>
                                <h3 className="text-xs md:text-2xl font-black text-gray-900 dark:text-white mb-1 md:mb-2 leading-tight">{stat.title}</h3>
                                <p className="text-gray-500 dark:text-white/50 font-bold text-[10px] md:text-sm leading-tight hidden sm:block md:block">{stat.desc}</p>
                            </motion.div>
                        ))}
                    </div>

                    {/* Chart List */}
                    <div className="space-y-8">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-black/5 dark:border-white/10">
                            <h2 className="text-3xl font-black tracking-tight dark:text-white flex items-center gap-3">
                                <span className="w-2 h-8 bg-red-600 rounded-full" />
                                Top 100 Trending Music Videos - {country.name}
                            </h2>
                            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/50 dark:bg-white/5 border border-black/5 dark:border-white/10 text-[11px] font-black uppercase tracking-widest text-gray-500">
                                <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                                Real-time Data
                            </div>
                        </div>

                        <div className="pt-2">
                            <MusicCategoryBar selectedCategory={genre} onSelect={setGenre} region={region} />
                        </div>

                        {loading ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                                {[...Array(8)].map((_, i) => (
                                    <div key={i} className="aspect-video bg-white/40 dark:bg-white/5 rounded-3xl animate-pulse backdrop-blur-md" />
                                ))}
                            </div>
                        ) : error ? (
                            <div className="text-center py-20 glossy-card border-red-500/20 max-w-2xl mx-auto">
                                <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-6" />
                                <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Oops! Failed to load charts.</h3>
                                <p className="text-gray-500 dark:text-white/60 mb-8">{error}</p>
                                <button
                                    onClick={() => window.location.reload()}
                                    className="px-8 py-3 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 text-white font-black hover:shadow-2xl transition-all"
                                >
                                    Retry Analysis
                                </button>
                            </div>
                        ) : (videos.length === 0 ? (
                            <div className="text-center py-24 glossy-card border-dashed">
                                <p className="text-xl font-bold text-gray-400">No videos found for this genre in {country.name}.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-y-10 gap-x-8">
                                {videos.map((video, index) => (
                                    <Fragment key={typeof video.id === 'string' ? video.id : video.id?.videoId}>
                                        {/* Insert Ad after 4th item (index 3) */}
                                        {index === 4 && (
                                            <div className="col-span-full py-6">
                                                <AdUnit slot="article" className="max-w-4xl mx-auto" />
                                            </div>
                                        )}
                                        <VideoCard
                                            key={typeof video.id === 'string' ? video.id : video.id?.videoId}
                                            video={video}
                                            rank={index + 1}
                                            region={region}
                                        />
                                    </Fragment>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
}
