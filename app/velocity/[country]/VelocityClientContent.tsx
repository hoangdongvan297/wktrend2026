'use client';


import { useState, useEffect } from 'react';
import VideoCard from '@/components/VideoCard';
import AdUnit from '@/components/AdUnit';
import { getVelocityVideosAction } from '@/app/actions/video-actions';
import { Zap, TrendingUp, Clock, AlertCircle, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

// Helper to format numbers like 1.5M, 500K
const formatCompactNumber = (num: number) => {
    return new Intl.NumberFormat('en-US', {
        notation: "compact",
        maximumFractionDigits: 1
    }).format(num);
};

// Helper to get color based on velocity score
const getVelocityColor = (score: number) => {
    if (score >= 100) return 'text-red-500';
    if (score >= 50) return 'text-orange-500';
    return 'text-green-500';
};

// Helper to get velocity label
const getVelocityLabel = (score: number) => {
    if (score >= 100) return 'Viral 🚀';
    if (score >= 50) return 'Fast ⚡';
    return 'Moderate 📈';
};

export default function VelocityClientContent({ countryCode }: { countryCode: string }) {
    const [videos, setVideos] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        async function fetchVideos() {
            setLoading(true);
            try {
                const { videos, error } = await getVelocityVideosAction(countryCode);
                if (error) setError(error);
                else setVideos(videos || []);
            } catch (err) {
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
            {videos?.map((video: any, index: number) => (
                <>
                    {/* Insert Ad after 4th item (index 3) */}
                    {index === 4 && (
                        <div className="col-span-full py-6">
                            <AdUnit slot="article" className="max-w-4xl mx-auto" />
                        </div>
                    )}
                    <div key={video.id} className="relative group">
                        {/* Velocity Badge Overlay */}
                        <div className="absolute top-2 right-2 z-20 flex flex-col items-end gap-1">
                            <div className={`px-2 py-1 rounded-lg bg-black/80 backdrop-blur-md border border-white/10 shadow-xl ${getVelocityColor(video.velocityScore)} font-bold text-xs flex items-center gap-1`}>
                                <Zap className="w-3 h-3 fill-current" />
                                <span>{Math.round(video.velocityScore)}/h</span>
                            </div>
                        </div>

                        <VideoCard
                            video={video}
                            rank={index + 1}
                            region={countryCode}
                        />
                    </div>
                </>
            ))}
        </div>
    );
}
