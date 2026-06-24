import { google, youtube_v3 } from 'googleapis';
import dbConnect from './db/mongodb';
import APIKey, { IAPIKey } from '@/models/APIKey';
import fs from 'fs';
import path from 'path';

/**
 * YouTube API Manager with automatic key rotation
 * Handles quota limits and switches between multiple API keys
 */

class YouTubeAPIManager {
    private currentKeyIndex: number = 0;
    private readonly DAILY_QUOTA_LIMIT = 10000;
    private initialized: boolean = false;
    private initializedAt: number = 0;
    private readonly KEY_TTL_MS = 60 * 1000; // Re-read keys from DB at most once per minute
    private dbKeys: IAPIKey[] = [];

    constructor() {
    }

    /**
     * Initialize keys from database or file.
     * Keys are refreshed every KEY_TTL_MS so that adding/removing keys in the
     * admin panel takes effect without restarting the server.
     */
    private async ensureInitialized() {
        if (this.initialized && (Date.now() - this.initializedAt) < this.KEY_TTL_MS) return;

        // Reset before refreshing so removed/deactivated keys are dropped
        this.dbKeys = [];

        try {
            await dbConnect();

            // Try fetch keys from DB
            const keys = await APIKey.find({
                provider: 'youtube',
                isActive: true
            }).sort({ createdAt: -1 }); // Use newest keys first

            this.dbKeys = keys;

            // If DB has no keys, try JSON fallback
            if (this.dbKeys.length === 0) {
                console.warn('⚠️ DB connected but no keys found, trying JSON fallback');
                throw new Error('No keys in DB');
            }

        } catch (error) {
            console.warn('DB Connection failed or no keys, trying JSON fallback');

            // Fallback to JSON file
            try {
                const dataFile = path.join(process.cwd(), 'data', 'api-keys.json');
                if (fs.existsSync(dataFile)) {
                    const data = fs.readFileSync(dataFile, 'utf-8');
                    const jsonKeys = JSON.parse(data);
                    this.dbKeys = jsonKeys.filter((k: any) => k.provider === 'youtube' && k.isActive) as any[];
                }
            } catch (fsError) {
                console.error('FS Fallback failed:', fsError);
            }
        }

        // Final Fallback to env vars if still empty
        if (this.dbKeys.length === 0) {
            console.log('⚠️ DB/File empty, checking env vars...');
            const envKeys = [
                process.env.YOUTUBE_API_KEY_1,
                process.env.YOUTUBE_API_KEY_2,
                process.env.YOUTUBE_API_KEY_3,
            ].filter(Boolean) as string[];

            if (envKeys.length > 0) {
                console.warn(`⚠️ No keys in DB/File, using ${envKeys.length} env vars/fallback keys`);
                this.dbKeys = envKeys.map(k => ({
                    key: k,
                    quotaUsed: 0,
                    isActive: true,
                    lastReset: new Date()
                } as any));
            }
        }

        // Guard against a stale rotation index after the key set shrank
        if (this.currentKeyIndex >= this.dbKeys.length) {
            this.currentKeyIndex = 0;
        }

        this.initialized = true;
        this.initializedAt = Date.now();
        console.log(`✅ Initialized ${this.dbKeys.length} YouTube API key(s). Source: ${this.dbKeys.length > 0 ? (this.dbKeys[0] as any)._id ? 'DB/File' : 'Env Vars' : 'NONE'}`);
        if (this.dbKeys.length > 0) console.log(`Active Key (masked): ${this.dbKeys[0].key.substring(0, 8)}...`);
    }

