'use client';

import { useState, useEffect, Fragment } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Music2, Play, Disc } from 'lucide-react';
import { getAppleMusicChartsAction } from '@/app/actions/apple-music-actions';
import AdUnit from '@/components/AdUnit';

// Interface matching the scraper output
interface AppleMusicTrack {
    rank: number;
    id: string;
    title: string;
    artist: string;
    album: string;
    image: string;
    url: string;
    duration?: string;
}

export default function AppleMusicClientContent() {
    const [tracks, setTracks] = useState<AppleMusicTrack[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [region, setRegion] = useState('US');

    // Sync with Header's country selector
    useEffect(() => {
        const saved = localStorage.getItem('selectedCountry');
        if (saved) setRegion(saved);

        const handleCountryChange = (e: any) => {
            setRegion(e.detail);
        };

        window.addEventListener('countryChanged', handleCountryChange);
        return () => window.removeEventListener('countryChanged', handleCountryChange);
    }, []);

    // Fetch Data
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError(null);
            try {
                const fetchedTracks = await getAppleMusicChartsAction(region);
                if (fetchedTracks && fetchedTracks.length > 0) {
                    setTracks(fetchedTracks);
                } else {
                    setTracks([]);
                }
            } catch (err) {
                console.error(err);
                setError('Failed to load chart data');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [region]);

    return (
        <div className="relative min-h-screen">
            <main className="relative z-10">
                {/* Hero section redesigned */}
                <div className="relative py-20 mb-8 overflow-hidden">
                    <div className="container-custom relative z-10 text-center">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-pink-500/10 border border-pink-500/20 text-pink-600 dark:text-pink-400 font-black text-[11px] uppercase tracking-widest mb-6 backdrop-blur-md"
                        >
                            <Music2 className="w-4 h-4" />
                            <span>Apple Music Top 100</span>
                        </motion.div>

                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-5xl md:text-7xl font-black tracking-tight mb-6 dark:text-white"
                        >
                            Top 100 <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-rose-400">{region}</span>
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="text-lg md:text-xl text-gray-500 dark:text-white/60 max-w-2xl mx-auto font-medium"
                        >
                            The most played songs on Apple Music in <span className="text-pink-600 font-black">{region}</span>. Updated daily.
                        </motion.p>
                    </div>
                </div>

                <div className="container-custom mb-12">
                    <AdUnit slot="header" />
                </div>

                <div className="container-custom pb-20">
                    {loading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                            {[...Array(12)].map((_, i) => (
                                <div key={i} className="aspect-[4/5] bg-white/40 dark:bg-white/5 rounded-3xl animate-pulse backdrop-blur-md" />
                            ))}
                        </div>
                    ) : error ? (
                        <div className="text-center py-20 glossy-card border-red-500/20 max-w-2xl mx-auto">
                            <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Unavailable for this region</h3>
                            <p className="text-gray-500 dark:text-white/60">Could not fetch Apple Music charts for {region}. Try switching to Global or US.</p>
                        </div>
                    ) : tracks.length === 0 ? (
                        <div className="text-center py-24 glossy-card border-dashed">
                            <p className="text-xl font-bold text-gray-400">No charts found for {region}.</p>
                            <p className="text-sm text-gray-500 mt-2">Try selecting US, Global, VN, KR, or JP.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                            {tracks.map((track, idx) => (
                                <Fragment key={track.id}>
                                    {/* Insert Ad after 8th item (index 7) */}
                                    {idx === 8 && (
                                        <div className="col-span-full py-8">
                                            <AdUnit slot="article" className="max-w-4xl mx-auto" />
                                        </div>
                                    )}
                                    <motion.div
                                        key={track.id}
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: idx * 0.05 }}
                                        className="group glossy-card p-4 hover:shadow-2xl hover:shadow-pink-500/10 transition-all duration-500"
                                    >
                                        {/* Link Container for Album Art */}
                                        <a
                                            href={track.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="relative aspect-square rounded-2xl overflow-hidden block shadow-inner bg-gray-100 mb-4"
                                        >
                                            <Image
                                                src={track.image}
                                                alt={track.title}
                                                fill
                                                className="object-cover transition-transform duration-700 group-hover:scale-110"
                                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                            />

                                            {/* Rank Badge - Holographic Glass Design (v6) Match */}
                                            <div className="absolute top-3 left-3 z-[100]">
                                                <motion.div
                                                    initial={{ scale: 0, rotate: -15 }}
                                                    animate={{
                                                        scale: 1,
                                                        rotate: 0,
                                                        y: [0, -4, 0]
                                                    }}
                                                    transition={{
                                                        scale: { type: "spring", stiffness: 260, damping: 20 },
                                                        y: { repeat: Infinity, duration: 3, ease: "easeInOut" }
                                                    }}
                                                    className="relative flex flex-col items-center justify-center p-0.5"
                                                >
                                                    {/* Holographic Glow Layer */}
                                                    <div className={`absolute inset-0 blur-xl opacity-40 rounded-full animate-pulse
                                                        ${track.rank === 1 ? 'bg-amber-400' :
                                                            track.rank === 2 ? 'bg-cyan-400' :
                                                                track.rank === 3 ? 'bg-fuchsia-500' :
                                                                    'bg-slate-400'}
                                                    `} />

                                                    {/* Glass Panel */}
                                                    <div className={`relative px-4 py-3 min-w-[3rem] h-[3.5rem] flex items-center justify-center rounded-[1.2rem] backdrop-blur-[24px] border-2 shadow-2xl transition-all duration-500 group-hover:scale-110
                                                        ${track.rank === 1 ? 'bg-amber-400/20 border-amber-400/60 shadow-amber-400/30' :
                                                            track.rank === 2 ? 'bg-cyan-400/20 border-cyan-400/60 shadow-cyan-400/30' :
                                                                track.rank === 3 ? 'bg-fuchsia-500/20 border-fuchsia-500/60 shadow-fuchsia-500/30' :
                                                                    'bg-white/10 border-white/40 shadow-white/10'}
                                                    `}>
                                                        <div className="flex flex-col items-center leading-none">
                                                            {track.rank === 1 && (
                                                                <motion.span
                                                                    animate={{ rotate: [0, 10, -10, 0] }}
                                                                    transition={{ repeat: Infinity, duration: 4 }}
                                                                    className="text-[1.2rem] mb-0.5 filter drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]"
                                                                >
                                                                    👑
                                                                </motion.span>
                                                            )}
                                                            <span className={`font-[1000] tracking-tighter antialiased
                                                                ${track.rank === 1 ? 'text-[44px] text-amber-50 drop-shadow-[0_0_12px_rgba(251,191,36,0.9)]' :
                                                                    track.rank === 2 ? 'text-[36px] text-cyan-50 drop-shadow-[0_0_10px_rgba(34,211,238,0.9)]' :
                                                                        track.rank === 3 ? 'text-[32px] text-fuchsia-50 drop-shadow-[0_0_10px_rgba(232,121,249,0.9)]' :
                                                                            'text-[24px] text-white/90'}
                                                            `}>
                                                                {track.rank}
                                                            </span>
                                                        </div>

                                                        {/* Bottom Glow Bar for Top 1 */}
                                                        {track.rank === 1 && (
                                                            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4/5 h-[6px] bg-amber-400 rounded-full blur-[3px] opacity-70" />
                                                        )}
                                                    </div>
                                                </motion.div>
                                            </div>

                                            {/* Smooth Gradient Overlay on Hover */}
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500" />

                                            {/* Play Overlay */}
                                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 scale-90 group-hover:scale-100">
                                                <div className="w-14 h-14 rounded-full bg-white/30 backdrop-blur-xl flex items-center justify-center border border-white/40 shadow-xl text-white">
                                                    <Play className="w-6 h-6 fill-white ml-1" />
                                                </div>
                                            </div>
                                        </a>

                                        {/* Info */}
                                        <div className="space-y-1">
                                            <h3 className="font-bold text-gray-900 dark:text-white text-lg leading-tight truncate group-hover:text-pink-600 dark:group-hover:text-pink-400 transition-colors">
                                                <a href={track.url} target="_blank" rel="noopener noreferrer">{track.title}</a>
                                            </h3>
                                            <p className="text-gray-500 dark:text-white/50 text-sm font-medium truncate">{track.artist}</p>

                                            {track.album && (
                                                <div className="flex items-center gap-1.5 text-[10px] text-gray-400 uppercase tracking-widest font-black pt-2">
                                                    <Disc className="w-3 h-3 text-pink-500" />
                                                    <span className="truncate">{track.album}</span>
                                                </div>
                                            )}
                                        </div>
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
