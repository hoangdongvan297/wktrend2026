import { scrapeForbesBillionaires } from './lib/scrapers/forbes-scraper.js';
import dbConnect from './lib/db/mongodb.js';
import Billionaire from './models/Billionaire.js';

async function test() {
    try {
        console.log('🧪 Testing Forbes Scraper...');
        const data = await scrapeForbesBillionaires();
        console.log(`✅ Scraped ${data.length} billionaires`);

        if (data.length > 0) {
            console.log('First billionaire:', data[0]);

            await dbConnect();
            console.log('✅ Connected to MongoDB');

            // Try saving one
            const sample = data[0];
            await Billionaire.findOneAndUpdate(
                { name: sample.name },
                { $set: { ...sample, lastUpdated: new Date() } },
                { upsert: true, new: true }
            );
            console.log('✅ Sample saved successfully');
        }
    } catch (e) {
        console.error('❌ Test failed:', e);
    } finally {
        process.exit();
    }
}

test();
