'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Play } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { generateVideoSchema } from '@/lib/metadata';
import StructuredData from './StructuredData';
import { motion } from 'framer-motion';

interface VideoProps {
    id?: string | { videoId: string };
    channelAvatar?: string | null;
    snippet?: {
        title?: string;
        channelTitle?: string;
        thumbnails?: {
            high?: { url?: string };
            medium?: { url?: string };
            default?: { url?: string };
        };
        publishedAt?: string;
    };
    statistics?: {
        viewCount?: string;
    };
}

export default function VideoCard({ video, rank, region, priority }: { video: VideoProps, rank?: number, region?: string, priority?: boolean }) {
    const videoId = typeof video.id === 'string' ? video.id : video.id?.videoId || 'video-id';
    const title = video.snippet?.title || 'Unknown Title';
    const metaThumbnail = video.snippet?.thumbnails?.high?.url || video.snippet?.thumbnails?.medium?.url || '';
    const publishedAt = video.snippet?.publishedAt || new Date().toISOString();
    const viewsNum = parseInt(video.statistics?.viewCount || '0');

    const videoSchema = generateVideoSchema({
        title,
        description: video.snippet?.channelTitle || '',
        videoId,
        thumbnailUrl: metaThumbnail,
        uploadDate: publishedAt,
        views: viewsNum,
    });

    const formatViews = (views?: string) => {
        if (!views) return '0 views';
        const num = parseInt(views);
        if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M views`;
        if (num >= 1000) return `${(num / 1000).toFixed(1)}K views`;
        return `${num} views`;
    };

    const timeAgo = video.snippet?.publishedAt
        ? formatDistanceToNow(new Date(video.snippet.publishedAt), { addSuffix: true }).replace('about ', '')
        : 'recently';

    const displayThumbnail = video.snippet?.thumbnails?.high?.url || video.snippet?.thumbnails?.medium?.url || video.snippet?.thumbnails?.default?.url || '/video-placeholder.svg';
    const channelAvatar = video.channelAvatar;

    const createSlug = (title: string, id: string) => {
        const cleanTitle = (title || 'video')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
        return `${cleanTitle}-${id}`;
    };

    const videoSlug = createSlug(video.snippet?.title || 'video', videoId);

    const buildVideoUrl = () => {
        const params = new URLSearchParams();
        if (rank) params.append('rank', rank.toString());
        if (region) params.append('region', region);
        const queryString = params.toString();
        return `/video/${videoSlug}${queryString ? `?${queryString}` : ''}`;
    };

    const videoUrl = buildVideoUrl();

    return (
        <div className="group flex flex-col gap-3 glossy-card rounded-[2rem] p-3 relative overflow-visible transition-all duration-500 hover:shadow-[0_20px_50px_rgba(0,0,0,0.15)] bg-white/50 border border-white/40">
            <StructuredData data={videoSchema} />

            {/* Link Container for Thumbnail */}
            <Link
                href={videoUrl}
                className="relative aspect-video rounded-[1.5rem] overflow-hidden block shadow-inner bg-gray-100 z-10 border border-white/20"
            >
                <Image
                    src={displayThumbnail}
                    alt={video.snippet?.title || 'Video Thumbnail'}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    priority={priority}
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 25vw"
                />

                {/* Rank Badge - Holographic Glass Design (v6) */}
                {rank && (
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
                                ${rank === 1 ? 'bg-amber-400' :
                                    rank === 2 ? 'bg-cyan-400' :
                                        rank === 3 ? 'bg-fuchsia-500' :
                                            'bg-slate-400'}
                            `} />

                            {/* Glass Panel */}
                            <div className={`relative px-4 py-3 min-w-[3rem] h-[3.5rem] flex items-center justify-center rounded-[1.2rem] backdrop-blur-[24px] border-2 shadow-2xl transition-all duration-500 group-hover:scale-110
                                ${rank === 1 ? 'bg-amber-400/20 border-amber-400/60 shadow-amber-400/30' :
                                    rank === 2 ? 'bg-cyan-400/20 border-cyan-400/60 shadow-cyan-400/30' :
                                        rank === 3 ? 'bg-fuchsia-500/20 border-fuchsia-500/60 shadow-fuchsia-500/30' :
                                            'bg-white/10 border-white/40 shadow-white/10'}
                            `}>
                                <div className="flex flex-col items-center leading-none">
                                    {rank === 1 && (
                                        <motion.span
                                            animate={{ rotate: [0, 10, -10, 0] }}
                                            transition={{ repeat: Infinity, duration: 4 }}
                                            className="text-[1.2rem] mb-0.5 filter drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]"
                                        >
                                            👑
                                        </motion.span>
                                    )}
                                    <span className={`font-[1000] tracking-tighter antialiased
                                        ${rank === 1 ? 'text-[44px] text-amber-50 drop-shadow-[0_0_12px_rgba(251,191,36,0.9)]' :
                                            rank === 2 ? 'text-[36px] text-cyan-50 drop-shadow-[0_0_10px_rgba(34,211,238,0.9)]' :
                                                rank === 3 ? 'text-[32px] text-fuchsia-50 drop-shadow-[0_0_10px_rgba(232,121,249,0.9)]' :
                                                    'text-[24px] text-white/90'}
                                    `}>
                                        {rank}
                                    </span>
                                </div>

                                {/* Bottom Glow Bar for Top 1 */}
                                {rank === 1 && (
                                    <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4/5 h-[6px] bg-amber-400 rounded-full blur-[3px] opacity-70" />
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}

                {/* Hover Play State */}
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 backdrop-blur-[2px]" />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 scale-90 group-hover:scale-110">
                    <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-3xl flex items-center justify-center border border-white/40 shadow-2xl">
                        <Play className="w-8 h-8 text-white fill-white ml-1 shadow-[0_0_15px_rgba(255,255,255,0.5)]" />
                    </div>
                </div>
            </Link>

            {/* Content Section */}
            <div className="flex gap-4 items-start px-2 py-1">
                {/* Avatar with Glow */}
                <div className="flex-shrink-0 relative group/avatar">
                    <div className="absolute -inset-1 bg-gradient-to-tr from-red-500 to-purple-600 rounded-full blur-[4px] opacity-0 group-hover/avatar:opacity-40 transition-opacity duration-300" />
                    {channelAvatar ? (
                        <div className="w-11 h-11 rounded-full overflow-hidden shadow-md border-2 border-white relative z-10 transition-transform duration-300 group-hover/avatar:scale-105">
                            <Image
                                src={channelAvatar}
                                alt={video.snippet?.channelTitle || 'Channel'}
                                width={44}
                                height={44}
                                className="object-cover"
                            />
                        </div>
                    ) : (
                        <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-gray-100 to-gray-200 flex items-center justify-center text-sm font-bold text-gray-500 shadow-inner border-2 border-white relative z-10">
                            {video.snippet?.channelTitle?.charAt(0) || 'T'}
                        </div>
                    )}
                </div>

                <div className="flex-1 min-w-0">
                    <Link href={videoUrl} className="block group/title">
                        <h3 className="text-gray-900 font-bold leading-[1.3] mb-2 text-[1.05rem] transition-colors duration-300 group-hover/title:text-red-600 line-clamp-2" title={title}>
                            {title}
                        </h3>
                    </Link>

                    <div className="flex flex-col gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity duration-300">
                        <span className="text-[0.9rem] font-semibold text-gray-600 hover:text-black transition-colors truncate">
                            {video.snippet?.channelTitle}
                        </span>
                        <div className="flex items-center gap-3 text-xs font-bold text-gray-500">
                            <span className="flex items-center gap-1.5 bg-black/5 px-2.5 py-1 rounded-full border border-black/5">
                                {formatViews(video.statistics?.viewCount)}
                            </span>
                            <span className="flex items-center gap-1 opacity-70">
                                <span>•</span>
                                <span>{timeAgo}</span>
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
