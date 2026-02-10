'use server';

import connectToDatabase from '@/lib/db/mongodb';
import Comment from '@/models/Comment';
import { revalidatePath } from 'next/cache';

/**
 * Add a comment to a video
 * @param formData - Form data containing videoId and content
 * @returns Success status and message
 */
export async function addComment(formData: FormData) {
    try {
        const videoId = formData.get('videoId') as string;
        const content = formData.get('content') as string;

        if (!videoId || !content) {
            return { success: false, error: 'Video ID and content are required' };
        }

        if (content.length > 500) {
            return { success: false, error: 'Comment must be 500 characters or less' };
        }

        // Check for links
        const urlPattern = /(https?:\/\/|www\.|\w+\.\w{2,})/i;
        if (urlPattern.test(content)) {
            return { success: false, error: 'Comments cannot contain links or URLs' };
        }

        await connectToDatabase();

        const comment = await Comment.create({
            videoId,
            content: content.trim(),
        });

        revalidatePath(`/video/${videoId}`);

        return { success: true, comment: JSON.parse(JSON.stringify(comment)) };
    } catch (error: any) {
        console.error('Error adding comment:', error);
        return { success: false, error: 'Failed to post comment. Please try again.' };
    }
}

/**
 * Get comments for a video
 * @param videoId - Video ID
 * @param limit - Number of comments to fetch
 * @returns List of comments
 */
export async function getComments(videoId: string, limit = 20) {
    try {
        await connectToDatabase();

        const comments = await Comment.find({ videoId })
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean();

        return { success: true, comments: JSON.parse(JSON.stringify(comments)) };
    } catch (error) {
        console.error('Error fetching comments:', error);
        return { success: false, comments: [], error: 'Failed to load comments' };
    }
}
