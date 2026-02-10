/**
 * Force revalidate blog cache
 */

import { revalidatePath, revalidateTag } from 'next/cache';

async function revalidateBlog() {
    try {
        console.log('🔄 Revalidating blog cache...');

        // Revalidate by path
        revalidatePath('/blog');
        console.log('✅ Revalidated /blog path');

        // Revalidate by tag
        revalidateTag('articles');
        console.log('✅ Revalidated articles tag');

        console.log('\n✅ Blog cache cleared successfully!');
        console.log('Visit http://localhost:3000/blog to see updated articles');
    } catch (error) {
        console.error('❌ Error revalidating:', error);
    }
}

revalidateBlog();
