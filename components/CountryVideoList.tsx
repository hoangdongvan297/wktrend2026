'use client';

import { Fragment, useState } from 'react';
import VideoCard from '@/components/VideoCard';
import CategoryBar from '@/components/CategoryBar';
import AdUnit from '@/components/AdUnit';
import { getTrendingVideosAction } from '@/app/actions/video-actions';
import { Loader2, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

interface CountryVideoListProps {
    initialVideos: CountryVideo[];
    countryCode: string;
    initialCategory?: string;
}

type CountryVideo = {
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
};

export default function CountryVideoList({ initialVideos, countryCode, initialCategory = '0' }: CountryVideoListProps) {
    const [videos, setVideos] = useState<CountryVideo[]>(initialVideos);
    const [category, setCategory] = useState(initialCategory);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleCategoryChange = async (newCategory: string) => {
        if (newCategory === category) return;

        setCategory(newCategory);
        setLoading(true);
        setError(null);

        try {
            const { videos: fetchedVideos, error: fetchError } = await getTrendingVideosAction(countryCode, newCategory);
            if (fetchError) {
                setError(fetchError);
            } else {
                setVideos(fetchedVideos || []);
            }
        } catch {
            setError('Failed to load videos for this category');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8">
            <div className="sticky top-[60px] z-30 bg-white/40 dark:bg-black/40 backdrop-blur-md py-2 shadow-sm border-b border-black/5 dark:border-white/5">
                <div className="containter-custom px-4 md:px-0">
                    <CategoryBar
                        selectedCategory={category}
                        onSelect={handleCategoryChange}
                    />
                </div>
            </div>

            {/* Content Area */}
            <div className="min-h-[500px]">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <Loader2 className="w-10 h-10 text-red-500 animate-spin mb-4" />
                        <p className="text-gray-500 font-medium">Updating trends...</p>
                    </div>
                ) : error ? (
                    <div className="flex flex-col items-center justify-center py-20 bg-red-50 dark:bg-red-900/10 rounded-3xl border border-red-100 dark:border-red-500/10">
                        <AlertCircle className="w-10 h-10 text-red-500 mb-4" />
                        <p className="text-red-600 dark:text-red-400 font-medium">{error}</p>
                        <button
                            onClick={() => handleCategoryChange(category)}
                            className="mt-4 px-6 py-2 bg-red-500 text-white rounded-full font-bold hover:bg-red-600 transition-colors"
                        >
                            Try Again
                        </button>
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-y-10 gap-x-6 px-4 md:px-0"
                    >
                        {videos?.map((video, index) => {
                            const videoKey = typeof video.id === 'string' ? video.id : video.id?.videoId || `${countryCode}-${category}-${index}`;

                            return (
                            <Fragment key={videoKey}>
                                {/* Insert Ad after 4th item (index 3) */}
                                {index === 4 && (
                                    <div className="col-span-full py-6">
                                        <AdUnit slot="article" className="max-w-4xl mx-auto" />
                                    </div>
                                )}
                                <VideoCard
                                    key={videoKey}
                                    video={video}
                                    rank={index + 1}
                                    region={countryCode}
                                />
                            </Fragment>
                            );
                        })}
                    </motion.div>
                )}

                {!loading && !error && videos.length === 0 && (
                    <div className="text-center py-20">
                        <p className="text-gray-500 text-lg">No trending videos found for this category.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
