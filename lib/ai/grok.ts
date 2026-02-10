/**
 * xAI (Grok) Integration
 * Note: xAI uses OpenAI-compatible API
 */

import OpenAI from 'openai';

let grokClient: OpenAI | null = null;

function getGrokClient(): OpenAI {
    if (grokClient) {
        return grokClient;
    }

    const apiKey = process.env.XAI_API_KEY;

    if (!apiKey) {
        throw new Error('XAI_API_KEY not found in environment variables');
    }

    grokClient = new OpenAI({
        apiKey,
        baseURL: 'https://api.x.ai/v1',
    });

    console.log('✅ xAI (Grok) client initialized');
    return grokClient;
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

export async function generateArticleWithGrok(prompt: ArticlePrompt): Promise<{
    title: string;
    content: string;
    excerpt: string;
    metaDescription: string;
    keywords: string[];
}> {
    const client = getGrokClient();

    let systemPrompt = '';
    let userPrompt = '';

    if (prompt.template === 'top10') {
        systemPrompt = `You are Grok, writing for TrendzWorld. Create witty, insightful articles about YouTube trends. Be engaging and slightly humorous while maintaining professionalism.`;

        userPrompt = `Write an article about the top 10 trending YouTube videos. Here are the videos:

${prompt.videos.map((v, i) => `${i + 1}. "${v.title}" by ${v.channelTitle} - ${v.viewCount.toLocaleString()} views`).join('\n')}

Requirements:
- Catchy title with personality
- Hook readers in the intro
- Discuss each video with Grok's unique perspective
- 1200-1500 words
- Markdown format
- Include links: [Watch here](https://youtube.com/watch?v={videoId})

Return ONLY valid JSON:
{
  "title": "article title",
  "content": "markdown content",
  "excerpt": "summary",
  "metaDescription": "SEO meta",
  "keywords": ["keyword1", "keyword2", ...]
}`;
    }

    try {
        const response = await client.chat.completions.create({
            model: 'grok-beta',
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ],
            temperature: 0.8,
            max_tokens: 4000,
        });

        const content = response.choices[0].message.content;
        if (!content) {
            throw new Error('No content returned from Grok');
        }

        // Extract JSON from response (Grok might include extra text)
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            throw new Error('No JSON found in Grok response');
        }

        const result = JSON.parse(jsonMatch[0]);

        console.log('✅ Article generated with Grok');
        return result;
    } catch (error) {
        console.error('Error generating article with Grok:', error);
        throw error;
    }
}

export default getGrokClient;
