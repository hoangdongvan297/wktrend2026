import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import Article from '@/models/Article';
import { isAuthenticated } from '@/lib/auth';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const isAuth = await isAuthenticated();
        if (!isAuth) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        console.log('[API] GET article by ID:', id);

        await dbConnect();

        const article = await Article.findById(id);
        if (!article) {
            console.log('[API] Article not found:', id);
            return NextResponse.json({ error: 'Article not found' }, { status: 404 });
        }

        console.log('[API] Article found:', article.title);
        return NextResponse.json(article);
    } catch (error: any) {
        console.error('[API] Error fetching article:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const isAuth = await isAuthenticated();
        if (!isAuth) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();

        console.log('[API] PUT article by ID:', id);
        await dbConnect();

        const article = await Article.findByIdAndUpdate(id, body, { new: true });
        if (!article) {
            console.log('[API] Article not found for update:', id);
            return NextResponse.json({ error: 'Article not found' }, { status: 404 });
        }

        console.log('[API] Article updated:', article.title);
        return NextResponse.json(article);
    } catch (error: any) {
        console.error('[API] Error updating article:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const isAuth = await isAuthenticated();
        if (!isAuth) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        console.log('[API] DELETE article by ID:', id);

        await dbConnect();

        const article = await Article.findByIdAndDelete(id);
        if (!article) {
            console.log('[API] Article not found for deletion:', id);
            return NextResponse.json({ error: 'Article not found' }, { status: 404 });
        }

        console.log('[API] Article deleted successfully:', article.title);
        return NextResponse.json({
            success: true,
            message: 'Article deleted successfully',
            deletedArticle: {
                id: article._id,
                title: article.title
            }
        });
    } catch (error: any) {
        console.error('[API] Error deleting article:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
