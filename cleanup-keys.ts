
import mongoose, { Schema, Document } from 'mongoose';
import fs from 'fs';
import path from 'path';

// --- Read .env.local manually ---
function getEnvVar(key: string): string | undefined {
    try {
        const envPath = path.resolve(process.cwd(), '.env.local');
        if (fs.existsSync(envPath)) {
            const content = fs.readFileSync(envPath, 'utf-8');
            const lines = content.split('\n');
            for (const line of lines) {
                const parts = line.split('=');
                if (parts[0].trim() === key) {
                    return parts.slice(1).join('=').trim().replace(/"/g, '');
                }
            }
        }
    } catch (e) {
        console.error('Error reading .env.local', e);
    }
    return undefined;
}

const MONGODB_URI = getEnvVar('MONGODB_URI') || "mongodb://localhost:27017/trendzworld";

// --- Inline Model (Minimal) ---
interface IAPIKey extends Document {
    name: string;
    key: string;
    provider: string;
}

const APIKeySchema = new Schema<IAPIKey>(
    {
        name: { type: String, required: true },
        key: { type: String, required: true },
        provider: { type: String },
    },
    { strict: false } // flexible
);

const APIKey = mongoose.models.APIKey || mongoose.model<IAPIKey>('APIKey', APIKeySchema);

async function cleanKeys() {
    try {
        console.log('Connecting to DB...');
        await mongoose.connect(MONGODB_URI);

        console.log('Fetching all keys...');
        const keys = await APIKey.find({});
        console.log(`Found ${keys.length} keys.`);

        keys.forEach(k => {
            console.log(`- ID: ${k._id}, Name: "${k.name}", Provider: ${k.provider}`);
        });

        // Delete Demo Key
        const deletion = await APIKey.deleteMany({ name: 'Demo Key' });
        console.log(`Deleted ${deletion.deletedCount} keys with name "Demo Key".`);

        const deletionYT2 = await APIKey.deleteMany({ name: 'YTB_2' });
        console.log(`Deleted ${deletionYT2.deletedCount} keys with name "YTB_2".`);

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
}

cleanKeys();