    /**
     * Get current active API key
     */
    private async getCurrentKey(): Promise<string> {
        await this.ensureInitialized();

        if (this.dbKeys.length === 0) {
            throw new Error('No YouTube API keys configured');
        }

        let attempts = 0;
        while (attempts < this.dbKeys.length) {
            const currentKey = this.dbKeys[this.currentKeyIndex];

            // Check if quota exceeded
            if (currentKey.isActive && (currentKey.quotaUsed < (currentKey.quotaLimit || this.DAILY_QUOTA_LIMIT))) {
                return currentKey.key;
            }

            this.currentKeyIndex = (this.currentKeyIndex + 1) % this.dbKeys.length;
            attempts++;
        }

        throw new Error('All API keys have exceeded their daily quota or are inactive');
    }

    /**
     * Update quota usage (Async/Fire-and-forget logic)
     */
    private async trackQuotaUsage(cost: number) {
        if (this.dbKeys.length === 0) return;

        try {
            const currentKey = this.dbKeys[this.currentKeyIndex];

            // Update in-memory
            currentKey.quotaUsed = (currentKey.quotaUsed || 0) + cost;
            currentKey.lastUsed = new Date();

            // Try DB update
            if ((currentKey as any)._id) {
                try {
                    // Try DB first
                    await APIKey.findByIdAndUpdate((currentKey as any)._id, {
                        $inc: { quotaUsed: cost },
                        lastUsed: new Date()
                    });
                } catch (e) {
                    // Fail silently for DB, update file if it's a file-based key (string ID usually timestamp)
                    // Implementation simplified to just in-memory tracking for fallback scenarios
                    // to avoid heavy file I/O on every request
                }
            }
        } catch (e) {
            console.error('Error tracking quota:', e);
        }
    }

    /**
     * Get YouTube client instance
     */
    private async getYouTubeClient(): Promise<youtube_v3.Youtube> {
        const apiKey = await this.getCurrentKey();
        return google.youtube({
            version: 'v3',
            auth: apiKey,
        });
    }

    /**
     * Fetch trending videos
     */
    async getTrendingVideos(
        regionCode: string,
        maxResults: number = 50,
        categoryId?: string
    ): Promise<youtube_v3.Schema$Video[]> {
        try {
            const youtube = await this.getYouTubeClient();
            let allVideos: youtube_v3.Schema$Video[] = [];
            let nextPageToken: string | undefined = undefined;

            do {
                // Determine how many to fetch in this batch (max 50)
                const batchSize = Math.min(50, maxResults - allVideos.length);
                if (batchSize <= 0) break;

                const response: any = await youtube.videos.list({
                    part: ['snippet', 'statistics', 'contentDetails'],
                    chart: 'mostPopular',
                    regionCode,
                    maxResults: batchSize,
                    videoCategoryId: categoryId,
                    pageToken: nextPageToken,
                });

                this.trackQuotaUsage(1);

                const items = response.data.items || [];
                if (items.length === 0) break;

                allVideos = [...allVideos, ...items];
                nextPageToken = response.data.nextPageToken || undefined;

            } while (nextPageToken && allVideos.length < maxResults);

            return allVideos;
        } catch (error: any) {
            console.error(`❌ API Error (Region: ${regionCode}, Category: ${categoryId}):`, error.message);
            if (error.response) {
                console.error('Error Status:', error.response.status);
                // Rotate on 400 (Bad Request - Invalid Key) OR 403 (Quota/Forbidden)
                // Also rotate if we receive 403 but message doesn't strictly say quota (sometimes google is vague)
                if (error.response.status === 400 || error.response.status === 403) {
                    console.warn(`❌ API Key Failed (${error.response.status}), rotating to next key...`);
                    await this.rotateKey();
                    return this.getTrendingVideos(regionCode, maxResults, categoryId);
                }
            }
            throw error;
        }
    }

