const dbConnect = require('./lib/db/mongodb').default;
const BillionaireModel = require('./models/Billionaire').default;
const { scrapeForbesBillionaires } = require('./lib/scrapers/forbes-scraper');

async function diagnose() {
    console.log('🧪 Starting Billionaire Diagnosis...');
    try {
        await dbConnect();
        console.log('✅ Connected to MongoDB');

        const count = await BillionaireModel.countDocuments();
        console.log(`📊 Current billionaires in DB: ${count}`);

        if (count === 0) {
            console.log('🚀 DB is empty. Attempting a manual scrape...');
            const data = await scrapeForbesBillionaires();
            console.log(`📥 Scraped ${data.length} billionaires from Forbes`);

            if (data.length > 0) {
                console.log('💾 Inserting into DB...');
                const ops = data.map(b => ({
                    updateOne: {
                        filter: { name: b.name },
                        update: { $set: { ...b, lastUpdated: new Date() } },
                        upsert: true
                    }
                }));
                await BillionaireModel.bulkWrite(ops);
                console.log('✅ Data inserted successfully');
            }
        }
    } catch (err) {
        console.error('❌ Diagnosis failed:', err);
    } finally {
        process.exit();
    }
}

diagnose();
