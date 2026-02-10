import { GoogleGenerativeAI } from '@google/generative-ai';
import dbConnect from '@/lib/db/mongodb';
import APIKey from '@/models/APIKey';

/**
 * Google Gemini Integration
 */

let geminiClient: GoogleGenerativeAI | null = null;

async function getGeminiAPIKey(): Promise<string> {
    try {
        await dbConnect();

        // Try to get API key from database first
        const dbKey = await APIKey.findOne({
            provider: 'gemini',
            isActive: true
        }).sort({ createdAt: -1 });

        if (dbKey?.key) {
            console.log('✅ Using Gemini API key from database');
            return dbKey.key;
        }
    } catch (error) {
        console.warn('⚠️  Failed to fetch API key from database, trying environment variable:', error);
    }

    // Fallback to environment variable
    const envKey = process.env.GEMINI_API_KEY;
    if (envKey) {
        console.log('✅ Using Gemini API key from environment variable');
        return envKey;
    }

    throw new Error('Gemini API key not found in database or environment variables. Please add it via Admin Panel at /admin/api-keys');
}

async function getGeminiClient(): Promise<GoogleGenerativeAI> {
    try {
        console.log('[Gemini] Getting API client...');

        if (geminiClient) {
            console.log('[Gemini] Returning existing client');
            return geminiClient;
        }

        console.log('[Gemini] Fetching API key...');
        const apiKey = await getGeminiAPIKey();
        console.log('[Gemini] API key retrieved, length:', apiKey?.length);

        console.log('[Gemini] Creating new Gemini client...');
        geminiClient = new GoogleGenerativeAI(apiKey);

        console.log('✅ [Gemini] Client initialized successfully');
        return geminiClient;
    } catch (error: any) {
        console.error('❌ [Gemini] Failed to initialize client:', error.message);
        console.error('[Gemini] Error stack:', error.stack);
        throw new Error(`Failed to initialize Gemini: ${error.message}`);
    }
}

export interface ArticlePrompt {
    videos: {
        title: string;
        channelTitle: string;
        viewCount: number;
        videoId: string;
    }[];
    template: 'top10' | 'category' | 'breakdown';
    categoryName?: string;
}

