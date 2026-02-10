/**
 * Verify Blog Page is serving articles correctly
 */

async function verifyBlogPage() {
    try {
        console.log('🔍 Verifying blog page at http://localhost:3001/blog\n');

        const response = await fetch('http://localhost:3001/blog');

        if (!response.ok) {
            console.error(`❌ HTTP Error: ${response.status} ${response.statusText}`);
            return;
        }

        const html = await response.text();

        // Check for article titles in HTML
        const sampleTitles = [
            'Top 10 Viral Videos Taking Over YouTube Right Now',
            'Music Videos Breaking Records',
            'Gaming Trending Videos',
            'Sports Highlights',
            'Tech Reviews',
            'Breaking News',
            'Educational Content',
            'Comedy Sketches'
        ];

        let foundCount = 0;
        const foundArticles: string[] = [];

        for (const title of sampleTitles) {
            if (html.includes(title)) {
                foundCount++;
                foundArticles.push(title);
            }
        }

        console.log('📊 Verification Results:');
        console.log('─────────────────────────────────────────');
        console.log(`✅ Found ${foundCount}/8 sample articles in HTML`);
        console.log('');

        if (foundCount > 0) {
            console.log('📝 Articles Found:');
            foundArticles.forEach((title, i) => {
                console.log(`   ${i + 1}. ${title}`);
            });
        }

        // Check for "No articles found" message
        if (html.includes('No articles found')) {
            console.log('\n⚠️  WARNING: "No articles found" message detected!');
            console.log('   This means the page is not fetching articles correctly.');
        }

        // Check for featured article section
        if (html.includes('Featured Insight')) {
            console.log('\n✅ Featured article section present');
        }

        // Check for recent articles section
        if (html.includes('Recent Articles')) {
            console.log('✅ Recent articles section present');
        }

        console.log('─────────────────────────────────────────');

        if (foundCount >= 5) {
            console.log('\n🎉 SUCCESS! Blog page is displaying articles correctly!');
            console.log('   Visit http://localhost:3001/blog to see them.');
        } else if (foundCount > 0) {
            console.log('\n⚠️  PARTIAL: Some articles found, but not all.');
            console.log('   Cache may still be clearing. Try refreshing the page.');
        } else {
            console.log('\n❌ FAILED: No sample articles found in HTML.');
            console.log('   The cache may not have cleared yet.');
            console.log('   Try: Hard refresh browser (Ctrl+Shift+R)');
        }

    } catch (error: any) {
        console.error('❌ Error verifying blog page:', error.message);
        console.log('\nMake sure dev server is running on port 3001');
    }
}

// Wait a bit for server to be ready
setTimeout(() => {
    verifyBlogPage();
}, 2000);
