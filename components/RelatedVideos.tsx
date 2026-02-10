'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Eye, TrendingUp } from 'lucide-react';
import { getTrendingVideosAction } from '@/app/actions/video-actions';

export default function RelatedVideos({ currentVideoId, regionCode = 'US', categoryId = '0' }: { currentVideoId: string, regionCode?: string, categoryId?: string }) {
    const [videos, setVideos] = useState<any[]>([]);
    const [isMobile, setIsMobile] = useState(false);

    // Detect mobile screen size
    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    useEffect(() => {
        const fetchRelated = async () => {
            try {
                // Fetch trending videos from the same category
                const { videos: trending, error } = await getTrendingVideosAction(regionCode, categoryId);

                if (trending) {
                    // Filter out current video
                    const filtered = trending.filter((v: any) => {
                        const vId = typeof v.id === 'string' ? v.id : v.id?.videoId;
                        return vId !== currentVideoId;
                    });

                    // Take 10 for desktop, 6 for mobile
                    const count = isMobile ? 6 : 10;
                    setVideos(filtered.slice(0, count));
                }
            } catch (error) {
                console.error('Failed to fetch related videos', error);
            }
        };
        fetchRelated();
    }, [currentVideoId, regionCode, categoryId, isMobile]);

    if (videos.length === 0) return null;

    // Helper to create SEO-friendly slug (duplicated for now, could be util)
    const createSlug = (title: string, id: string) => {
        const cleanTitle = (title || 'video')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
        return `${cleanTitle}-${id}`;
    };

    return (
        <div className="glossy-card bg-white/80 backdrop-blur-xl border border-white/60 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                Trending in {regionCode}
            </h3>
            <div className="space-y-4">
                {videos.map((video) => {
                    const videoId = typeof video.id === 'string' ? video.id : video.id?.videoId;
                    const slug = createSlug(video.snippet?.title, videoId);

                    return (
                        <Link
                            key={videoId}
                            href={`/video/${slug}`}
                            className="flex gap-3 group hover:bg-black/5 p-2 rounded-lg transition-colors"
                        >
                            <div className="relative w-24 aspect-video rounded-md overflow-hidden bg-gray-200 flex-shrink-0">
                                <Image
                                    src={video.snippet?.thumbnails?.medium?.url || '/placeholder.svg'}
                                    alt={video.snippet?.title}
                                    fill
                                    className="object-cover"
                                />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="text-sm font-semibold text-gray-900 line-clamp-2 leading-tight group-hover:text-blue-600 transition-colors">
                                    {video.snippet?.title}
                                </h4>
                                <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                                    <Eye className="w-3 h-3" />
                                    <span>{parseInt(video.statistics?.viewCount).toLocaleString()} views</span>
                                </div>
                            </div>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}
