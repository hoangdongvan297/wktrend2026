/**
 * Velocity Score Calculator
 * Calculates growth rate of video views to detect viral potential
 */

export interface VelocityData {
    currentViews: number;
    previousViews: number;
    timeDiffMinutes: number;
}

/**
 * Calculate velocity score (views per hour)
 * Higher score = faster growth = more likely to go viral
 */
export function calculateVelocityScore(data: VelocityData): number {
    const { currentViews, previousViews, timeDiffMinutes } = data;

    if (timeDiffMinutes <= 0) {
        return 0;
    }

    // Calculate views gained
    const viewsGained = currentViews - previousViews;

    if (viewsGained <= 0) {
        return 0;
    }

    // Convert to views per hour
    const hoursElapsed = timeDiffMinutes / 60;
    const viewsPerHour = viewsGained / hoursElapsed;

    // Round to nearest integer
    return Math.round(viewsPerHour);
}

/**
 * Calculate normalized velocity score (0-100 scale)
 * Useful for comparison across different view counts
 */
export function calculateNormalizedVelocity(data: VelocityData): number {
    const velocityScore = calculateVelocityScore(data);
    const { currentViews } = data;

    if (currentViews === 0) {
        return 0;
    }

    // Percentage growth per hour
    const percentageGrowth = (velocityScore / currentViews) * 100;

    // Normalize to 0-100 scale (cap at 100)
    return Math.min(Math.round(percentageGrowth * 10), 100);
}

/**
 * Classify velocity level
 */
export type VelocityLevel = 'explosive' | 'high' | 'medium' | 'low' | 'stagnant';

export function classifyVelocity(velocityScore: number, viewCount: number): VelocityLevel {
    const percentageGrowth = (velocityScore / viewCount) * 100;

    if (percentageGrowth >= 10) return 'explosive';  // 10%+ per hour
    if (percentageGrowth >= 5) return 'high';        // 5-10% per hour
    if (percentageGrowth >= 2) return 'medium';      // 2-5% per hour
    if (percentageGrowth >= 0.5) return 'low';       // 0.5-2% per hour
    return 'stagnant';                               // <0.5% per hour
}

/**
 * Get emoji indicator for velocity
 */
export function getVelocityEmoji(level: VelocityLevel): string {
    const emojiMap: Record<VelocityLevel, string> = {
        explosive: '🚀',
        high: '🔥',
        medium: '📈',
        low: '➡️',
        stagnant: '💤',
    };

    return emojiMap[level];
}

/**
 * Format velocity score for display
 */
export function formatVelocityScore(score: number): string {
    if (score >= 1000000) {
        return `${(score / 1000000).toFixed(1)}M/hr`;
    }
    if (score >= 1000) {
        return `${(score / 1000).toFixed(1)}K/hr`;
    }
    return `${score}/hr`;
}

/**
 * Predict views in next N hours
 */
export function predictViews(currentViews: number, velocityScore: number, hours: number): number {
    const predictedGain = velocityScore * hours;
    return Math.round(currentViews + predictedGain);
}

/**
 * Calculate time to milestone (e.g., next million views)
 */
export function timeToMilestone(currentViews: number, velocityScore: number, milestone: number): number | null {
    if (velocityScore <= 0) {
        return null;
    }

    const viewsNeeded = milestone - currentViews;

    if (viewsNeeded <= 0) {
        return 0;
    }

    // Hours needed
    const hoursNeeded = viewsNeeded / velocityScore;

    return hoursNeeded;
}

/**
 * Format hours to human-readable time
 */
export function formatTimeToMilestone(hours: number): string {
    if (hours < 1) {
        const minutes = Math.round(hours * 60);
        return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
    }

    if (hours < 24) {
        return `${Math.round(hours)} hour${Math.round(hours) !== 1 ? 's' : ''}`;
    }

    const days = Math.round(hours / 24);
    return `${days} day${days !== 1 ? 's' : ''}`;
}
