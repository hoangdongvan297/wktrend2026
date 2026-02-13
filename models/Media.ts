
import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IMedia extends Document {
    filename: string;
    url: string;
    type: string;
    size: number;
    createdAt: Date;
}

const MediaSchema = new Schema<IMedia>(
    {
        filename: { type: String, required: true },
        url: { type: String, required: true },
        type: { type: String, required: true },
        size: { type: Number, required: true },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
);

const Media: Model<IMedia> = mongoose.models.Media || mongoose.model<IMedia>('Media', MediaSchema);

export default Media;
