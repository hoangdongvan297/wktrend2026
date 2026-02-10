import mongoose, { Schema, Document } from 'mongoose';

export interface IAPIKey extends Document {
    name: string;
    key: string;
    provider: 'youtube' | 'openai' | 'anthropic' | 'xai' | 'tiktok' | 'spotify' | 'rapidapi' | 'apple-music';
    quotaUsed: number;
    quotaLimit: number;
    isActive: boolean;
    lastUsed?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const APIKeySchema = new Schema<IAPIKey>(
    {
        name: { type: String, required: true },
        key: { type: String, required: true, unique: true },
        provider: {
            type: String,
            enum: ['youtube', 'openai', 'anthropic', 'xai', 'tiktok', 'spotify', 'rapidapi', 'apple-music'],
            default: 'youtube'
        },
        quotaUsed: { type: Number, default: 0 },
        quotaLimit: { type: Number, default: 10000 },
        isActive: { type: Boolean, default: true },
        lastUsed: { type: Date },
    },
    {
        timestamps: true,
    }
);

export default mongoose.models.APIKey || mongoose.model<IAPIKey>('APIKey', APIKeySchema);
