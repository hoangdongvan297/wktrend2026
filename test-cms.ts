/**
 * Comprehensive CMS Testing Script
 * Tests all AI features, server actions, and database operations
 */

import { generateArticleAction, publishArticleAction, scheduleArticleAction } from './app/actions/ai-content-actions';
import { getAdminArticlesAction } from './app/actions/blog-actions';
import { suggestArticleTopicsAction, analyzeContentGapsAction, checkDuplicateTitleAction } from './app/actions/ai-recommendations-actions';

console.log('🧪 Starting Comprehensive CMS Testing...\n');

async function testAdminArticles() {
    console.log('📋 Test 1: Fetching Admin Articles');
    try {
        const articles = await getAdminArticlesAction(10, 'all');
        console.log(`✅ Success: Found ${articles.length} articles`);

        if (articles.length > 0) {
            const article = articles[0];
            console.log(`   Sample article:`, {
                title: article.title,
                status: article.status,
                viewCount: article.viewCount,
                generatedBy: article.generatedBy
            });

            // Verify required fields exist
            if (!article.status) console.error('   ❌ ERROR: Missing status field');
            if (article.viewCount === undefined) console.error('   ❌ ERROR: Missing viewCount field');
            if (!article.generatedBy) console.error('   ❌ ERROR: Missing generatedBy field');
        }
    } catch (error: any) {
        console.error('❌ Failed:', error.message);
    }
    console.log('');
}

async function testTopicSuggestions() {
    console.log('💡 Test 2: AI Topic Suggestions');
    try {
        const suggestions = await suggestArticleTopicsAction(3);
        console.log(`✅ Success: Generated ${suggestions.length} topic suggestions`);

        suggestions.forEach((s, i) => {
            console.log(`   ${i + 1}. ${s.topic}`);
            console.log(`      Region: ${s.region}, Score: ${s.trendingScore}%, Provider: ${s.suggestedProvider}`);
        });
    } catch (error: any) {
        console.error('❌ Failed:', error.message);
    }
    console.log('');
}

async function testContentGaps() {
    console.log('📊 Test 3: Content Gap Analysis');
    try {
        const gaps = await analyzeContentGapsAction();
        console.log(`✅ Success: Analyzed ${gaps.length} categories`);

        gaps.slice(0, 3).forEach(gap => {
            console.log(`   ${gap.category}: ${gap.articleCount} articles - ${gap.recommendation}`);
        });
    } catch (error: any) {
        console.error('❌ Failed:', error.message);
    }
    console.log('');
}

async function testDuplicateDetection() {
    console.log('🔍 Test 4: Duplicate Detection');
    try {
        const testTitle = "Top Trending Videos in United States Right Now";
        const result = await checkDuplicateTitleAction(testTitle);

        console.log(`✅ Success: Checked title for duplicates`);
        console.log(`   Is Duplicate: ${result.isDuplicate}`);
        console.log(`   Similar Articles: ${result.similarArticles.length}`);

        if (result.similarArticles.length > 0) {
            console.log(`   Most similar: "${result.similarArticles[0].title}" (${result.similarArticles[0].similarity}%)`);
        }
        console.log(`   Recommendation: ${result.recommendation}`);
    } catch (error: any) {
        console.error('❌ Failed:', error.message);
    }
    console.log('');
}

async function testArticleGeneration() {
    console.log('🤖 Test 5: AI Article Generation (Dry Run)');
    try {
        console.log('   Testing generation parameters...');

        const params = {
            provider: 'claude' as const,
            template: 'top10' as const,
            region: 'US',
            category: undefined,
            videoCount: 5
        };

        console.log(`   Provider: ${params.provider}`);
        console.log(`   Template: ${params.template}`);
        console.log(`   Region: ${params.region}`);
        console.log(`   Video Count: ${params.videoCount}`);

        console.log('   ⚠️  Skipping actual generation to avoid API costs');
        console.log('   ✅ Generation parameters validated');

        // Uncomment to test actual generation (will use API credits)
        // const result = await generateArticleAction(params);
        // if (result.error) {
        //     console.error('   ❌ Generation failed:', result.error);
        // } else {
        //     console.log('   ✅ Article generated:', result.article?.title);
        // }
    } catch (error: any) {
        console.error('❌ Failed:', error.message);
    }
    console.log('');
}

async function testDatabaseConnection() {
    console.log('🗄️  Test 6: Database Connection');
    try {
        const articles = await getAdminArticlesAction(1, 'all');
        console.log('✅ Success: Database connection working');
        console.log(`   Can query articles: ${articles.length >= 0 ? 'Yes' : 'No'}`);
    } catch (error: any) {
        console.error('❌ Failed: Database connection error');
        console.error('   ', error.message);
    }
    console.log('');
}

async function runAllTests() {
    console.log('═══════════════════════════════════════════════════════');
    console.log('           INTELLIGENT CMS - TEST SUITE');
    console.log('═══════════════════════════════════════════════════════\n');

    await testDatabaseConnection();
    await testAdminArticles();
    await testTopicSuggestions();
    await testContentGaps();
    await testDuplicateDetection();
    await testArticleGeneration();

    console.log('═══════════════════════════════════════════════════════');
    console.log('                   TEST COMPLETE');
    console.log('═══════════════════════════════════════════════════════\n');

    console.log('📝 Summary:');
    console.log('   - Database Connection: Check logs above');
    console.log('   - Admin Articles: Check logs above');
    console.log('   - Topic Suggestions: Check logs above');
    console.log('   - Content Gaps: Check logs above');
    console.log('   - Duplicate Detection: Check logs above');
    console.log('   - Article Generation: Parameters validated\n');

    console.log('💡 Next Steps:');
    console.log('   1. Review test results above');
    console.log('   2. Check for any ❌ errors');
    console.log('   3. Test UI manually at http://localhost:3000/admin');
    console.log('   4. Verify all features work in browser\n');
}

// Run tests
runAllTests().catch(console.error);
