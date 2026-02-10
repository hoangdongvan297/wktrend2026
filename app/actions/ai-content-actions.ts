'use server';

import { generateArticleWithClaude } from '@/lib/ai/anthropic';
import { generateArticleWithGPT4 } from '@/lib/ai/openai';
import { generateArticleWithGemini } from '@/lib/ai/gemini';
import { generateArticleWithGrok as generateArticleWithGrokOpenRouter } from '@/lib/ai/openrouter';
import { getTrendingVideosAction } from './video-actions';
import dbConnect from '@/lib/db/mongodb';
import Article from '@/models/Article';
import { revalidatePath } from 'next/cache';

export interface GenerateArticleParams {
    provider: 'claude' | 'gpt4' | 'grok' | 'gemini' | 'openrouter';
    template: 'top10' | 'category' | 'breakdown';
    region: string;
    category?: string;
    videoCount: number;
}

export async function generateArticleAction(params: GenerateArticleParams) {
    console.log('🚀 ========== ARTICLE GENERATION START ==========');
    console.log('📋 Params:', JSON.stringify(params, null, 2));

    try {
        console.log('🔌 Step 1: Connecting to database...');
        await dbConnect();
        console.log('✅ Database connected');

        // 1. Fetch trending videos
        console.log(`📺 Step 2: Fetching trending videos - Region: ${params.region}, Category: ${params.category || 'All'}`);
        const { videos, error } = await getTrendingVideosAction(
            params.region,
            params.category || '0'
        );

        if (error || !videos || videos.length === 0) {
            console.error('❌ Step 2 FAILED: Video fetching error:', error);
            console.error('   Videos:', videos);
            return {
                article: null,
                error: error || 'Failed to fetch trending videos for the selected region/category'
            };
        }

        console.log(`✅ Step 2 Complete: Fetched ${videos.length} videos`);
        console.log('   First video:', videos[0]?.snippet?.title);

        // 2. Prepare video data for AI
        console.log(`📝 Step 3: Preparing ${params.videoCount} videos for AI...`);
        const videoData = videos.slice(0, params.videoCount).map((v: any) => ({
            title: v.snippet?.title || 'Untitled',
            channelTitle: v.snippet?.channelTitle || 'Unknown',
            viewCount: parseInt(v.statistics?.viewCount || '0'),
            videoId: typeof v.id === 'string' ? v.id : v.id?.videoId || ''
        }));
        console.log(`✅ Step 3 Complete: Prepared ${videoData.length} videos`);
        console.log('   Sample video data:', videoData[0]);

        // 3. Generate article with selected AI provider
        console.log(`🤖 Step 4: Generating article with AI provider: ${params.provider}`);
        let generatedContent;
        let generatedBy: 'claude' | 'gpt4' | 'grok' | 'gemini' | 'openrouter';

        try {
            switch (params.provider) {
                case 'claude':
                    console.log('   Using Claude 3.5 Sonnet...');
                    generatedContent = await generateArticleWithClaude({
                        videos: videoData,
                        template: params.template,
                        categoryName: params.category
                    });
                    generatedBy = 'claude';
                    break;
                case 'gpt4':
                    console.log('   Using GPT-4o...');
                    generatedContent = await generateArticleWithGPT4({
                        videos: videoData,
                        template: params.template,
                        categoryName: params.category
                    });
                    generatedBy = 'gpt4';
                    break;
                case 'grok':
                    console.log('   Using Grok (old implementation)...');
                    generatedContent = await generateArticleWithGrokOpenRouter({
                        videos: videoData,
                        template: params.template,
                        categoryName: params.category
                    });
                    generatedBy = 'grok';
                    break;
                case 'gemini':
                    console.log('   Using Google Gemini 1.5 Pro...');
                    generatedContent = await generateArticleWithGemini({
                        videos: videoData,
                        template: params.template,
                        categoryName: params.category
                    });
                    generatedBy = 'gemini';
                    break;
                case 'openrouter':
                    console.log('   Using Grok via OpenRouter...');
                    generatedContent = await generateArticleWithGrokOpenRouter({
                        videos: videoData,
                        template: params.template,
                        categoryName: params.category
                    });
                    generatedBy = 'openrouter';
                    break;
                default:
                    console.error('❌ Invalid AI provider:', params.provider);
                    return { article: null, error: 'Invalid AI provider' };
            }

            console.log('✅ Step 4 Complete: AI generation successful');
            console.log('   Generated title:', generatedContent.title);
            console.log('   Content length:', generatedContent.content?.length, 'chars');
            console.log('   Has excerpt:', !!generatedContent.excerpt);
        } catch (aiError: any) {
            console.error('❌ Step 4 FAILED: AI generation error');
            console.error('   Provider:', params.provider);
            console.error('   Error message:', aiError.message);
            console.error('   Error stack:', aiError.stack);
            return {
                article: null,
                error: `AI generation failed (${params.provider}): ${aiError.message}`
            };
        }

        // 4. Generate slug from title
        console.log('🔗 Step 5: Generating slug from title...');
        const slug = generatedContent.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
        console.log(`✅ Step 5 Complete: Slug generated - ${slug}`);

        // 5. Create article in database
        console.log('💾 Step 6: Saving article to database...');
        console.log('   Article details:');
        console.log('     - Title:', generatedContent.title);
        console.log('     - Slug:', `${slug}-${Date.now()}`);
        console.log('     - Generated by:', generatedBy);
        console.log('     - Status: draft');

        try {
            const article = await Article.create({
                title: generatedContent.title,
                slug: `${slug}-${Date.now()}`, // Add timestamp to ensure uniqueness
                content: generatedContent.content,
                excerpt: generatedContent.excerpt,
                metaTitle: generatedContent.title,
                metaDescription: generatedContent.metaDescription,
                keywords: generatedContent.keywords || [],
                category: params.category || 'Trending',
                tags: generatedContent.keywords || [],
                generatedBy,
                relatedVideos: videoData.map(v => v.videoId),
                status: 'draft',
                // Use thumbnail from top 1 trending video with fallback
                featuredImage: videoData[0]?.videoId
                    ? `https://img.youtube.com/vi/${videoData[0].videoId}/maxresdefault.jpg`
                    : '/placeholder.svg',
                author: `AI (${generatedBy.toUpperCase()})`,
            });

            console.log('✅ Step 6 Complete: Article saved to database');
            console.log('   Article ID:', article._id.toString());
            console.log('   Article slug:', article.slug);

            return {
                article: {
                    id: article._id.toString(),
                    title: article.title,
                    slug: article.slug,
                    content: article.content,
                    excerpt: article.excerpt,
                    generatedBy: article.generatedBy,
                    status: article.status
                },
                error: null
            };
        } catch (dbError: any) {
            console.error('❌ Step 6 FAILED: Database save error');
            console.error('   Error message:', dbError.message);
            console.error('   Error stack:', dbError.stack);
            return {
                article: null,
                error: `Failed to save article to database: ${dbError.message}`
            };
        }
    } catch (error: any) {
        console.error('\n❌ ========== ARTICLE GENERATION FAILED ==========');
        console.error('Error type:', error.constructor.name);
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);
        return {
            article: null,
            error: error.message || 'Failed to generate article'
        };
    }
}

