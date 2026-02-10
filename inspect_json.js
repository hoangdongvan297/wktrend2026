const fs = require('fs');
const cheerio = require('cheerio');

const html = fs.readFileSync('h:\\Trending2026\\trendzworld\\debug_apple.html', 'utf8');
const $ = cheerio.load(html);

const jsonLdScript = $('script[type="application/ld+json"][id="schema:music-playlist"]');

if (jsonLdScript.length > 0) {
    try {
        const data = JSON.parse(jsonLdScript.html() || '{}');
        if (data.track && Array.isArray(data.track) && data.track.length > 0) {
            const track = data.track[0];
            console.log('Track Keys:', Object.keys(track));
            // Check potential artist fields
            console.log('byArtist:', track.byArtist);
            console.log('performer:', track.performer);
            console.log('author:', track.author);
            console.log('creator:', track.creator);

            // Search the whole JSON string for a common artist name if possible
            // Let's just print the full track JSON but compact
            console.log('Full Track 0:', JSON.stringify(track));
        }
    } catch (e) {
        console.error('Error:', e);
    }
}
