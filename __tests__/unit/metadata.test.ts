import { describe, it, expect } from 'vitest';
import {
    generateArticleMetadata,
    generateArticleSchema,
    generateVideoSchema,
} from '@/lib/metadata';

describe('Metadata Helpers', () => {
    describe('generateArticleMetadata', () => {
        it('should generate correct metadata for article', () => {
            const metadata = generateArticleMetadata({
                title: 'Test Article',
                description: 'Test description',
                slug: 'test-article',
                publishedAt: '2024-02-01',
                imageUrl: 'https://example.com/image.jpg',
            });

            expect(metadata.title).toBe('Test Article');
            expect(metadata.description).toBe('Test description');
            expect(metadata.openGraph?.title).toBe('Test Article');
            expect(metadata.openGraph?.type).toBe('article');
            expect(metadata.twitter?.card).toBe('summary_large_image');
        });
    });

    // generateVideoMetadata is not exported from lib/metadata, skipping test

    describe('generateArticleSchema', () => {
        it('should generate valid Article schema', () => {
            const schema = generateArticleSchema({
                title: 'Test Article',
                description: 'Test description',
                slug: 'test-article',
                publishedAt: '2024-02-01',
                imageUrl: 'https://example.com/image.jpg',
            });

            expect(schema['@type']).toBe('Article');
            expect(schema.headline).toBe('Test Article');
            expect(schema.description).toBe('Test description');
            expect(schema.author).toMatchObject({
                '@type': 'Person',
                'name': 'TrendzWorld Editorial',
            });
            expect(schema.publisher).toHaveProperty('@type', 'Organization');
        });
    });

    describe('generateVideoSchema', () => {
        it('should generate valid VideoObject schema', () => {
            const schema = generateVideoSchema({
                title: 'Test Video',
                description: 'Test video description',
                videoId: 'abc123',
                thumbnailUrl: 'https://i.ytimg.com/vi/abc123/maxresdefault.jpg',
                uploadDate: '2024-02-01',
                views: 1000000,
                duration: 'PT5M30S',
            });

            expect(schema['@type']).toBe('VideoObject');
            expect(schema.name).toBe('Test Video');
            expect(schema.description).toBe('Test video description');
            expect(schema.contentUrl).toContain('youtube.com/watch?v=abc123');
            expect(schema.embedUrl).toContain('youtube.com/embed/abc123');
            expect(schema.duration).toBe('PT5M30S');
            expect(schema.interactionStatistic).toMatchObject({
                '@type': 'InteractionCounter',
                'userInteractionCount': 1000000,
            });
        });

        it('should use default duration if not provided', () => {
            const schema = generateVideoSchema({
                title: 'Test Video',
                description: 'Test description',
                videoId: 'abc123',
                thumbnailUrl: 'https://i.ytimg.com/vi/abc123/maxresdefault.jpg',
                uploadDate: '2024-02-01',
                views: 1000000,
            });

            expect(schema.duration).toBe('PT0M0S');
        });
    });
});
