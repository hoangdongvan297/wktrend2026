import { describe, it, expect } from 'vitest';
import {
    calculateVelocityScore,
    classifyVelocity,
    timeToMilestone,
    formatVelocityScore,
    predictViews
} from '@/lib/velocity-calculator';

describe('Velocity Calculator', () => {
    describe('calculateVelocityScore', () => {
        it('should calculate views per hour correctly', () => {
            const data = {
                currentViews: 10000,
                previousViews: 0,
                timeDiffMinutes: 600 // 10 hours
            };

            const velocity = calculateVelocityScore(data);

            expect(velocity).toBe(1000); // 10000 views / 10 hours = 1000 views/hour
        });

        it('should handle edge case: zero time elapsed', () => {
            const data = {
                currentViews: 5000,
                previousViews: 5000,
                timeDiffMinutes: 0
            };

            const velocity = calculateVelocityScore(data);

            expect(velocity).toBe(0);
        });

        it('should handle very large numbers', () => {
            const data = {
                currentViews: 15000000,
                previousViews: 0,
                timeDiffMinutes: 720 // 12 hours
            };

            const velocity = calculateVelocityScore(data);

            expect(velocity).toBe(1250000); // 15M / 12 = 1.25M views/hour
        });
    });

    describe('classifyVelocity', () => {
        // Based on percentage growth per hour: (velocity / viewCount) * 100
        // explosive: >= 10%
        // high: >= 5%
        // medium: >= 2%
        // low: >= 0.5%
        // stagnant: < 0.5%

        it('should classify as explosive (>= 10% per hour)', () => {
            // 1M views, 100K velocity = 10%
            expect(classifyVelocity(100000, 1000000)).toBe('explosive');
        });

        it('should classify as high (>= 5% per hour)', () => {
            // 1M views, 50K velocity = 5%
            expect(classifyVelocity(50000, 1000000)).toBe('high');
        });

        it('should classify as medium (>= 2% per hour)', () => {
            // 1M views, 20K velocity = 2%
            expect(classifyVelocity(20000, 1000000)).toBe('medium');
        });

        it('should classify as low (>= 0.5% per hour)', () => {
            // 1M views, 5K velocity = 0.5%
            expect(classifyVelocity(5000, 1000000)).toBe('low');
        });

        it('should classify as stagnant (< 0.5% per hour)', () => {
            // 1M views, 4K velocity = 0.4%
            expect(classifyVelocity(4000, 1000000)).toBe('stagnant');
            expect(classifyVelocity(0, 1000000)).toBe('stagnant');
        });
    });

    describe('formatVelocityScore', () => {
        it('should format millions', () => {
            expect(formatVelocityScore(1500000)).toBe('1.5M/hr');
        });

        it('should format thousands', () => {
            expect(formatVelocityScore(1500)).toBe('1.5K/hr');
        });

        it('should format small numbers', () => {
            expect(formatVelocityScore(500)).toBe('500/hr');
        });
    });

    describe('timeToMilestone', () => {
        it('should predict time to reach 1M views', () => {
            const currentViews = 500000; // 500K views
            const velocity = 50000; // 50K views/hour

            const hours = timeToMilestone(currentViews, velocity, 1000000);

            expect(hours).toBe(10); // (1M - 500K) / 50K = 10 hours
        });

        it('should return 0 if already reached milestone', () => {
            const currentViews = 2000000; // 2M views
            const velocity = 100000;

            const hours = timeToMilestone(currentViews, velocity, 1000000);

            expect(hours).toBe(0);
        });

        it('should return null for zero velocity', () => {
            const currentViews = 100000;
            const velocity = 0;

            const hours = timeToMilestone(currentViews, velocity, 1000000);

            expect(hours).toBe(null);
        });
    });

    describe('predictViews', () => {
        it('should predict views after N hours', () => {
            const currentViews = 1000;
            const velocity = 100;
            const hours = 5;

            expect(predictViews(currentViews, velocity, hours)).toBe(1500);
        });
    });
});
