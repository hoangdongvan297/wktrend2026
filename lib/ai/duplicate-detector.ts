import dbConnect from '@/lib/db/mongodb';
import Article from '@/models/Article';

/**
 * Duplicate Detection System
 * 
 * Prevents creating duplicate or very similar articles
 */

export interface DuplicateCheckResult {
    isDuplicate: boolean;
    similarArticles: {
        id: string;
        title: string;
        slug: string;
        similarity: number;
        publishedAt?: Date;
    }[];
    recommendation: string;
}

/**
 * Calculate similarity between two strings (Levenshtein distance based)
 */
function calculateSimilarity(str1: string, str2: string): number {
    const s1 = str1.toLowerCase().trim();
    const s2 = str2.toLowerCase().trim();

    // Quick exact match
    if (s1 === s2) return 100;

    // Calculate word overlap
    const words1 = new Set(s1.split(/\s+/));
    const words2 = new Set(s2.split(/\s+/));

    const intersection = new Set([...words1].filter(x => words2.has(x)));
    const union = new Set([...words1, ...words2]);

    const jaccardSimilarity = (intersection.size / union.size) * 100;

    // Check for substring matches
    const substringBonus = s1.includes(s2) || s2.includes(s1) ? 20 : 0;

    return Math.min(100, jaccardSimilarity + substringBonus);
}

/**
 * Check if a title is duplicate or too similar to existing articles
 */
export async function checkDuplicateTitle(title: string): Promise<DuplicateCheckResult> {
    try {
        await dbConnect();

        // Get all published and draft articles
        const existingArticles = await Article.find({
            status: { $in: ['published', 'draft', 'scheduled'] }
        })
            .select('title slug publishedAt')
            .lean();

        const similarArticles = existingArticles
            .map(article => ({
                id: article._id.toString(),
                title: article.title,
                slug: article.slug,
                similarity: calculateSimilarity(title, article.title),
                publishedAt: article.publishedAt
            }))
            .filter(article => article.similarity > 50) // Only show >50% similar
            .sort((a, b) => b.similarity - a.similarity)
            .slice(0, 5); // Top 5 most similar

        const isDuplicate = similarArticles.length > 0 && similarArticles[0].similarity > 80;

        let recommendation = '';
        if (isDuplicate) {
            recommendation = `Very similar to "${similarArticles[0].title}". Consider a different angle or update the existing article.`;
        } else if (similarArticles.length > 0) {
            recommendation = `Some similar content exists. Ensure your article offers unique value.`;
        } else {
            recommendation = 'No similar content found. This is a fresh topic!';
        }

        return {
            isDuplicate,
            similarArticles,
            recommendation
        };
    } catch (error) {
        console.error('Error checking duplicate:', error);
        return {
            isDuplicate: false,
            similarArticles: [],
            recommendation: 'Error checking duplicates. Proceed with caution.'
        };
    }
}

/**
 * Check content similarity (for full article text)
 */
export async function checkContentSimilarity(
    content: string,
    excludeArticleId?: string
): Promise<{
    hasSimilarContent: boolean;
    mostSimilar?: {
        id: string;
        title: string;
        similarity: number;
    };
}> {
    try {
        await dbConnect();

        const query: any = { status: { $in: ['published', 'draft'] } };
        if (excludeArticleId) {
            query._id = { $ne: excludeArticleId };
        }

        const articles = await Article.find(query)
            .select('title content')
            .limit(50) // Check last 50 articles
            .lean();

        // Extract first 500 characters for comparison
        const contentPreview = content.substring(0, 500);

        let maxSimilarity = 0;
        let mostSimilar: any = null;

        for (const article of articles) {
            const articlePreview = article.content.substring(0, 500);
            const similarity = calculateSimilarity(contentPreview, articlePreview);

            if (similarity > maxSimilarity) {
                maxSimilarity = similarity;
                mostSimilar = {
                    id: article._id.toString(),
                    title: article.title,
                    similarity
                };
            }
        }

        return {
            hasSimilarContent: maxSimilarity > 70,
            mostSimilar: maxSimilarity > 50 ? mostSimilar : undefined
        };
    } catch (error) {
        console.error('Error checking content similarity:', error);
        return { hasSimilarContent: false };
    }
}

/**
 * Suggest alternative titles if duplicate detected
 */
export async function suggestAlternativeTitles(originalTitle: string): Promise<string[]> {
    try {
        const variations = [
            `${originalTitle} - What You Need to Know`,
            `The Ultimate Guide to ${originalTitle}`,
            `${originalTitle}: A Deep Dive`,
            `Why ${originalTitle} Matters Right Now`,
            `${originalTitle} - Expert Analysis`
        ];

        // Check each variation for duplicates
        const uniqueVariations = [];
        for (const variation of variations) {
            const result = await checkDuplicateTitle(variation);
            if (!result.isDuplicate) {
                uniqueVariations.push(variation);
            }
        }

        return uniqueVariations.slice(0, 3);
    } catch (error) {
        console.error('Error suggesting alternatives:', error);
        return [];
    }
}
