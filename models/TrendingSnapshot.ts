import mongoose, { Schema, Model, Document } from 'mongoose';

/**
 * TrendingSnapshot Model - Daily snapshot of trending videos
 * Used for Time Machine feature
 */

export interface IVideoSnapshot {
    videoId: string;
    rank: number;
    viewCount: number;
    velocityScore: number;
    title: string;
    thumbnail: string;
    channelTitle: string;
}

export interface ITrendingSnapshot extends Document {
    date: Date;
    regionCode: string;
    categoryId?: string;
    videos: IVideoSnapshot[];

    // Metadata
    totalVideos: number;
    scrapedAt: Date;

    // Timestamps
    createdAt: Date;
    updatedAt: Date;
}

const VideoSnapshotSchema = new Schema<IVideoSnapshot>(
    {
        videoId: {
            type: String,
            required: true,
        },
        rank: {
            type: Number,
            required: true,
        },
        viewCount: {
            type: Number,
            required: true,
        },
        velocityScore: {
            type: Number,
            default: 0,
        },
        title: {
            type: String,
            required: true,
        },
        thumbnail: {
            type: String,
            required: true,
        },
        channelTitle: {
            type: String,
            required: true,
        },
    },
    { _id: false }
);

const TrendingSnapshotSchema = new Schema<ITrendingSnapshot>(
    {
        date: {
            type: Date,
            required: true,
            index: true,
        },
        regionCode: {
            type: String,
            required: true,
            index: true,
        },
        categoryId: {
            type: String,
            index: true,
        },
        videos: {
            type: [VideoSnapshotSchema],
            required: true,
        },
        totalVideos: {
            type: Number,
            required: true,
        },
        scrapedAt: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
    }
);

// Compound indexes
TrendingSnapshotSchema.index({ date: -1, regionCode: 1 });
TrendingSnapshotSchema.index({ regionCode: 1, categoryId: 1, date: -1 });

// Ensure unique snapshot per date/region/category
TrendingSnapshotSchema.index(
    { date: 1, regionCode: 1, categoryId: 1 },
    { unique: true }
);

const TrendingSnapshot: Model<ITrendingSnapshot> =
    mongoose.models.TrendingSnapshot ||
    mongoose.model<ITrendingSnapshot>('TrendingSnapshot', TrendingSnapshotSchema);

export default TrendingSnapshot;
