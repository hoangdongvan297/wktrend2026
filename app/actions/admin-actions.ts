'use server';

import dbConnect from '@/lib/db/mongodb';
import ActivityLog from '@/models/ActivityLog';
import Article from '@/models/Article';
import Video from '@/models/Video';

// Helper to log activities (can be used by other parts of the app)
export async function logActivity(action: string, description: string, level: 'info' | 'warning' | 'error' | 'success' = 'info', metadata?: any) {
    try {
        await dbConnect();
        await ActivityLog.create({
            action,
            description,
            level,
            metadata
        });
    } catch (error) {
        console.error('Failed to log activity:', error);
    }
}

export async function getDashboardStatsAction() {
    try {
        await dbConnect();

        const totalArticles = await Article.countDocuments();

        // Parallel execution for better performance
        const [videoCount, videoViewsResult, articleViewsResult, distinctRegions] = await Promise.all([
            Video.countDocuments(),
            Video.aggregate([{ $group: { _id: null, totalViews: { $sum: "$viewCount" } } }]),
            Article.aggregate([{ $group: { _id: null, totalViews: { $sum: "$viewCount" } } }]),
            Video.distinct('regionCode')
        ]);

        const totalVideoViews = videoViewsResult.length > 0 ? videoViewsResult[0].totalViews : 0;
        const totalArticleViews = articleViewsResult.length > 0 ? articleViewsResult[0].totalViews : 0;
        const activeRegions = distinctRegions.length;

        return {
            totalArticles,
            totalVideos: videoCount,
            totalViews: totalVideoViews + totalArticleViews,
            activeRegions
        };
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        return { totalArticles: 0, totalVideos: 0, totalViews: 0, activeRegions: 0 };
    }
}

export async function getRecentActivityLogsAction(limit: number = 20) {
    try {
        await dbConnect();
        const logs = await ActivityLog.find()
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean();

        return logs.map(log => ({
            id: log._id.toString(),
            action: log.action,
            description: log.description,
            time: log.createdAt ? log.createdAt.toISOString() : new Date().toISOString(),
            level: log.level
        }));
    } catch (error) {
        console.error('Error fetching activity logs:', error);
        return [];
    }
}
