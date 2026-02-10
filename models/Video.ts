import mongoose, { Schema, Model, Document } from 'mongoose';

/**
 * Video Model - Stores trending video data
 */

export interface IVideo extends Document {
    videoId: string;
    title: string;
    description: string;
    channelTitle: string;
    channelId: string;
    thumbnail: {
        default: string;
        medium: string;
        high: string;
        maxres?: string;
    };

    // Statistics
    viewCount: number;
    likeCount: number;
    commentCount: number;

    // Metadata
    publishedAt: Date;
    duration: string;
    categoryId: string;
    tags: string[];

    // Trending Data
    trendingRank: number;
    regionCode: string;
    scrapedAt: Date;

    // Analytics
    velocityScore: number;
    previousViewCount?: number;
    lastChecked: Date;

    // Timestamps
    createdAt: Date;
    updatedAt: Date;
}

const VideoSchema = new Schema<IVideo>(
    {
        videoId: {
            type: String,
            required: true,
            index: true,
        },
        title: {
            type: String,
            required: true,
        },
        description: {
            type: String,
            default: '',
        },
        channelTitle: {
            type: String,
            required: true,
        },
        channelId: {
            type: String,
            required: true,
            index: true,
        },
        thumbnail: {
            default: { type: String, required: true },
            medium: { type: String, required: true },
            high: { type: String, required: true },
            maxres: String,
        },
        viewCount: {
            type: Number,
            default: 0,
            index: true,
        },
        likeCount: {
            type: Number,
            default: 0,
        },
        commentCount: {
            type: Number,
            default: 0,
        },
        publishedAt: {
            type: Date,
            required: true,
        },
        duration: {
            type: String,
            required: true,
        },
        categoryId: {
            type: String,
            required: true,
            index: true,
        },
        tags: {
            type: [String],
            default: [],
        },
        trendingRank: {
            type: Number,
            required: true,
            index: true,
        },
        regionCode: {
            type: String,
            required: true,
            index: true,
        },
        scrapedAt: {
            type: Date,
            default: Date.now,
            index: true,
        },
        velocityScore: {
            type: Number,
            default: 0,
            index: true,
        },
        previousViewCount: {
            type: Number,
        },
        lastChecked: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
    }
);

// Compound indexes for efficient queries
VideoSchema.index({ regionCode: 1, scrapedAt: -1 });
VideoSchema.index({ regionCode: 1, trendingRank: 1 });
VideoSchema.index({ regionCode: 1, categoryId: 1, scrapedAt: -1 });
VideoSchema.index({ velocityScore: -1, scrapedAt: -1 });
VideoSchema.index({ videoId: 1, regionCode: 1, scrapedAt: -1 });

// Ensure unique video per region per scrape time
VideoSchema.index(
    { videoId: 1, regionCode: 1, scrapedAt: 1 },
    { unique: true }
);

const Video: Model<IVideo> = mongoose.models.Video || mongoose.model<IVideo>('Video', VideoSchema);

export default Video;
