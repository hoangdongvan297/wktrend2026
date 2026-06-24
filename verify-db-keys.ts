
import mongoose, { Schema, Document } from 'mongoose';

const MONGODB_URI = 'mongodb://127.0.0.1:27017/trendzworld';

// Inline Schema Definition
interface IAPIKey extends Document {
    name: string;
    key: string;
    provider: 'youtube' | 'openrouter' | 'tiktok' | 'spotify' | 'rapidapi' | 'apple-music';
    quotaUsed: number;
    quotaLimit: number;
    isActive: boolean;
}

const APIKeySchema = new Schema<IAPIKey>(
    {
        name: { type: String, required: true },
        key: { type: String, required: true },
        provider: { type: String, default: 'youtube' },
        quotaUsed: { type: Number, default: 0 },
        quotaLimit: { type: Number, default: 10000 },
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
);

// Use existing model if available to avoid overwrite error, or create new
const APIKey = mongoose.models.APIKey || mongoose.model<IAPIKey>('APIKey', APIKeySchema);

async function verifyKeys() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        const keys = await APIKey.find({});
        console.log(`Found ${keys.length} total keys in DB.`);

        const youtubeKeys = keys.filter(k => k.provider === 'youtube');
        console.log(`Found ${youtubeKeys.length} YouTube keys.`);

        youtubeKeys.forEach(k => {
            console.log(`- Name: ${k.name}`);
            console.log(`  Key: ${k.key.substring(0, 10)}... (Length: ${k.key.length})`);
            console.log(`  Active: ${k.isActive}`);
            console.log(`  Provider: ${k.provider}`);
            console.log(`  Quota: ${k.quotaUsed}/${k.quotaLimit}`);
        });

    } catch (error) {
        console.error('❌ Error verifying keys:', error);
    } finally {
        await mongoose.disconnect();
    }
}

verifyKeys();