export async function generateArticleWithGemini(prompt: ArticlePrompt): Promise<{
    title: string;
    content: string;
    excerpt: string;
    metaDescription: string;
    keywords: string[];
}> {
    const client = await getGeminiClient();

    let systemPrompt = '';
    let userPrompt = '';

    // Get current date for article title
    const today = new Date();
    const dateStr = today.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    if (prompt.template === 'top10') {
        systemPrompt = `You are a senior digital content editor and trend analyst for TrendzWorld.

CRITICAL REQUIREMENTS:
- Write in clear, natural, human-like English
- Professional, editorial tone (NO hype, NO clickbait, NO emojis)
- NO first-person opinions
- Data-driven and trend-based analysis
- Optimize for SEO and AI Search (Featured Snippets, AI Overviews)
- Use clear headings (H2, H3) with ## and ###
- Ready to publish without editing`;

        userPrompt = `Write a DAILY article in ENGLISH titled:
"Top 10 Trending Videos Today – Updated on ${dateStr}"

CONTEXT:
The article summarizes the Top 10 most trending videos today on YouTube based on:
- View growth rate in the last 24 hours
- Engagement (likes, comments, shares)
- Virality and social buzz
- Overall momentum (not total lifetime views)

HERE ARE THE TOP 10 VIDEOS (Ranked by trending momentum):

${prompt.videos.map((v, i) => `${i + 1}. "${v.title}" by ${v.channelTitle} (${v.viewCount.toLocaleString()} views)`).join('\n')}

STRUCTURE (8 SECTIONS - Use this exact structure):

## Introduction
Brief overview of today's trending landscape (2-3 sentences). Mention the diversity and types of content trending.

## 1. [Video Title - #1 Video]
- **Channel**: [Channel Name]
- **Views**: [View count]
- Brief 2-3 sentence description explaining WHY it's trending (what's unique, timely, viral)

## 2. [Video Title - #2 Video]
(same format)

(Continue for all 10 videos...)

## Quick Summary
Bullet list of all 10 videos with channel names for scanability.

## Trending Categories Today
Identify 2-3 dominant categories/themes among these videos (e.g., Music, Gaming, Viral Challenges).

## What Makes Content Go Viral?
Brief 3-4 sentence analysis based on patterns in these trending videos.

## Looking Ahead
Short prediction about tomorrow's trends (2-3 sentences).

## Conclusion
Wrap-up encouraging readers to check back daily (2 sentences).

FORMATTING RULES:
- Use ## for main headings
- Use ### for sub-sections if needed
- Use **bold** for emphasis
- Use bullet points for lists
- NO emojis
- Short paragraphs (2-4 sentences max)
- Include the YouTube video URLs for all videos: https://www.youtube.com/watch?v=[videoId]

RESPONSE FORMAT (JSON):
Return ONLY valid JSON in this exact format:
{
  "title": "Top 10 Trending Videos Today – Updated on ${dateStr}",
  "content": "[Full article in markdown]",
  "excerpt": "[2-sentence summary]",
  "metaDescription": "[SEO meta description, 150-160 chars]",
  "keywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"]
}`;
    } else if (prompt.template === 'category') {
        systemPrompt = `You are a senior digital content editor specializing in ${prompt.categoryName} content trends.

CRITICAL REQUIREMENTS:
- Write in clear, natural, human-like English
- Professional, editorial tone
- Data-driven analysis specific to ${prompt.categoryName}
- Optimize for SEO
- Use clear headings (H2, H3)`;

        userPrompt = `Write an article about trending ${prompt.categoryName} videos on ${dateStr}.

VIDEOS:
${prompt.videos.map((v, i) => `${i + 1}. "${v.title}" by ${v.channelTitle} (${v.viewCount.toLocaleString()} views)`).join('\n')}

RESPONSE FORMAT (JSON):
{
  "title": "Trending ${prompt.categoryName} Videos – ${dateStr}",
  "content": "[Full article in markdown]",
  "excerpt": "[2-sentence summary]",
  "metaDescription": "[SEO meta description, 150-160 chars]",
  "keywords": ["${prompt.categoryName?.toLowerCase()}", "trending", "youtube", "viral", "2026"]
}`;
    } else {
        // breakdown template
        systemPrompt = `You are a video trend analyst providing deep dives into viral content.

CRITICAL REQUIREMENTS:
- Analytical, data-driven tone
- Break down WHY content went viral
- Professional insights`;

        userPrompt = `Analyze these trending videos and explain what made them go viral:

${prompt.videos.map((v, i) => `${i + 1}. "${v.title}" by ${v.channelTitle} (${v.viewCount.toLocaleString()} views)`).join('\n')}

RESPONSE FORMAT (JSON):
{
  "title": "Viral Video Analysis – ${dateStr}",
  "content": "[Full analysis in markdown]",
  "excerpt": "[2-sentence summary]",
  "metaDescription": "[SEO meta description, 150-160 chars]",
  "keywords": ["viral videos", "trend analysis", "youtube analytics", "viral content", "2026"]
}`;
    }

    try {
        console.log('🤖 Generating article with Gemini...');

        const model = client.getGenerativeModel({ model: 'gemini-1.5-pro-latest' });

        const result = await model.generateContent([
            { text: systemPrompt },
            { text: userPrompt }
        ]);

        const response = result.response;
        const text = response.text();

        console.log('✅ [Gemini] Got response, parsing JSON...');

        // Extract JSON from response (might be wrapped in markdown code blocks)
        let jsonText = text.trim();
        if (jsonText.startsWith('```json')) {
            jsonText = jsonText.replace(/```json\n/, '').replace(/\n```$/, '');
        } else if (jsonText.startsWith('```')) {
            jsonText = jsonText.replace(/```\n/, '').replace(/\n```$/, '');
        }

        const parsed = JSON.parse(jsonText);

        return {
            title: parsed.title,
            content: parsed.content,
            excerpt: parsed.excerpt,
            metaDescription: parsed.metaDescription,
            keywords: parsed.keywords || []
        };
    } catch (error: any) {
        console.error('❌ [Gemini] Generation failed:', error);
        throw new Error(`Gemini article generation failed: ${error.message}`);
    }
}
