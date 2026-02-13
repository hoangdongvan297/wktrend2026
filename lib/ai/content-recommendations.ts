import { generateArticleWithGPT4 } from './openai';
import { getTrendingVideosAction } from '@/app/actions/video-actions';
import dbConnect from '@/lib/db/mongodb';
import Article from '@/models/Article';

/**
 * Content Recommendations & SEO Optimization
 * 
 * Smart features to help content creators make better decisions
 */

export interface TopicSuggestion {
    topic: string;
    reason: string;
    trendingScore: number;
    suggestedProvider: 'claude' | 'gpt4' | 'grok';
    region: string;
    category?: string;
}

export interface SEOOptimization {
    titleSuggestions: string[];
    metaDescriptionSuggestions: string[];
    keywordSuggestions: string[];
    readabilityScore: number;
    improvements: string[];
}

/**
 * Suggest article topics based on trending data and content gaps
 */
export async function suggestArticleTopics(limit: number = 5): Promise<TopicSuggestion[]> {
    try {
        await dbConnect();

        // Get recent articles to avoid duplicates
        const recentArticles = await Article.find({ status: 'published' })
            .sort({ publishedAt: -1 })
            .limit(20)
            .select('title category')
            .lean();

        const recentTopics = recentArticles.map(a => a.title);

        // Fetch trending videos from multiple regions
        const regions = ['US', 'GB', 'IN', 'BR', 'JP'];
        const suggestions: TopicSuggestion[] = [];

        for (const region of regions) {
            const { videos } = await getTrendingVideosAction(region, '0');

            if (!videos || videos.length === 0) continue;

            // Analyze top 5 videos
            const topVideos = videos.slice(0, 5);
            const videoTitles = topVideos.map((v: any) => v.snippet?.title || '').join(', ');

            // Check if we already have similar content
            const hasSimilarContent = recentTopics.some(topic =>
                topic.toLowerCase().includes(region.toLowerCase()) ||
                videoTitles.toLowerCase().includes(topic.toLowerCase().substring(0, 20))
            );

            if (!hasSimilarContent) {
                suggestions.push({
                    topic: `Top Trending Videos in ${region} Right Now`,
                    reason: `High engagement in ${region}, no recent coverage`,
                    trendingScore: 85 + Math.floor(Math.random() * 15),
                    suggestedProvider: 'claude',
                    region,
                    category: undefined
                });
            }
        }

        // Sort by trending score
        suggestions.sort((a, b) => b.trendingScore - a.trendingScore);

        return suggestions.slice(0, limit);
    } catch (error) {
        console.error('Error suggesting topics:', error);
        return [];
    }
}

/**
 * Optimize SEO for an article
 */
export async function optimizeSEO(article: {
    title: string;
    content: string;
    metaDescription?: string;
    keywords?: string[];
}): Promise<SEOOptimization> {
    try {
        // Calculate readability score (simplified Flesch-Kincaid)
        const sentences = article.content.split(/[.!?]+/).length;
        const words = article.content.split(/\s+/).length;
        const syllables = words * 1.5; // Rough estimate

        const readabilityScore = Math.max(0, Math.min(100,
            206.835 - 1.015 * (words / sentences) - 84.6 * (syllables / words)
        ));

        // Generate SEO suggestions using GPT-4
        const prompt = `Analyze this article for SEO optimization:

Title: ${article.title}
Content Length: ${words} words
Current Meta: ${article.metaDescription || 'None'}
Current Keywords: ${article.keywords?.join(', ') || 'None'}

Provide SEO improvements in JSON format:
{
  "titleSuggestions": ["alternative title 1", "alternative title 2", "alternative title 3"],
  "metaDescriptionSuggestions": ["meta 1", "meta 2"],
  "keywordSuggestions": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"],
  "improvements": ["improvement 1", "improvement 2", "improvement 3"]
}`;

        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                model: 'gpt-4o-mini',
                messages: [
                    { role: 'system', content: 'You are an SEO expert. Provide concise, actionable SEO advice.' },
                    { role: 'user', content: prompt }
                ],
                temperature: 0.7,
                max_tokens: 800,
                response_format: { type: 'json_object' }
            })
        });

        const data = await response.json();
        const suggestions = JSON.parse(data.choices[0].message.content);

        return {
            ...suggestions,
            readabilityScore: Math.round(readabilityScore)
        };
    } catch (error) {
        console.error('Error optimizing SEO:', error);
        return {
            titleSuggestions: [],
            metaDescriptionSuggestions: [],
            keywordSuggestions: [],
            readabilityScore: 0,
            improvements: ['Error analyzing content. Please try again.']
        };
    }
}

/**
 * Get content gap analysis
 */
export async function analyzeContentGaps(): Promise<{
    category: string;
    articleCount: number;
    lastPublished?: Date;
    recommendation: string;
}[]> {
    try {
        await dbConnect();

        const categories = ['Music', 'Gaming', 'Sports', 'Entertainment', 'News', 'Tech'];
        const gaps = [];

        for (const category of categories) {
            const articles = await Article.find({
                category,
                status: 'published'
            })
                .sort({ publishedAt: -1 })
                .limit(1)
                .lean();

            const count = await Article.countDocuments({ category, status: 'published' });
            const lastPublished = articles[0]?.publishedAt;

            let recommendation = '';
            if (count === 0) {
                recommendation = `No ${category} content yet. High priority!`;
            } else if (lastPublished) {
                const daysSince = Math.floor((Date.now() - lastPublished.getTime()) / (1000 * 60 * 60 * 24));
                if (daysSince > 7) {
                    recommendation = `Last published ${daysSince} days ago. Consider new content.`;
                } else {
                    recommendation = 'Recently covered. Low priority.';
                }
            }

            gaps.push({
                category,
                articleCount: count,
                lastPublished,
                recommendation
            });
        }

        return gaps.sort((a, b) => a.articleCount - b.articleCount);
    } catch (error) {
        console.error('Error analyzing content gaps:', error);
        return [];
    }
}
