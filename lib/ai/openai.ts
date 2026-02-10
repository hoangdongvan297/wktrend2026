import OpenAI from 'openai';

/**
 * OpenAI (GPT-4) Integration
 */

let openaiClient: OpenAI | null = null;

function getOpenAIClient(): OpenAI {
    if (openaiClient) {
        return openaiClient;
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
        throw new Error('OPENAI_API_KEY not found in environment variables');
    }

    openaiClient = new OpenAI({
        apiKey,
    });

    console.log('✅ OpenAI client initialized');
    return openaiClient;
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

export async function generateArticleWithGPT4(prompt: ArticlePrompt): Promise<{
    title: string;
    content: string;
    excerpt: string;
    metaDescription: string;
    keywords: string[];
}> {
    const client = getOpenAIClient();

    let systemPrompt = '';
    let userPrompt = '';

    if (prompt.template === 'top10') {
        systemPrompt = `You are a professional content writer for TrendzWorld, a YouTube trending analytics platform. Write engaging, SEO-optimized articles about trending videos. Use a conversational yet professional tone. Include relevant statistics and insights.`;

        userPrompt = `Write a comprehensive article about the top 10 trending YouTube videos right now. Here are the videos:

${prompt.videos.map((v, i) => `${i + 1}. "${v.title}" by ${v.channelTitle} - ${v.viewCount.toLocaleString()} views`).join('\n')}

Requirements:
- Title: Catchy and SEO-friendly (60-70 characters)
- Introduction: Hook readers with why these videos are trending
- Main content: Discuss each video with insights about why it's popular
- Conclusion: Summarize trends and what they mean
- Length: 1200-1500 words
- Format: Use Markdown with ## for headings, **bold** for emphasis
- Include video links: [Watch here](https://youtube.com/watch?v={videoId})
- Add relevant emoji for engagement

Return ONLY a JSON object with this structure:
{
  "title": "article title",
  "content": "full markdown content",
  "excerpt": "2-sentence summary",
  "metaDescription": "SEO meta description (150-160 chars)",
  "keywords": ["keyword1", "keyword2", ...]
}`;
    } else if (prompt.template === 'category') {
        systemPrompt = `You are a professional content writer specializing in ${prompt.categoryName} content on YouTube.`;

        userPrompt = `Write an article about what's trending in ${prompt.categoryName} on YouTube. Here are the top videos:

${prompt.videos.map((v, i) => `${i + 1}. "${v.title}" by ${v.channelTitle} - ${v.viewCount.toLocaleString()} views`).join('\n')}

Focus on trends, patterns, and what makes these videos successful in this category.

Return ONLY a JSON object with: title, content (markdown), excerpt, metaDescription, keywords`;
    }

    try {
        const response = await client.chat.completions.create({
            model: 'gpt-4o',
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ],
            temperature: 0.7,
            max_tokens: 3000,
            response_format: { type: 'json_object' },
        });

        const content = response.choices[0].message.content;
        if (!content) {
            throw new Error('No content returned from GPT-4');
        }

        const result = JSON.parse(content);

        console.log('✅ Article generated with GPT-4');
        return result;
    } catch (error) {
        console.error('Error generating article with GPT-4:', error);
        throw error;
    }
}

export async function generateVideoSummary(videoTitle: string, videoDescription: string): Promise<string> {
    const client = getOpenAIClient();

    try {
        const response = await client.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                {
                    role: 'system',
                    content: 'You are a helpful assistant that summarizes YouTube videos. Be concise and engaging.'
                },
                {
                    role: 'user',
                    content: `Summarize this YouTube video in 2-3 sentences:\n\nTitle: ${videoTitle}\n\nDescription: ${videoDescription}`
                }
            ],
            temperature: 0.5,
            max_tokens: 150,
        });

        return response.choices[0].message.content || 'No summary available.';
    } catch (error) {
        console.error('Error generating summary:', error);
        return 'Failed to generate summary.';
    }
}

export default getOpenAIClient;
