import dbConnect from '@/lib/db/mongodb';
import APIKey from '@/models/APIKey';

/**
 * OpenRouter Integration
 *
 * Uses a single OpenRouter API key to access multiple FREE models.
 * The models below are tried in order: if one fails (rate limit, downtime,
 * invalid/empty response, bad JSON), generation automatically falls back to
 * the next free model. Edit this list to add/remove/reorder free models.
 * Find current free models at: https://openrouter.ai/models?max_price=0
 */
const FREE_MODELS = [
    'openai/gpt-oss-120b:free',
    'google/gemma-4-31b-it:free',
    'nvidia/nemotron-3-super-120b-a12b:free',
    'openai/gpt-oss-20b:free',
    'openrouter/free', // OpenRouter auto-router across free models
    'meta-llama/llama-3.3-70b-instruct:free',
    'qwen/qwen3-next-80b-a3b-instruct:free',
];

async function getOpenRouterAPIKey(): Promise<string> {
    try {
        await dbConnect();

        // Try to get API key from database first
        const dbKey = await APIKey.findOne({
            provider: 'openrouter',
            isActive: true
        }).sort({ createdAt: -1 });

        if (dbKey?.key) {
            console.log('✅ Using OpenRouter API key from database');
            return dbKey.key;
        }
    } catch (error) {
        console.warn('⚠️  Failed to fetch API key from database, trying environment variable:', error);
    }

    // Fallback to environment variable
    const envKey = process.env.OPENROUTER_API_KEY;
    if (envKey) {
        console.log('✅ Using OpenRouter API key from environment variable');
        return envKey;
    }

    throw new Error('OpenRouter API key not found in database or environment variables. Please add it via Admin Panel at /admin/api-keys');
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

function normalizeForMatch(value: string): string {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function sourceReferenceCount(content: string, videos: ArticlePrompt['videos']): number {
    const normalizedContent = normalizeForMatch(content);

    return videos.filter((video) => {
        const titleNeedle = normalizeForMatch(video.title).slice(0, 24);
        const channelNeedle = normalizeForMatch(video.channelTitle).slice(0, 18);
        return (
            (titleNeedle.length >= 10 && normalizedContent.includes(titleNeedle)) ||
            (channelNeedle.length >= 6 && normalizedContent.includes(channelNeedle))
        );
    }).length;
}

type GeneratedArticleResponse = {
    title?: unknown;
    content?: unknown;
    excerpt?: unknown;
    metaDescription?: unknown;
    keywords?: unknown;
};

function validateGeneratedArticle(parsed: GeneratedArticleResponse, prompt: ArticlePrompt): string | null {
    if (!parsed?.title || typeof parsed.title !== 'string') return 'missing title';
    if (!parsed?.content || typeof parsed.content !== 'string') return 'missing content';
    if (!parsed?.excerpt || typeof parsed.excerpt !== 'string') return 'missing excerpt';
    if (!parsed?.metaDescription || typeof parsed.metaDescription !== 'string') return 'missing metaDescription';
    if (!Array.isArray(parsed.keywords) || parsed.keywords.length < 3) return 'missing keywords';

    const content = parsed.content;

    if (content.length < 3500) return 'content too short';

    const requiredSections = [
        '## Key Takeaways',
        '## Editorial Methodology',
        '## Quick Summary',
        '## FAQ',
    ];
    const missingSection = requiredSections.find((section) => !content.includes(section));
    if (missingSection) return `missing required section: ${missingSection}`;

    const genericPhrases = [
        'no local video data',
        'without inventing specific',
        'views unavailable',
        'general news-style update',
    ];
    const normalizedContent = content.toLowerCase();
    if (genericPhrases.some((phrase) => normalizedContent.includes(phrase))) {
        return 'generic fallback content';
    }

    const referencedSources = sourceReferenceCount(content, prompt.videos);
    if (referencedSources < Math.min(5, prompt.videos.length)) {
        return `not enough source references (${referencedSources}/${prompt.videos.length})`;
    }

    return null;
}

export async function generateArticleWithOpenRouter(prompt: ArticlePrompt): Promise<{
    title: string;
    content: string;
    excerpt: string;
    metaDescription: string;
    keywords: string[];
    modelUsed: string;
}> {
    const apiKey = await getOpenRouterAPIKey();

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
- Optimize for SEO, GEO, AEO, and AI Search (Featured Snippets, AI Overviews, AI Mode)
- Create non-commodity analysis: explain patterns, audience intent, and why the trend matters
- Make the page useful for humans first, with concise answers that AI systems can quote safely
- Include visible source references and embedded-video-ready YouTube watch URLs
- Use clear headings (H2, H3) with ## and ###
- Include internal links only when naturally useful: /, /velocity, /youtube-music, /blog, /trending/us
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

STRUCTURE (Use this exact structure):

## Introduction
Brief overview of today's trending landscape (2-3 sentences). Mention the diversity and types of content trending.

## Key Takeaways
4-6 concise bullets that directly answer what is trending, which category is strongest, and what readers should watch next.

## 1. [Video Title - #1 Video]
- **Channel**: [Channel Name]
- **Views**: [View count]
- **Watch**: https://www.youtube.com/watch?v=[videoId]
- Brief 2-3 sentence description explaining WHY it's trending (what's unique, timely, viral)

## 2. [Video Title - #2 Video]
(same format)

(Continue for all 10 videos...)

## Editorial Methodology
Explain in 3-5 sentences how TrendzWorld evaluates the list: source videos, view count, creator momentum, category pattern, cultural context, and daily volatility. Mention that this is a daily snapshot, not a permanent all-time ranking. Include natural internal links to [global trending hub](/), [velocity charts](/velocity), and [YouTube Music trends](/youtube-music).

## Quick Summary
Bullet list of all 10 videos with channel names for scanability.

## Trending Categories Today
Identify 2-3 dominant categories/themes among these videos (e.g., Music, Gaming, Viral Challenges).

## What Makes Content Go Viral?
Brief 4-6 sentence analysis based on patterns in these trending videos. Mention audience intent, format clarity, community reaction, and replayability.

## What This Means for Creators and Marketers
Give practical, non-generic insights from this specific chart: what content formats are working, what topics are gaining attention, and what creators can learn.

## Looking Ahead
Short prediction about tomorrow's trends (2-3 sentences).

## FAQ
Add 4 FAQ entries using ### question headings. Answer each in 2-4 sentences. Questions must cover:
### What is the top trending YouTube video today?
### How does TrendzWorld choose videos for this article?
### Why are embedded videos included in the article?
### Is this ranking useful for SEO and AI search research?

## Conclusion
Wrap-up encouraging readers to check back daily (2 sentences).

FORMATTING RULES:
- Use ## for main headings
- Use ### for sub-sections if needed
- Use **bold** for emphasis
- Use bullet points for lists
- NO emojis
- Short paragraphs (2-4 sentences max)
- Include one **Watch** line for every video using this exact pattern: **Watch**: https://www.youtube.com/watch?v=[videoId]
- Use markdown links for internal links, for example [velocity charts](/velocity)
- Avoid keyword stuffing; use keywords naturally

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

MANDATORY STRUCTURE:
- ## Introduction
- ## Key Takeaways
- One H2 section for each source video with **Channel**, **Views**, and **Watch** lines
- ## Editorial Methodology
- ## Quick Summary
- ## Trend Patterns in ${prompt.categoryName}
- ## What This Means for Creators and Marketers
- ## FAQ with 4 question headings
- ## Conclusion

SEO/GEO/AIO RULES:
- Write original analysis, not a generic summary.
- Mention specific source titles and channels.
- Add internal links to [global trending hub](/), [velocity charts](/velocity), and [YouTube Music trends](/youtube-music) only where natural.
- Include one **Watch** line for every video using: **Watch**: https://www.youtube.com/watch?v=[videoId]
- Keep metaDescription between 150 and 160 characters.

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

MANDATORY STRUCTURE:
- ## Introduction
- ## Key Takeaways
- One H2 section for each source video with **Channel**, **Views**, and **Watch** lines
- ## Editorial Methodology
- ## Quick Summary
- ## Viral Pattern Analysis
- ## What This Means for Creators and Marketers
- ## FAQ with 4 question headings
- ## Conclusion

SEO/GEO/AIO RULES:
- Write original analysis with clear entity names, channel names, and source video references.
- Explain audience intent, timing, format clarity, community reaction, and replayability.
- Add natural internal links to [global trending hub](/), [velocity charts](/velocity), and [Blog & News](/blog).
- Include one **Watch** line for every video using: **Watch**: https://www.youtube.com/watch?v=[videoId]
- Keep metaDescription between 150 and 160 characters.

RESPONSE FORMAT (JSON):
{
  "title": "Viral Video Analysis – ${dateStr}",
  "content": "[Full analysis in markdown]",
  "excerpt": "[2-sentence summary]",
  "metaDescription": "[SEO meta description, 150-160 chars]",
  "keywords": ["viral videos", "trend analysis", "youtube analytics", "viral content", "2026"]
}`;
    }

    // Try each free model in order; fall back to the next one on any failure.
    const errors: string[] = [];

    for (const model of FREE_MODELS) {
        try {
            console.log(`🤖 [OpenRouter] Generating article with free model: ${model}...`);

            const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json',
                    'HTTP-Referer': 'https://trendzworld.com',
                    'X-Title': 'TrendzWorld'
                },
                body: JSON.stringify({
                    model,
                    messages: [
                        { role: 'system', content: systemPrompt },
                        { role: 'user', content: userPrompt }
                    ],
                    temperature: 0.7,
                    max_tokens: 8000
                })
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.warn(`⚠️ [OpenRouter] ${model} failed (${response.status}), trying next free model...`);
                errors.push(`${model}: ${response.status} ${errorText.slice(0, 200)}`);
                continue;
            }

            const data = await response.json();
            const text = data?.choices?.[0]?.message?.content;

            if (!text || typeof text !== 'string') {
                console.warn(`⚠️ [OpenRouter] ${model} returned empty content, trying next free model...`);
                errors.push(`${model}: empty content`);
                continue;
            }

            // Extract JSON from response (might be wrapped in markdown code blocks)
            let jsonText = text.trim();
            if (jsonText.startsWith('```json')) {
                jsonText = jsonText.replace(/```json\n?/, '').replace(/\n?```$/, '');
            } else if (jsonText.startsWith('```')) {
                jsonText = jsonText.replace(/```\n?/, '').replace(/\n?```$/, '');
            }

            let parsed: GeneratedArticleResponse;
            try {
                parsed = JSON.parse(jsonText);
            } catch {
                console.warn(`⚠️ [OpenRouter] ${model} returned invalid JSON, trying next free model...`);
                errors.push(`${model}: invalid JSON`);
                continue;
            }

            const validationError = validateGeneratedArticle(parsed, prompt);
            if (validationError) {
                console.warn(`⚠️ [OpenRouter] ${model} returned unusable article (${validationError}), trying next free model...`);
                errors.push(`${model}: ${validationError}`);
                continue;
            }

            console.log(`✅ [OpenRouter] Article generated successfully with ${model}`);
            const article = parsed as {
                title: string;
                content: string;
                excerpt: string;
                metaDescription: string;
                keywords: string[];
            };

            return {
                title: article.title,
                content: article.content,
                excerpt: article.excerpt,
                metaDescription: article.metaDescription,
                keywords: article.keywords,
                modelUsed: model
            };
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : String(error);
            console.warn(`⚠️ [OpenRouter] ${model} threw an error, trying next free model:`, message);
            errors.push(`${model}: ${message}`);
            continue;
        }
    }

    // All free models failed
    console.error('❌ [OpenRouter] All free models failed:', errors);
    throw new Error(`All free OpenRouter models failed. Details: ${errors.join(' | ')}`);
}
