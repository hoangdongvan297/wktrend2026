import { NextRequest, NextResponse } from 'next/server';
import { generateArticleAction } from '@/app/actions/ai-content-actions';

/**
 * Daily Article Generation Cron Job
 * 
 * Schedule: Daily at 6 AM
 * Purpose: Automatically generate articles for top regions
 * 
 * Usage:
 * - Vercel Cron: Add to vercel.json
 * - Manual: GET /api/cron/generate-daily-articles?secret=CRON_SECRET
 */

const TOP_REGIONS = ['US', 'GB', 'IN', 'BR', 'JP'];
const AI_PROVIDERS = ['claude', 'gpt4', 'grok'] as const;

export async function GET(request: NextRequest) {
    try {
        // Verify cron secret
        const authHeader = request.headers.get('authorization');
        const secret = request.nextUrl.searchParams.get('secret');

        if (authHeader !== `Bearer ${process.env.CRON_SECRET}` && secret !== process.env.CRON_SECRET) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        console.log('🤖 Starting daily article generation...');

        const results = [];
        let providerIndex = 0;

        // Generate 1 article per region
        for (const region of TOP_REGIONS) {
            const provider = AI_PROVIDERS[providerIndex % AI_PROVIDERS.length];

            console.log(`📝 Generating article for ${region} using ${provider.toUpperCase()}...`);

            try {
                const result = await generateArticleAction({
                    provider,
                    template: 'top10',
                    region,
                    category: undefined, // All categories
                    videoCount: 10
                });

                if (result.error) {
                    console.error(`❌ Failed to generate for ${region}:`, result.error);
                    results.push({
                        region,
                        provider,
                        success: false,
                        error: result.error
                    });
                } else {
                    console.log(`✅ Generated article for ${region}: ${result.article?.title}`);
                    results.push({
                        region,
                        provider,
                        success: true,
                        articleId: result.article?.id,
                        title: result.article?.title
                    });
                }
            } catch (error: any) {
                console.error(`❌ Error generating for ${region}:`, error);
                results.push({
                    region,
                    provider,
                    success: false,
                    error: error.message
                });
            }

            providerIndex++;
        }

        const successCount = results.filter(r => r.success).length;
        const failCount = results.filter(r => !r.success).length;

        console.log(`🎉 Daily generation complete: ${successCount} success, ${failCount} failed`);

        return NextResponse.json({
            success: true,
            message: `Generated ${successCount} articles`,
            results,
            timestamp: new Date().toISOString()
        });

    } catch (error: any) {
        console.error('❌ Daily generation cron failed:', error);
        return NextResponse.json(
            { error: error.message },
            { status: 500 }
        );
    }
}
