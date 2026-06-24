/**
 * Direct Test - OpenRouter API Key
 * Checks whether an active OpenRouter key is available in the database.
 */

const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/trendzworld';

const APIKeySchema = new mongoose.Schema({
    provider: String,
    key: String,
    isActive: Boolean,
    createdAt: Date
});

const APIKey = mongoose.models.APIKey || mongoose.model('APIKey', APIKeySchema);

async function testAPIKeyFetch() {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB');

        console.log('Searching for OpenRouter API key...');
        const dbKey = await APIKey.findOne({
            provider: 'openrouter',
            isActive: true
        }).sort({ createdAt: -1 });

        if (dbKey) {
            console.log('Found OpenRouter API key in database');
            console.log('   Provider:', dbKey.provider);
            console.log('   Key length:', dbKey.key?.length);
            console.log('   Key preview:', dbKey.key?.substring(0, 20) + '...');
            console.log('   Is Active:', dbKey.isActive);
            console.log('   Created:', dbKey.createdAt);
        } else {
            console.log('No OpenRouter API key found in database');
            console.log('   Checking all API keys...');
            const allKeys = await APIKey.find({});
            console.log(`   Total keys in database: ${allKeys.length}`);
            allKeys.forEach((key, index) => {
                console.log(`   ${index + 1}. Provider: ${key.provider}, Active: ${key.isActive}`);
            });
        }

        await mongoose.disconnect();
        console.log('Test complete');
    } catch (error) {
        console.error('Error:', error.message);
        console.error(error.stack);
        process.exit(1);
    }
}

testAPIKeyFetch();
