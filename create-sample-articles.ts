/**
 * Create Sample Articles for CMS Demo
 * Generates diverse articles to test analytics and smart features
 */

import dbConnect from './lib/db/mongodb';
import Article from './models/Article';

const sampleArticles = [
    {
        title: "Top 10 Viral Videos Taking Over YouTube Right Now",
        slug: "top-10-viral-videos-youtube-2024",
        excerpt: "Discover the most trending videos that are breaking the internet this week. From music to gaming, these videos are dominating YouTube's trending page.",
        featuredImage: "/placeholder.svg",
        content: `# Top 10 Viral Videos Taking Over YouTube Right Now

The internet never sleeps, and neither does YouTube's trending page. This week, we've witnessed an incredible surge of viral content that's capturing millions of views. Let's dive into the top 10 videos that everyone is talking about.

## 1. Epic Gaming Moment Goes Viral

A professional gamer's unexpected comeback has taken the gaming community by storm. With over 15 million views in just 48 hours, this clip showcases why esports is more exciting than ever.

## 2. Music Video Breaks Records

The latest release from a popular artist has shattered YouTube records, accumulating 50 million views in the first week. The innovative visuals and catchy beat have made it an instant classic.

## 3. Heartwarming Animal Rescue

A touching story of animal rescue has melted hearts worldwide. This video demonstrates the power of compassion and has inspired thousands to support animal welfare organizations.

## 4. Comedy Sketch Goes Mainstream

A hilarious comedy sketch has transcended YouTube and become a cultural phenomenon. Celebrities are sharing it, memes are being created, and it's dominating social media conversations.

## 5. Educational Content Surprises Everyone

Who said learning can't be fun? This educational video has proven that complex topics can be engaging and entertaining, reaching audiences far beyond the typical educational content viewership.

## Conclusion

These trending videos showcase the diverse and dynamic nature of YouTube content. From entertainment to education, the platform continues to be a hub for viral moments that bring people together.`,
        category: "Entertainment",
        status: "published",
        publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        viewCount: 15420,
        generatedBy: "claude",
        author: "AI Content Team",
        metaTitle: "Top 10 Viral Videos Taking Over YouTube Right Now",
        metaDescription: "Discover the most trending videos breaking the internet this week. From music to gaming, these viral hits are dominating YouTube.",
        tags: ["viral", "youtube", "trending", "entertainment"],
        relatedVideos: []
    },
    {
        title: "What's Trending in Gaming: Top Videos This Week",
        slug: "gaming-trending-videos-week",
        excerpt: "The gaming world is buzzing with incredible content. Check out the top gaming videos that are dominating YouTube's trending section.",
        featuredImage: "/placeholder.svg",
        content: `# What's Trending in Gaming: Top Videos This Week

The gaming community has been incredibly active this week, producing some of the most engaging content we've seen in months. Here's a comprehensive look at what's trending.

## Major Tournament Highlights

Professional esports tournaments have delivered spectacular moments that are being replayed millions of times. The skill level displayed is truly remarkable.

## New Game Releases

Several highly anticipated games launched this week, and the community response has been overwhelmingly positive. Let's explore the standout releases.

## Speedrun Records Broken

The speedrunning community continues to push boundaries, with several world records being shattered this week. These achievements showcase dedication and skill.

## Conclusion

Gaming content continues to evolve and captivate audiences worldwide. The diversity of content ensures there's something for every type of gamer.`,
        category: "Gaming",
        status: "published",
        publishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        viewCount: 8750,
        generatedBy: "gpt4",
        author: "AI Content Team",
        metaTitle: "Gaming Trends: Top Videos This Week",
        metaDescription: "Explore the hottest gaming videos trending on YouTube this week, from esports highlights to new game releases.",
        tags: ["gaming", "esports", "trending", "youtube"],
        relatedVideos: []
    },
    {
        title: "Music Videos Breaking Records on YouTube",
        slug: "music-videos-breaking-records",
        excerpt: "The music industry is experiencing a viral moment with multiple videos breaking view count records. Discover which artists are dominating.",
        featuredImage: "/placeholder.svg",
        content: `# Music Videos Breaking Records on YouTube

This week has been extraordinary for music on YouTube. Multiple artists have released videos that are shattering previous records and setting new benchmarks.

## Chart-Topping Releases

Several major artists dropped new music videos simultaneously, creating a competitive atmosphere that benefits fans with incredible content.

## Viral Dance Challenges

Music videos are inspiring dance challenges that are spreading across social media platforms, amplifying their reach exponentially.

## Behind the Scenes Content

Artists are sharing exclusive behind-the-scenes footage, giving fans unprecedented access to the creative process.

## Conclusion

The music industry's embrace of YouTube as a primary platform continues to create viral moments and connect artists with global audiences.`,
        category: "Music",
        status: "published",
        publishedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        viewCount: 22100,
        generatedBy: "grok",
        author: "AI Content Team",
        metaTitle: "Music Videos Breaking YouTube Records",
        metaDescription: "Discover which music videos are breaking records on YouTube this week. From viral hits to chart-toppers.",
        tags: ["music", "viral", "youtube", "records"],
        relatedVideos: []
    },
    {
        title: "Sports Highlights That Went Viral This Week",
        slug: "sports-highlights-viral-week",
        excerpt: "From incredible goals to unbelievable saves, these sports moments captured the world's attention and went viral on YouTube.",
        featuredImage: "/placeholder.svg",
        content: `# Sports Highlights That Went Viral This Week

Sports fans have been treated to some unforgettable moments this week. These highlights have transcended their respective sports and become viral sensations.

## Incredible Athletic Feats

Athletes pushed the boundaries of what's possible, delivering performances that will be remembered for years to come.

## Unexpected Upsets

Underdog victories and shocking results have created compelling narratives that resonate beyond sports enthusiasts.

## Sportsmanship Moments

Heartwarming displays of sportsmanship have reminded us why we love sports, going viral for all the right reasons.

## Conclusion

Sports continue to provide moments of pure excitement and emotion that unite people across the globe.`,
        category: "Sports",
        status: "published",
        publishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
        viewCount: 12300,
        generatedBy: "claude",
        author: "AI Content Team",
        metaTitle: "Viral Sports Highlights This Week",
        metaDescription: "Watch the most incredible sports moments that went viral on YouTube this week. Unforgettable highlights and amazing plays.",
        tags: ["sports", "highlights", "viral", "youtube"],
        relatedVideos: []
    },
    {
        title: "Tech Reviews Dominating YouTube Trends",
        slug: "tech-reviews-youtube-trends",
        excerpt: "Technology enthusiasts are flocking to YouTube for the latest gadget reviews and tech news. See what's trending in the tech world.",
        featuredImage: "/placeholder.svg",
        content: `# Tech Reviews Dominating YouTube Trends

The tech community on YouTube is thriving, with comprehensive reviews and analysis attracting millions of viewers seeking informed purchasing decisions.

## Latest Gadget Releases

New smartphones, laptops, and innovative devices are being thoroughly reviewed by trusted tech YouTubers.

## Software Updates and Features

Major software updates are being explored in detail, helping users understand new features and improvements.

## Tech Tutorials

Educational content teaching coding, software usage, and technical skills continues to grow in popularity.

## Conclusion

YouTube has become the go-to platform for tech enthusiasts seeking reliable information and entertainment.`,
        category: "Tech",
        status: "published",
        publishedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
        viewCount: 9800,
        generatedBy: "gpt4",
        author: "AI Content Team",
        metaTitle: "Tech Reviews Trending on YouTube",
        metaDescription: "Explore the latest tech reviews and gadget unboxings dominating YouTube trends. Expert analysis and honest opinions.",
        tags: ["tech", "reviews", "gadgets", "youtube"],
        relatedVideos: []
    },
    {
        title: "Breaking News Videos Capturing Global Attention",
        slug: "breaking-news-global-attention",
        excerpt: "Important news stories are being shared and discussed on YouTube, with citizen journalism and professional coverage reaching massive audiences.",
        featuredImage: "/placeholder.svg",
        content: `# Breaking News Videos Capturing Global Attention

YouTube has become a crucial platform for news dissemination, with both professional outlets and citizen journalists providing coverage of important events.

## Major World Events

Significant global events are being documented and analyzed, with multiple perspectives available to viewers.

## Investigative Journalism

In-depth investigations are uncovering important stories that traditional media might overlook.

## Expert Analysis

Subject matter experts are providing valuable context and analysis, helping audiences understand complex issues.

## Conclusion

The democratization of news through YouTube ensures diverse voices and perspectives reach global audiences.`,
        category: "News",
        status: "published",
        publishedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000), // 6 days ago
        viewCount: 18900,
        generatedBy: "grok",
        author: "AI Content Team",
        metaTitle: "Breaking News Videos on YouTube",
        metaDescription: "Stay informed with the latest breaking news videos trending on YouTube. Global coverage and expert analysis.",
        tags: ["news", "breaking", "global", "youtube"],
        relatedVideos: []
    },
    {
        title: "Educational Content Going Viral on YouTube",
        slug: "educational-content-viral-youtube",
        excerpt: "Learning has never been more engaging. These educational videos are proving that knowledge can be entertaining and viral.",
        featuredImage: "/placeholder.svg",
        content: `# Educational Content Going Viral on YouTube

Educational creators are revolutionizing how we learn, making complex topics accessible and entertaining for millions of viewers.

## Science Explained Simply

Complex scientific concepts are being broken down into digestible, engaging content that anyone can understand.

## History Comes Alive

Historical events are being presented in compelling narratives that make the past feel relevant and exciting.

## Skill Development

Practical skills from cooking to coding are being taught effectively through well-produced video content.

## Conclusion

YouTube's educational content proves that learning can be both fun and viral, reaching audiences traditional education might miss.`,
        category: "Entertainment",
        status: "published",
        publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        viewCount: 11200,
        generatedBy: "claude",
        author: "AI Content Team",
        metaTitle: "Viral Educational Videos on YouTube",
        metaDescription: "Discover educational content that's going viral on YouTube. Learn while being entertained with these trending videos.",
        tags: ["education", "learning", "viral", "youtube"],
        relatedVideos: []
    },
    {
        title: "Comedy Sketches Taking Over Social Media",
        slug: "comedy-sketches-social-media",
        excerpt: "Laughter is universal, and these comedy sketches are proving it by going viral across all platforms, starting from YouTube.",
        featuredImage: "/placeholder.svg",
        content: `# Comedy Sketches Taking Over Social Media

Comedy creators are delivering content that resonates across cultures and demographics, creating viral moments that bring joy to millions.

## Relatable Humor

Sketches about everyday situations are connecting with audiences through shared experiences and observations.

## Creative Storytelling

Innovative formats and unexpected twists are keeping comedy fresh and engaging.

## Collaborative Content

Creators are teaming up to produce sketches that combine different styles and audiences.

## Conclusion

Comedy on YouTube continues to evolve, providing much-needed laughter and entertainment in our daily lives.`,
        category: "Entertainment",
        status: "draft",
        publishedAt: new Date(),
        viewCount: 0,
        generatedBy: "gpt4",
        author: "AI Content Team",
        metaTitle: "Viral Comedy Sketches on YouTube",
        metaDescription: "Laugh out loud with these comedy sketches taking over social media. The funniest viral videos on YouTube.",
        tags: ["comedy", "humor", "viral", "entertainment"],
        relatedVideos: []
    }
];