    /**
     * Get video details
     */
    /**
     * Get video details
     */
    async getVideoDetails(videoIds: string[]): Promise<youtube_v3.Schema$Video[]> {
        try {
            const youtube = await this.getYouTubeClient();

            // Chunking request to 50 items per call
            const uniqueIds = [...new Set(videoIds)];
            let allVideos: youtube_v3.Schema$Video[] = [];

            for (let i = 0; i < uniqueIds.length; i += 50) {
                const chunk = uniqueIds.slice(i, i + 50);
                const response: any = await youtube.videos.list({
                    part: ['snippet', 'statistics', 'contentDetails'],
                    id: chunk,
                });

                this.trackQuotaUsage(1);
                allVideos = [...allVideos, ...(response.data.items || [])];
            }

            return allVideos;
        } catch (error: any) {
            console.error('Video Details API Error:', error);
            if (error.code === 403 && error.message?.includes('quota')) {
                await this.rotateKey();
                return this.getVideoDetails(videoIds);
            }
            throw error;
        }
    }

    /**
     * Search videos
     */
    async searchVideos(
        query: string,
        maxResults: number = 25,
        regionCode?: string,
        categoryId?: string,
        publishedAfter?: string
    ): Promise<youtube_v3.Schema$SearchResult[]> {
        try {
            const youtube = await this.getYouTubeClient();
            let allItems: youtube_v3.Schema$SearchResult[] = [];
            let nextPageToken: string | undefined = undefined;

            do {
                const batchSize = Math.min(50, maxResults - allItems.length);
                if (batchSize <= 0) break;

                // Debug Search API Params
                // console.log(`🔎 Searching: q=${query} type=video cat=${categoryId} region=${regionCode} max=${batchSize}`);

                const response: any = await youtube.search.list({
                    part: ['snippet'],
                    q: query,
                    type: ['video'],
                    maxResults: batchSize,
                    regionCode,
                    videoCategoryId: categoryId,
                    publishedAfter: publishedAfter,
                    order: 'viewCount',
                    pageToken: nextPageToken,
                });

                this.trackQuotaUsage(100);

                const items = response.data.items || [];
                if (items.length === 0) break;

                allItems = [...allItems, ...items];
                nextPageToken = response.data.nextPageToken || undefined;

            } while (nextPageToken && allItems.length < maxResults);

            return allItems;
        } catch (error: any) {
            console.error('Search API Error:', error);
            if (error.code === 403 && error.message?.includes('quota')) {
                await this.rotateKey();
                return this.searchVideos(query, maxResults, regionCode, categoryId, publishedAfter);
            }
            throw error;
        }
    }

    /**
     * Get channel details (cached wrapper usually calls this)
     */
    async getChannelDetails(channelIds: string[]): Promise<youtube_v3.Schema$Channel[]> {
        try {
            const youtube = await this.getYouTubeClient();

            // Channel API limit is 50 per request
            // We need to chunk if > 50
            const uniqueIds = [...new Set(channelIds)];
            let allChannels: youtube_v3.Schema$Channel[] = [];

            for (let i = 0; i < uniqueIds.length; i += 50) {
                const chunk = uniqueIds.slice(i, i + 50);
                const response: any = await youtube.channels.list({
                    part: ['snippet'],
                    id: chunk,
                });

                this.trackQuotaUsage(1);
                allChannels = [...allChannels, ...(response.data.items || [])];
            }

            return allChannels;
        } catch (error: any) {
            console.error('Error fetching channel details:', error);
            if (error.code === 403 && error.message?.includes('quota')) {
                await this.rotateKey();
                return this.getChannelDetails(channelIds);
            }
            // Return empty array on error to allow partial data
            return [];
        }
    }

    private async rotateKey() {
        if (this.dbKeys[this.currentKeyIndex]) {
            this.dbKeys[this.currentKeyIndex].quotaUsed = 10000;
        }
        this.currentKeyIndex = (this.currentKeyIndex + 1) % this.dbKeys.length;
    }
}

// Singleton instance
let youtubeAPIInstance: YouTubeAPIManager | null = null;

export function getYouTubeAPI(): YouTubeAPIManager {
    if (!youtubeAPIInstance) {
        youtubeAPIInstance = new YouTubeAPIManager();
    }
    return youtubeAPIInstance;
}

export default YouTubeAPIManager;
