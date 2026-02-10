'use server';

import connectToDatabase from '@/lib/db/mongodb';
import Article from '@/models/Article';

export async function getRecentArticles(limit = 5) {
    try {
        await connectToDatabase();
        const articles = await Article.find({ status: 'published' })
            .sort({ publishedAt: -1 })
            .limit(limit)
            .select('title slug featuredImage viewCount publishedAt')
            .lean();

        return JSON.parse(JSON.stringify(articles));
    } catch (error) {
        console.error('Error fetching recent articles:', error);
        return [];
    }
}
