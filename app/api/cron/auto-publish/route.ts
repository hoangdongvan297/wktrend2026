import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import Article from '@/models/Article';
import { revalidatePath } from 'next/cache';

/**
 * Auto-Publish Scheduled Articles Cron Job
 * 
 * Schedule: Every hour
 * Purpose: Automatically publish articles that are scheduled for the current time
 * 
 * Usage:
 * - Vercel Cron: Add to vercel.json
 * - Manual: GET /api/cron/auto-publish?secret=CRON_SECRET
 */

export async function GET(request: NextRequest) {
    try {
        // Verify cron secret
        const authHeader = request.headers.get('authorization');
        const secret = request.nextUrl.searchParams.get('secret');

        if (authHeader !== `Bearer ${process.env.CRON_SECRET}` && secret !== process.env.CRON_SECRET) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        console.log('📅 Checking for scheduled articles to publish...');

        await dbConnect();

        // Find articles scheduled for now or earlier
        const now = new Date();
        const scheduledArticles = await Article.find({
            status: 'scheduled',
            scheduledFor: { $lte: now }
        });

        if (scheduledArticles.length === 0) {
            console.log('✅ No articles to publish');
            return NextResponse.json({
                success: true,
                message: 'No articles to publish',
                count: 0,
                timestamp: now.toISOString()
            });
        }

        console.log(`📰 Publishing ${scheduledArticles.length} scheduled articles...`);

        const results = [];

        for (const article of scheduledArticles) {
            try {
                article.status = 'published';
                article.publishedAt = now;
                await article.save();

                // Revalidate cache
                revalidatePath('/blog');
                revalidatePath(`/blog/${article.slug}`);

                console.log(`✅ Published: ${article.title}`);
                results.push({
                    id: article._id.toString(),
                    title: article.title,
                    slug: article.slug,
                    success: true
                });
            } catch (error: any) {
                console.error(`❌ Failed to publish ${article.title}:`, error);
                results.push({
                    id: article._id.toString(),
                    title: article.title,
                    success: false,
                    error: error.message
                });
            }
        }

        const successCount = results.filter(r => r.success).length;
        const failCount = results.filter(r => !r.success).length;

        console.log(`🎉 Auto-publish complete: ${successCount} success, ${failCount} failed`);

        return NextResponse.json({
            success: true,
            message: `Published ${successCount} articles`,
            results,
            timestamp: now.toISOString()
        });

    } catch (error: any) {
        console.error('❌ Auto-publish cron failed:', error);
        return NextResponse.json(
            { error: error.message },
            { status: 500 }
        );
    }
}
