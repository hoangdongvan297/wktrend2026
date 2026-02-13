import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import Article from '@/models/Article';
import { isAuthenticated } from '@/lib/auth';

export async function GET(request: Request) {
    try {
        const isAuth = await isAuthenticated();
        if (!isAuth) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');
        const category = searchParams.get('category');

        await dbConnect();

        let query: any = {};
        if (status && status !== 'all') query.status = status;
        if (category) query.category = category;

        const articles = await Article.find(query).sort({ createdAt: -1 });

        return NextResponse.json(articles);
    } catch (error) {
        console.error('Error fetching articles:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const isAuth = await isAuthenticated();
        if (!isAuth) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();

        await dbConnect();

        // Check for duplicate slug
        if (body.slug) {
            const existing = await Article.findOne({ slug: body.slug });
            if (existing) {
                return NextResponse.json({ error: 'Slug already exists' }, { status: 409 });
            }
        }

        const article = await Article.create(body);

        return NextResponse.json(article, { status: 201 });
    } catch (error: any) {
        console.error('Error creating article:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