export async function publishArticleAction(articleId: string) {
    try {
        await dbConnect();

        const article = await Article.findByIdAndUpdate(
            articleId,
            {
                status: 'published',
                publishedAt: new Date()
            },
            { new: true }
        );

        if (!article) {
            return { success: false, error: 'Article not found' };
        }

        // Revalidate blog pages
        revalidatePath('/blog');
        revalidatePath(`/blog/${article.slug}`);

        console.log(`✅ Article published: ${article.slug}`);

        return { success: true, error: null };
    } catch (error: any) {
        console.error('Error publishing article:', error);
        return { success: false, error: error.message };
    }
}

export async function scheduleArticleAction(articleId: string, scheduledFor: Date) {
    try {
        await dbConnect();

        const article = await Article.findByIdAndUpdate(
            articleId,
            {
                status: 'scheduled',
                scheduledFor
            },
            { new: true }
        );

        if (!article) {
            return { success: false, error: 'Article not found' };
        }

        console.log(`✅ Article scheduled for ${scheduledFor}: ${article.slug}`);

        return { success: true, error: null };
    } catch (error: any) {
        console.error('Error scheduling article:', error);
        return { success: false, error: error.message };
    }
}

export async function deleteArticleAction(articleId: string) {
    try {
        await dbConnect();

        const article = await Article.findByIdAndDelete(articleId);

        if (!article) {
            return { success: false, error: 'Article not found' };
        }

        // Revalidate blog pages
        revalidatePath('/blog');
        revalidatePath(`/blog/${article.slug}`);

        console.log(`✅ Article deleted: ${article.slug}`);

        return { success: true, error: null };
    } catch (error: any) {
        console.error('Error deleting article:', error);
        return { success: false, error: error.message };
    }
}
