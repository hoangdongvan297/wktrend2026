/**
 * Test Anthropic SDK with Database API Key
 */

const mongoose = require('mongoose');
const Anthropic = require('@anthropic-ai/sdk').default;

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/trendzworld';

const APIKeySchema = new mongoose.Schema({
    provider: String,
    key: String,
    isActive: Boolean,
    createdAt: Date
});

const APIKey = mongoose.models.APIKey || mongoose.model('APIKey', APIKeySchema);

async function testAnthropicSDK() {
    try {
        console.log('🔌 Connecting to MongoDB...');
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected');

        console.log('🔍 Fetching Anthropic API key...');
        const dbKey = await APIKey.findOne({
            provider: 'anthropic',
            isActive: true
        }).sort({ createdAt: -1 });

        if (!dbKey) {
            throw new Error('No Anthropic API key found');
        }

        console.log('✅ API key found');
        console.log('🤖 Creating Anthropic client...');

        const client = new Anthropic({
            apiKey: dbKey.key
        });

        console.log('✅ Client created');
        console.log('📝 Testing with a simple message...');

        const message = await client.messages.create({
            model: 'claude-3-5-sonnet-latest',
            max_tokens: 100,
            messages: [{
                role: 'user',
                content: 'Say "Hello World" and nothing else.'
            }]
        });

        console.log('✅ SUCCESS! Anthropic API is working!');
        console.log('📄 Response:', message.content[0].text);

        await mongoose.disconnect();
        console.log('✅ Test complete - Anthropic SDK works perfectly!');
    } catch (error) {
        console.error('❌ Error:', error.message);
        if (error.status) {
            console.error('   Status:', error.status);
        }
        if (error.error) {
            console.error('   Error details:', JSON.stringify(error.error, null, 2));
        }
        console.error('   Stack:', error.stack);
        process.exit(1);
    }
}

testAnthropicSDK();
