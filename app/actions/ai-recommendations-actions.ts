'use server';

import { suggestArticleTopics as suggestTopics, optimizeSEO as optimizeSEOLib, analyzeContentGaps as analyzeGaps } from '@/lib/ai/content-recommendations';
import { checkDuplicateTitle as checkDuplicate, checkContentSimilarity as checkSimilarity, suggestAlternativeTitles as suggestAlternatives } from '@/lib/ai/duplicate-detector';

/**
 * Server Actions for AI Recommendations & Duplicate Detection
 */

export async function suggestArticleTopicsAction(limit: number = 5) {
    try {
        return await suggestTopics(limit);
    } catch (error) {
        console.error('Error in suggestArticleTopicsAction:', error);
        return [];
    }
}

export async function optimizeSEOAction(article: {
    title: string;
    content: string;
    metaDescription?: string;
    keywords?: string[];
}) {
    try {
        return await optimizeSEOLib(article);
    } catch (error) {
        console.error('Error in optimizeSEOAction:', error);
        return {
            titleSuggestions: [],
            metaDescriptionSuggestions: [],
            keywordSuggestions: [],
            readabilityScore: 0,
            improvements: ['Error analyzing content']
        };
    }
}

export async function analyzeContentGapsAction() {
    try {
        return await analyzeGaps();
    } catch (error) {
        console.error('Error in analyzeContentGapsAction:', error);
        return [];
    }
}

export async function checkDuplicateTitleAction(title: string) {
    try {
        return await checkDuplicate(title);
    } catch (error) {
        console.error('Error in checkDuplicateTitleAction:', error);
        return {
            isDuplicate: false,
            similarArticles: [],
            recommendation: 'Error checking duplicates'
        };
    }
}

export async function checkContentSimilarityAction(content: string, excludeArticleId?: string) {
    try {
        return await checkSimilarity(content, excludeArticleId);
    } catch (error) {
        console.error('Error in checkContentSimilarityAction:', error);
        return { hasSimilarContent: false };
    }
}

export async function suggestAlternativeTitlesAction(originalTitle: string) {
    try {
        return await suggestAlternatives(originalTitle);
    } catch (error) {
        console.error('Error in suggestAlternativeTitlesAction:', error);
        return [];
    }
}
