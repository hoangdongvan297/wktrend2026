'use client';

import { useState, useEffect, Fragment } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Music2, Play, TrendingUp, Globe, BarChart2 } from 'lucide-react';
import { getSpotifyRankingsAction, type SpotifyTrack } from '@/app/actions/spotify-actions';
import AdUnit from '@/components/AdUnit';

export default function SpotifyClientContent() {
    const [tracks, setTracks] = useState<SpotifyTrack[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch Data
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError(null);
            try {
                const { tracks: fetchedTracks, error: fetchError } = await getSpotifyRankingsAction();

                if (fetchError) {
                    setError(fetchError);
                    setTracks([]);
                } else if (fetchedTracks && fetchedTracks.length > 0) {
                    setTracks(fetchedTracks);
                } else {
                    setTracks([]);
                    setError('No tracks found.');
                }
            } catch (err) {
                console.error(err);
                setError('Failed to load chart data');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    return (
        <div className="relative min-h-screen">
            <main className="relative z-10">
                {/* Hero section with Spotify Branding (Green) */}
                <div className="relative py-20 mb-8 overflow-hidden">
                    <div className="container-custom relative z-10 text-center">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1DB954]/10 border border-[#1DB954]/20 text-[#1DB954] font-black text-[11px] uppercase tracking-widest mb-6 backdrop-blur-md"
                        >
                            <Music2 className="w-4 h-4" />
                            <span>Spotify Global Charts</span>
                        </motion.div>

                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-5xl md:text-7xl font-black tracking-tight mb-6 dark:text-white"
                        >
                            Top 50 <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#1DB954] to-[#1ed760] drop-shadow-sm">Global</span>
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="text-lg md:text-xl text-gray-500 dark:text-white/60 max-w-2xl mx-auto font-medium"
                        >
                            The most played songs on Spotify right now. Updated daily with real-time popularity scores.
                        </motion.p>
                    </div>
                </div>

                <div className="container-custom pb-20">
                    {/* Stats Overview */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
                        {[
                            { label: 'Total Streams', value: '2.4B+', icon: TrendingUp, color: 'text-[#1DB954]' },
                            { label: 'Countries Tracking', value: '72', icon: Globe, color: 'text-blue-500' },
                            { label: 'Daily Updates', value: 'Live', icon: BarChart2, color: 'text-purple-500' },
                        ].map((stat, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 + i * 0.1 }}
                                className="glossy-card p-6 flex items-center gap-4"
                            >
                                <div className={`w-12 h-12 rounded-full bg-white/5 flex items-center justify-center ${stat.color}`}>
                                    <stat.icon className="w-6 h-6" />
                                </div>
                                <div>
                                    <div className="text-2xl font-black text-gray-900 dark:text-white">{stat.value}</div>
                                    <div className="text-sm font-bold text-gray-500 dark:text-white/40 uppercase tracking-widest">{stat.label}</div>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {loading ? (
                        <div className="space-y-4">
                            {[...Array(10)].map((_, i) => (
                                <div key={i} className="h-20 bg-white/40 dark:bg-white/5 rounded-2xl animate-pulse backdrop-blur-md" />
                            ))}
                        </div>
                    ) : error ? (
                        <div className="text-center py-20 glossy-card border-red-500/20 max-w-2xl mx-auto">
                            <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Unavailable</h3>
                            <p className="text-gray-500 dark:text-white/60">Could not fetch Spotify charts at this time.</p>
                        </div>
                    ) : tracks.length === 0 ? (
                        <div className="text-center py-24 glossy-card border-dashed">
                            <p className="text-xl font-bold text-gray-400">No tracks found.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {/* Table Header */}
                            <div className="hidden md:grid grid-cols-[auto_1fr_auto_auto] gap-8 px-6 py-2 text-xs font-black uppercase tracking-widest text-gray-400">
                                <div className="w-8 text-center">#</div>
                                <div>Track</div>
                                <div className="text-right">Popularity</div>
                                <div className="w-12 text-center">Play</div>
                            </div>

                            {tracks.map((track, idx) => (
                                <Fragment key={track.id}>
                                    {/* Insert Ad after 5th item (index 4) */}
                                    {idx === 5 && (
                                        <div className="py-6">
                                            <AdUnit slot="article" className="max-w-4xl mx-auto" />
                                        </div>
                                    )}
                                    <motion.div
                                        key={track.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.03 }}
                                        className="group glossy-card p-3 md:p-4 grid grid-cols-[auto_1fr_auto] md:grid-cols-[auto_1fr_auto_auto] gap-4 md:gap-8 items-center hover:bg-white/60 dark:hover:bg-white/10 transition-colors duration-300"
                                    >
                                        {/* Rank */}
                                        <div className={`text-xl font-black w-8 text-center ${idx < 3 ? 'text-[#1DB954]' : 'text-gray-400'
                                            }`}>
                                            {idx + 1}
                                        </div>

                                        {/* Track Info */}
                                        <div className="flex items-center gap-4 min-w-0">
                                            <div className="relative w-12 h-12 md:w-14 md:h-14 rounded-xl overflow-hidden flex-shrink-0 shadow-md">
                                                <Image
                                                    src={track.image}
                                                    alt={track.name}
                                                    fill
                                                    className="object-cover"
                                                    sizes="56px"
                                                />
                                            </div>
                                            <div className="min-w-0">
                                                <h3 className="font-bold text-gray-900 dark:text-white text-base md:text-lg truncate group-hover:text-[#1DB954] transition-colors">{track.name}</h3>
                                                <p className="text-gray-500 dark:text-white/50 text-sm font-medium truncate">{track.artist}</p>
                                            </div>
                                        </div>

                                        {/* Popularity Bar */}
                                        <div className="hidden md:flex flex-col items-end gap-1 w-32">
                                            <div className="text-xs font-bold text-gray-500">{track.popularity}%</div>
                                            <div className="w-full h-1.5 bg-gray-200 dark:bg-white/10 rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${track.popularity}%` }}
                                                    transition={{ duration: 1, delay: 0.5 + idx * 0.05 }}
                                                    className="h-full bg-[#1DB954] rounded-full"
                                                />
                                            </div>
                                        </div>

                                        {/* Play Button */}
                                        <a
                                            href={track.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="w-10 h-10 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center text-gray-900 dark:text-white hover:bg-[#1DB954] hover:text-white transition-all shadow-sm"
                                        >
                                            <Play className="w-4 h-4 fill-current ml-0.5" />
                                        </a>
                                    </motion.div>
                                </Fragment>
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
