'use client';

import dynamic from 'next/dynamic';

export const VelocityChart = dynamic(() => import('@/components/VelocityChart'), {
    loading: () => <div className="h-64 bg-gray-100 dark:bg-gray-800 animate-pulse rounded-xl" />,
    ssr: false
});

export const RegionalComparison = dynamic(() => import('@/components/RegionalComparison'), {
    loading: () => <div className="h-64 bg-gray-100 dark:bg-gray-800 animate-pulse rounded-xl" />,
    ssr: false
});

export const CommentSection = dynamic(() => import('@/components/CommentSection'), {
    loading: () => <div className="h-32 bg-gray-100 dark:bg-gray-800 animate-pulse rounded-xl" />
});
