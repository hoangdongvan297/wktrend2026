import mongoose, { Schema, Document } from 'mongoose';

export interface ISetting extends Document {
    key: string;
    value: any;
    description?: string;
    group: 'general' | 'appearance' | 'seo' | 'social' | 'api' | 'ads';
    createdAt: Date;
    updatedAt: Date;
}

const SettingSchema = new Schema<ISetting>(
    {
        key: { type: String, required: true, unique: true },
        value: { type: Schema.Types.Mixed, required: true },
        description: { type: String },
        group: {
            type: String,
            enum: ['general', 'appearance', 'seo', 'social', 'system', 'security', 'api', 'ads'],
            default: 'general'
        },
    },
    {
        timestamps: true,
    }
);

export default mongoose.models.Setting || mongoose.model<ISetting>('Setting', SettingSchema);
