import mongoose from 'mongoose';

const VideoCacheDetailsSchema = new mongoose.Schema({
    // YouTube Video ID (Primary key)
    videoId: {
        type: String,
        required: true,
        unique: true,
        index: true
    },

    // Video Details (cached from YouTube API)
    title: {
        type: String,
        required: true,
        index: true
    },
    description: {
        type: String,
        default: ''
    },
    thumbnail: {
        type: String,
        default: ''
    },

    // Channel Information
    channelTitle: {
        type: String,
        required: true,
        index: true
    },
    channelId: {
        type: String,
        default: ''
    },
    channelAvatar: {
        type: String,
        default: ''
    },
    subscriberCount: {
        type: String,
        default: '0'
    },

    // Video Statistics
    viewCount: {
        type: Number,
        default: 0,
        index: true
    },
    likeCount: {
        type: Number,
        default: 0
    },
    commentCount: {
        type: Number,
        default: 0
    },

    // Video Metadata
    publishedAt: {
        type: Date,
        required: true
    },
    duration: {
        type: String,
        default: '00:00'
    },
    categoryId: {
        type: String,
        default: '0'
    },
    tags: {
        type: [String],
        default: []
    },

    // Cache Metadata
    cachedAt: {
        type: Date,
        required: true,
        default: Date.now,
        index: true
    },
    lastRefreshedAt: {
        type: Date,
        default: Date.now
    },
    cacheExpiresAt: {
        type: Date,
        required: true,
        index: true,
        default: () => new Date(Date.now() + 24 * 60 * 60 * 1000) // 24h TTL
    },
    refreshCount: {
        type: Number,
        default: 0
    },

    // Trending Metadata (updated frequently without full API fetch)
    isTrending: {
        type: Boolean,
        default: false,
        index: true
    },
    currentTrendingRank: {
        type: Number,
        index: true
    },
    currentRegion: {
        type: String,
        index: true
    },
    lastSeenTrending: {
        type: Date,
        index: true
    },
    trendingRegions: {
        type: [String],
        default: []
    }
}, {
    timestamps: true // Adds createdAt and updatedAt
});

// Compound indexes for common queries
VideoCacheDetailsSchema.index({ isTrending: 1, lastSeenTrending: -1 });
VideoCacheDetailsSchema.index({ currentRegion: 1, currentTrendingRank: 1 });
VideoCacheDetailsSchema.index({ cacheExpiresAt: 1, lastRefreshedAt: 1 });

// Methods
VideoCacheDetailsSchema.methods.isExpired = function () {
    return this.cacheExpiresAt < new Date();
};

VideoCacheDetailsSchema.methods.needsRefresh = function () {
    // Needs refresh if expired OR if trending and not refreshed in 6 hours
    const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000);
    return this.isExpired() || (this.isTrending && this.lastRefreshedAt < sixHoursAgo);
};

VideoCacheDetailsSchema.methods.markAsNotTrending = function () {
    this.isTrending = false;
    this.currentTrendingRank = undefined;
    this.currentRegion = undefined;
};

export default mongoose.models.VideoCacheDetails || mongoose.model('VideoCacheDetails', VideoCacheDetailsSchema);
