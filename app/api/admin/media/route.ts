
import { NextResponse } from 'next/server';
import { writeFile, unlink, mkdir } from 'fs/promises';
import path from 'path';
import dbConnect from '@/lib/db/mongodb';
import Media from '@/models/Media';
import { isAuthenticated } from '@/lib/auth';

export async function GET() {
    try {
        const isAuth = await isAuthenticated();
        if (!isAuth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        await dbConnect();
        const media = await Media.find().sort({ createdAt: -1 });
        return NextResponse.json(media);
    } catch (error) {
        console.error('Error fetching media:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const isAuth = await isAuthenticated();
        if (!isAuth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const formData = await request.formData();
        const file = formData.get('file') as File;

        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
        }

        const buffer = Buffer.from(await file.arrayBuffer());
        const filename = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
        const uploadDir = path.join(process.cwd(), 'public/uploads');

        // Ensure directory exists
        try {
            await mkdir(uploadDir, { recursive: true });
        } catch (e) {
            // Ignore if exists
        }

        const filePath = path.join(uploadDir, filename);
        await writeFile(filePath, buffer);

        const url = `/uploads/${filename}`;

        await dbConnect();
        const newMedia = await Media.create({
            filename: file.name,
            url,
            type: file.type,
            size: file.size,
        });

        return NextResponse.json(newMedia, { status: 201 });
    } catch (error) {
        console.error('Error uploading file:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const isAuth = await isAuthenticated();
        if (!isAuth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

        await dbConnect();
        const media = await Media.findById(id);

        if (!media) return NextResponse.json({ error: 'Media not found' }, { status: 404 });

        // Delete from disk
        const filePath = path.join(process.cwd(), 'public', media.url);
        try {
            await unlink(filePath);
        } catch (e) {
            console.error('Error deleting file from disk:', e);
        }

        // Delete from DB
        await Media.findByIdAndDelete(id);

        return NextResponse.json({ message: 'Deleted successfully' });
    } catch (error) {
        console.error('Error deleting media:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
