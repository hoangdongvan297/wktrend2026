'use client';

import { Fragment, useEffect, useState } from 'react';
import VideoCard from '@/components/VideoCard';
import AdUnit from '@/components/AdUnit';
import { getVelocityVideosAction } from '@/app/actions/video-actions';
import { Loader2, Zap } from 'lucide-react';

type VelocityVideo = {
    id?: string | { videoId: string };
    velocityScore?: number;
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
};

const getVelocityColor = (score: number) => {
    if (score >= 100) return 'text-red-500';
    if (score >= 50) return 'text-orange-500';
    return 'text-green-500';
};

export default function VelocityClientContent({ countryCode }: { countryCode: string }) {
    const [videos, setVideos] = useState<VelocityVideo[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        async function fetchVideos() {
            setLoading(true);
            try {
                const { videos, error } = await getVelocityVideosAction(countryCode);
                if (error) setError(error);
                else setVideos(videos || []);
            } catch {
                setError('Failed to load velocity data');
            } finally {
                setLoading(false);
            }
        }

        fetchVideos();
    }, [countryCode]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="w-10 h-10 text-purple-500 animate-spin mb-4" />
                <p className="text-gray-500 font-medium">Analyzing viral velocity...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center py-20 bg-white/5 rounded-3xl border border-white/10">
                <p className="text-xl text-white/50">{error}</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-y-10 gap-x-6">
            {videos?.map((video, index) => {
                const videoKey = typeof video.id === 'string' ? video.id : video.id?.videoId || `${countryCode}-${index}`;
                const velocityScore = video.velocityScore || 0;

                return (
                    <Fragment key={videoKey}>
                        {index === 4 && (
                            <div className="col-span-full py-6">
                                <AdUnit slot="article" className="max-w-4xl mx-auto" />
                            </div>
                        )}
                        <div className="relative group">
                            <div className="absolute top-2 right-2 z-20 flex flex-col items-end gap-1">
                                <div className={`px-2 py-1 rounded-lg bg-black/80 backdrop-blur-md border border-white/10 shadow-xl ${getVelocityColor(velocityScore)} font-bold text-xs flex items-center gap-1`}>
                                    <Zap className="w-3 h-3 fill-current" />
                                    <span>{Math.round(velocityScore)}/h</span>
                                </div>
                            </div>

                            <VideoCard
                                video={video}
                                rank={index + 1}
                                region={countryCode}
                            />
                        </div>
                    </Fragment>
                );
            })}
        </div>
    );
}
