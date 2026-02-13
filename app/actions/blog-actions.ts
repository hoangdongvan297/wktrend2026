'use server';

import dbConnect from '@/lib/db/mongodb';
import Article, { IArticle } from '@/models/Article';
import { unstable_cache } from 'next/cache';

// Helper to serialize Mongoose document
function serializeArticle(doc: any) {
    return {
        id: doc._id.toString(),
        title: doc.title,
        slug: doc.slug,
        excerpt: doc.excerpt,
        featuredImage: doc.featuredImage,
        category: doc.category,
        publishedAt: doc.publishedAt ? doc.publishedAt.toISOString() : new Date().toISOString(),
        readTime: '5 min read',
        views: doc.viewCount || 0,
        viewCount: doc.viewCount || 0, // Add viewCount field
        content: doc.content,
        author: doc.author,
        metaTitle: doc.metaTitle,
        metaDescription: doc.metaDescription,
        relatedVideos: doc.relatedVideos,
        tags: doc.tags,
        status: doc.status || 'draft', // Add status field
        generatedBy: doc.generatedBy || 'manual', // Add generatedBy field
        scheduledFor: doc.scheduledFor, // Add scheduledFor field
    };
}

// Internal function to fetch articles
async function fetchArticles(limit: number, category?: string) {
    try {
        await dbConnect();
        const query: any = { status: 'published' };
        if (category && category !== 'All') {
            query.category = category;
        }
        const articles = await Article.find(query)
            .sort({ publishedAt: -1 })
            .limit(limit)
            .lean();
        return articles.map(serializeArticle);
    } catch (error) {
        console.error('Error fetching articles:', error);
        return [];
    }
}

export async function getArticlesAction(limit: number = 10, category?: string) {
    return unstable_cache(
        async () => fetchArticles(limit, category),
        ['blog-articles-v2', limit.toString(), category || 'All'],
        { revalidate: 3600, tags: ['articles'] }
    )();
}

export const getAdminArticlesAction = async (limit: number = 100, status: string = 'all') => {
    try {
        await dbConnect();
        const query: any = {};
        if (status !== 'all') {
            query.status = status;
        }
        const articles = await Article.find(query)
            .sort({ publishedAt: -1 })
            .limit(limit)
            .lean();
        return articles.map(serializeArticle);
    } catch (error) {
        console.error('Error fetching admin articles:', error);
        return [];
    }
};

export async function getArticleBySlugAction(slug: string) {
    try {
        await dbConnect();
        const article = await Article.findOne({ slug, status: 'published' }).lean();
        if (!article) return null;
        await Article.updateOne({ _id: article._id }, { $inc: { viewCount: 1 } });
        return serializeArticle(article);
    } catch (error) {
        console.error('Error fetching article by slug:', error);
        return null;
    }
}

export async function getRelatedArticlesAction(category: string, currentSlug: string, limit: number = 3) {
    try {
        await dbConnect();
        const articles = await Article.find({
            category,
            slug: { $ne: currentSlug },
            status: 'published'
        })
            .sort({ publishedAt: -1 })
            .limit(limit)
            .lean();
        return articles.map(serializeArticle);
    } catch (error) {
        console.error('Error fetching related articles:', error);
        return [];
    }
}
