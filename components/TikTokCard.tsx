'use client';

import { Play, Share2, MessageCircle, Heart } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { TikTokVideo } from '@/lib/tiktok-service';

interface TikTokCardProps {
    video: TikTokVideo;
}

function formatNumber(num: number): string {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
}

export default function TikTokCard({ video }: TikTokCardProps) {
    const [isPlaying, setIsPlaying] = useState(false);

    // TikTok video URLs often have strict Referer policies and might not play directly.
    // We'll try to use the playAddr. If it fails (due to 403), we might need a proxy or just link to external.
    // For this implementation, we will try to show the video but fallback gracefully.
    // Often rapidapi responses provide a playAddr that works for a short time.

    return (
        <div className="group relative aspect-[9/16] overflow-hidden rounded-xl bg-gray-900 border border-white/10 hover:border-pink-500/50 transition-all duration-300">
            {/* Video/Image Layer */}
            <div className="absolute inset-0">
                {!isPlaying ? (
                    <>
                        <Image
                            src={video.video.cover}
                            alt={video.desc}
                            fill
                            className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors" />
                        <div className="absolute inset-0 flex items-center justify-center">
                            <button
                                onClick={() => window.open(`https://www.tiktok.com/@${video.author.uniqueId}/video/${video.id}`, '_blank')}
                                className="rounded-full bg-white/20 p-4 backdrop-blur-sm transition-all hover:scale-110 hover:bg-white/30"
                            >
                                <Play className="h-8 w-8 fill-white text-white" />
                            </button>
                        </div>
                    </>
                ) : (
                    <video
                        src={video.video.playAddr}
                        className="h-full w-full object-cover"
                        controls
                        autoPlay
                        loop
                        playsInline
                    />
                )}
            </div>

            {/* Info Overlay */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/80 to-transparent p-4">
                {/* Author */}
                <div className="mb-2 flex items-center space-x-2">
                    <div className="relative h-8 w-8 overflow-hidden rounded-full border border-white/20">
                        <Image
                            src={video.author.avatarThumb}
                            alt={video.author.nickname}
                            fill
                            className="object-cover"
                        />
                    </div>
                    <span className="font-semibold text-white text-sm line-clamp-1">@{video.author.uniqueId}</span>
                </div>

                {/* Description */}
                <p className="mb-3 line-clamp-2 text-sm text-gray-200">
                    {video.desc}
                </p>

                {/* Stats */}
                <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs text-gray-300">
                    <div className="flex items-center space-x-1">
                        <Heart className="h-4 w-4" />
                        <span>{formatNumber(video.stats.diggCount)}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                        <MessageCircle className="h-4 w-4" />
                        <span>{formatNumber(video.stats.commentCount)}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                        <Share2 className="h-4 w-4" />
                        <span>{formatNumber(video.stats.shareCount)}</span>
                    </div>
                </div>
            </div>

            {/* Live indicator (optional fake) */}
            <div className="absolute top-3 right-3">
                <div className="flex items-center space-x-1 rounded-full bg-black/50 px-2 py-1 backdrop-blur-md text-[10px] border border-white/10">
                    <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-white/90">Trending</span>
                </div>
            </div>
        </div>
    );
}
