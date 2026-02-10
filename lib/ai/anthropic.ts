import Anthropic from '@anthropic-ai/sdk';
import dbConnect from '@/lib/db/mongodb';
import APIKey from '@/models/APIKey';

/**
 * Anthropic (Claude) Integration
 */

let anthropicClient: Anthropic | null = null;

async function getAnthropicAPIKey(): Promise<string> {
    try {
        await dbConnect();

        // Try to get API key from database first
        const dbKey = await APIKey.findOne({
            provider: 'anthropic',
            isActive: true
        }).sort({ createdAt: -1 });

        if (dbKey?.key) {
            console.log('✅ Using Anthropic API key from database');
            return dbKey.key;
        }
    } catch (error) {
        console.warn('⚠️  Failed to fetch API key from database, trying environment variable:', error);
    }

    // Fallback to environment variable
    const envKey = process.env.ANTHROPIC_API_KEY;
    if (envKey) {
        console.log('✅ Using Anthropic API key from environment variable');
        return envKey;
    }

    throw new Error('Anthropic API key not found in database or environment variables. Please add it via Admin Panel at /admin/api-keys');
}

async function getAnthropicClient(): Promise<Anthropic> {
    try {
        console.log('[Anthropic] Getting API client...');

        if (anthropicClient) {
            console.log('[Anthropic] Returning existing client');
            return anthropicClient;
        }

        console.log('[Anthropic] Fetching API key...');
        const apiKey = await getAnthropicAPIKey();
        console.log('[Anthropic] API key retrieved, length:', apiKey?.length);

        console.log('[Anthropic] Creating new Anthropic client...');
        anthropicClient = new Anthropic({
            apiKey,
        });

        console.log('✅ [Anthropic] Client initialized successfully');
        return anthropicClient;
    } catch (error: any) {
        console.error('❌ [Anthropic] Failed to initialize client:', error.message);
        console.error('[Anthropic] Error stack:', error.stack);
        throw new Error(`Failed to initialize Anthropic: ${error.message}`);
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

export async function generateArticleWithClaude(prompt: ArticlePrompt): Promise<{
    title: string;
    content: string;
    excerpt: string;
    metaDescription: string;
    keywords: string[];
}> {
    const client = await getAnthropicClient();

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

${prompt.videos.map((v, i) => `${i + 1}. "${v.title}" by ${v.channelTitle} - ${v.viewCount.toLocaleString()} views
   Video ID: ${v.videoId}`).join('\n\n')}

CONTENT STRUCTURE (STRICTLY FOLLOW):

## 1. INTRODUCTION (80–120 words)
- Briefly explain today's overall trend
- Mention any notable shifts or surprises
- Keep tone informative and authoritative

## 2. RANKING METHODOLOGY
- Clearly explain how the Top 10 is calculated
- Emphasize data-driven and trend-based analysis
- Mention the ranking criteria (view growth, engagement, virality, momentum)

## 3. TOP 10 LIST (Ranked #10 → #1)
For EACH video include:
- ### Rank #{number}: [Video Title]
- **Creator/Artist**: [Channel Name]
- **Description**: 2–3 sentences about the video
- **Why It's Trending**: Explain why this video is trending today
- **Watch**: [Link to video using: https://youtube.com/watch?v={videoId}]

Start from #10 and count down to #1.

## 4. TOP 1 DEEP ANALYSIS
- Detailed breakdown of why video #1 leads today
- Key virality drivers (music, controversy, challenge, emotional hook, timing, platform push)
- What makes it stand out from the rest

## 5. DAILY TREND INSIGHTS
- Identify common patterns across today's Top 10
- Genres, formats, or themes dominating the charts
- What this tells us about current viewer preferences

## 6. COMPARISON SNAPSHOT
- Brief comparison with typical trending patterns
- Note any unusual entries or surprising absences
- Mention if certain content types are rising or falling

## 7. TREND FORECAST
- Predict which videos or formats are likely to continue trending
- What to watch for in the next 24-48 hours
- Emerging patterns to monitor

## 8. CONCLUSION + CTA
- Summarize today's key takeaway in 2-3 sentences
- Invite readers to check back for daily updates
- End with: "Stay tuned for tomorrow's trending update!"

FORMATTING REQUIREMENTS:
- Use ## for main sections (H2)
- Use ### for video rankings and subsections (H3)
- Use **bold** for emphasis
- Include clickable YouTube links for each video
- Total length: 800–1,000 words
- No emojis anywhere

RETURN ONLY A VALID JSON OBJECT:
{
  "title": "Top 10 Trending Videos Today – Updated on ${dateStr}",
  "content": "full markdown content with all 8 sections",
  "excerpt": "2-3 sentence summary of today's trending landscape",
  "metaDescription": "SEO meta description (150-160 chars) highlighting today's top trending video",
  "keywords": ["trending videos", "youtube trends", "${dateStr.split(',')[0]}", "viral videos", "top 10", plus 3-5 more relevant keywords]
}`;
    }

    try {
        console.log('🤖 Generating article with Claude...');

        const response = await client.messages.create({
            model: 'claude-3-5-sonnet-latest',
            max_tokens: 8000, // Increased for longer content
            temperature: 0.7,
            system: systemPrompt,
            messages: [
                {
                    role: 'user',
                    content: userPrompt
                }
            ],
        });

        const content = response.content[0];
        if (content.type !== 'text') {
            throw new Error('Unexpected response type from Claude');
        }

        // Extract JSON from response (Claude sometimes wraps it in markdown)
        let jsonText = content.text.trim();

        // Remove markdown code blocks if present
        if (jsonText.startsWith('```json')) {
            jsonText = jsonText.replace(/```json\n?/g, '').replace(/```\n?$/g, '');
        } else if (jsonText.startsWith('```')) {
            jsonText = jsonText.replace(/```\n?/g, '').replace(/```\n?$/g, '');
        }

        const result = JSON.parse(jsonText);

        console.log('✅ Article generated with Claude');
        console.log(`   Title: ${result.title}`);
        console.log(`   Content length: ${result.content.length} characters`);

        return result;
    } catch (error: any) {
        console.error('❌ Error generating article with Claude:', error);

        // Provide more helpful error messages
        if (error.message?.includes('API key')) {
            throw new Error('Invalid Anthropic API key. Please check your API key in Admin Panel at /admin/api-keys');
        }

        if (error.message?.includes('rate limit')) {
            throw new Error('Anthropic API rate limit exceeded. Please try again in a few minutes.');
        }

        if (error.message?.includes('JSON')) {
            throw new Error('Failed to parse Claude response. The AI may have returned invalid JSON. Please try again.');
        }

        throw error;
    }
}

export default getAnthropicClient;
