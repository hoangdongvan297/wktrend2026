
const urls = [
    'http://localhost:3000/',
    'http://localhost:3000/billionaires',
    'http://localhost:3000/apple-music',
    'http://localhost:3000/tiktok',
    'http://localhost:3000/spotify',
    'http://localhost:3000/blog'
];

async function verifyTitles() {
    console.log('🔍 Verifying SEO Titles...');

    for (const url of urls) {
        try {
            const res = await fetch(url);
            if (!res.ok) {
                console.error(`❌ Failed to fetch ${url}: ${res.status} ${res.statusText}`);
                continue;
            }
            const html = await res.text();

            // Extract Title
            const titleMatch = html.match(/<title>(.*?)<\/title>/);
            const title = titleMatch ? titleMatch[1] : 'NO TITLE FOUND';

            // Extract Meta Description
            const descMatch = html.match(/<meta name="description" content="(.*?)"/);
            const desc = descMatch ? descMatch[1] : 'NO DESCRIPTION FOUND';

            console.log(`\n📄 URL: ${url}`);
            console.log(`   Title: ${title}`);
            console.log(`   Desc:  ${desc.substring(0, 80)}...`);

        } catch (error) {
            console.error(`❌ Error fetching ${url}:`, error.message);
        }
    }
}

verifyTitles();
