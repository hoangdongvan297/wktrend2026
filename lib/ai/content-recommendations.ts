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
    suggestedProvider: 'openrouter';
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

type TrendingVideoResult = {
    snippet?: {
        title?: string;
    };
};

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
            const videoTitles = (topVideos as TrendingVideoResult[]).map((v) => v.snippet?.title || '').join(', ');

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
                    suggestedProvider: 'openrouter',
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

        const baseTitle = article.title.replace(/\s+/g, ' ').trim();
        const hasFAQ = /##\s+FAQ/i.test(article.content);
        const hasKeyTakeaways = /##\s+Key Takeaways/i.test(article.content);
        const hasMethodology = /##\s+Editorial Methodology/i.test(article.content);
        const hasYoutubeEmbeds = /youtube\.com\/watch\?v=/i.test(article.content);
        const hasInternalLinks = /\]\(\/(velocity|youtube-music|blog|trending|)\)/i.test(article.content);
        const currentKeywords = article.keywords?.filter(Boolean) || [];
        const fallbackKeywords = baseTitle
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, '')
            .split(/\s+/)
            .filter(word => word.length > 3)
            .slice(0, 5);

        return {
            titleSuggestions: [
                baseTitle,
                `${baseTitle}: Latest Trends and Analysis`,
                `${baseTitle} - What to Know Today`
            ],
            metaDescriptionSuggestions: [
                article.metaDescription || `${baseTitle}. Read the latest trend summary, context, and key takeaways.`,
                `Explore ${baseTitle.toLowerCase()} with concise highlights, trend context, and useful analysis.`
            ],
            keywordSuggestions: [...new Set([...currentKeywords, ...fallbackKeywords, 'trending videos', 'viral content'])].slice(0, 8),
            improvements: [
                'Keep the meta description between 150 and 160 characters.',
                'Use the main keyword in the title, first paragraph, and one heading.',
                'Add concise headings and short paragraphs for scanability.',
                hasKeyTakeaways ? 'Key Takeaways section is present for snippet and AI answer extraction.' : 'Add a ## Key Takeaways section with 4-6 direct-answer bullets.',
                hasMethodology ? 'Editorial Methodology is present for trust and E-E-A-T context.' : 'Add a ## Editorial Methodology section explaining source data, ranking logic, and update cadence.',
                hasFAQ ? 'FAQ section is present and can support FAQPage structured data.' : 'Add a ## FAQ section with question-style H3 headings and concise answers.',
                hasYoutubeEmbeds ? 'YouTube source URLs are present for embedded video rendering and VideoObject schema.' : 'Add **Watch** lines for source videos so the page can render embeds and video schema.',
                hasInternalLinks ? 'Internal links are present for topical discovery.' : 'Add natural internal links to /velocity, /youtube-music, /blog, or relevant /trending pages.'
            ],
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