async function createSampleArticles() {
    try {
        console.log('🌱 Creating sample articles for CMS demo...\n');

        await dbConnect();
        console.log('✅ Connected to MongoDB\n');

        // Clear existing articles (optional - comment out if you want to keep existing)
        // await Article.deleteMany({});
        // console.log('🗑️  Cleared existing articles\n');

        // Insert sample articles
        const results = await Article.insertMany(sampleArticles);
        console.log(`✅ Created ${results.length} sample articles\n`);

        // Display summary
        console.log('📊 Sample Articles Summary:');
        console.log('─────────────────────────────────────────────────');

        const providers = { claude: 0, gpt4: 0, grok: 0 };
        const categories = {};
        let totalViews = 0;
        let published = 0;
        let drafts = 0;

        results.forEach(article => {
            providers[article.generatedBy as keyof typeof providers]++;
            categories[article.category] = (categories[article.category] || 0) + 1;
            totalViews += article.viewCount;
            if (article.status === 'published') published++;
            else drafts++;
        });

        console.log(`\n📝 Status:`);
        console.log(`   Published: ${published}`);
        console.log(`   Drafts: ${drafts}`);

        console.log(`\n🤖 AI Providers:`);
        console.log(`   Claude: ${providers.claude} articles`);
        console.log(`   GPT-4: ${providers.gpt4} articles`);
        console.log(`   Grok: ${providers.grok} articles`);

        console.log(`\n📂 Categories:`);
        Object.entries(categories).forEach(([cat, count]) => {
            console.log(`   ${cat}: ${count} articles`);
        });

        console.log(`\n👁️  Total Views: ${totalViews.toLocaleString()}`);
        console.log(`   Average: ${Math.round(totalViews / published)} views/article`);

        console.log('\n─────────────────────────────────────────────────');
        console.log('✅ Sample data created successfully!\n');

        console.log('🎯 Next Steps:');
        console.log('   1. Visit http://localhost:3000/admin');
        console.log('   2. Check analytics at /admin/analytics/content');
        console.log('   3. View recommendations widget');
        console.log('   4. Test content gap analysis\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error creating sample articles:', error);
        process.exit(1);
    }
}

createSampleArticles();
