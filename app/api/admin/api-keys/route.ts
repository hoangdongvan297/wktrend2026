import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import APIKey from '@/models/APIKey';
import { isAuthenticated } from '@/lib/auth';
import fs from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data', 'api-keys.json');

// Helper to read file
function readKeysFromFile() {
    try {
        if (!fs.existsSync(DATA_FILE)) {
            return [];
        }
        const data = fs.readFileSync(DATA_FILE, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
}

// Helper to write file
function writeKeysToFile(keys: any[]) {
    try {
        if (!fs.existsSync(path.dirname(DATA_FILE))) {
            fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
        }
        fs.writeFileSync(DATA_FILE, JSON.stringify(keys, null, 2));
    } catch (error) {
        console.error('Error writing to file:', error);
    }
}

// GET: Fetch all API keys
export async function GET() {
    try {
        const isAuth = await isAuthenticated();
        if (!isAuth) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        try {
            await dbConnect();
            const keys = await APIKey.find({}).sort({ createdAt: -1 });
            return NextResponse.json(keys);
        } catch (dbError) {
            console.warn('DB Connection failed, using file fallback');
            const keys = readKeysFromFile();
            return NextResponse.json(keys);
        }
    } catch (error) {
        console.error('Error fetching API keys:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

// POST: Add new API key
export async function POST(request: Request) {
    try {
        const isAuth = await isAuthenticated();
        if (!isAuth) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { name, key, provider, quotaLimit } = body;

        // Basic Validation
        if (!name || !key) {
            return NextResponse.json(
                { error: 'Name and Key are required' },
                { status: 400 }
            );
        }

        const newKeyObj = {
            name,
            key,
            provider: provider || 'youtube',
            quotaLimit: quotaLimit || 10000,
            quotaUsed: 0,
            isActive: true,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        try {
            await dbConnect();
            const newKey = await APIKey.create(newKeyObj);
            return NextResponse.json(newKey, { status: 201 });
        } catch (dbError) {
            console.warn('DB Connection failed, using file fallback');

            const keys = readKeysFromFile();
            // Check duplicate
            if (keys.some((k: any) => k.key === key)) {
                return NextResponse.json({ error: 'API Key already exists' }, { status: 409 });
            }

            const fileKey = { ...newKeyObj, _id: Date.now().toString() };
            keys.unshift(fileKey);
            writeKeysToFile(keys);

            return NextResponse.json(fileKey, { status: 201 });
        }
    } catch (error: any) {
        if (error.code === 11000) {
            return NextResponse.json({ error: 'API Key already exists' }, { status: 409 });
        }
        console.error('Error adding API key:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

// DELETE: Remove API key
export async function DELETE(request: Request) {
    try {
        const isAuth = await isAuthenticated();
        if (!isAuth) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        console.log(`[API] DELETE /api/admin/api-keys request received for ID: ${id}`);

        if (!id) {
            return NextResponse.json({ error: 'ID is required' }, { status: 400 });
        }

        try {
            await dbConnect();
            console.log(`[API] Attempting to delete from DB: ${id}`);
            const deletedKey = await APIKey.findByIdAndDelete(id);

            if (deletedKey) {
                console.log('[API] Key deleted from DB successfully');
                return NextResponse.json({ message: 'Key deleted successfully' });
            } else {
                console.log('[API] Key not found in DB (findByIdAndDelete returned null), trying file fallback...');
            }
        } catch (dbError) {
            console.warn('[API] DB Operation failed or Invalid ID format, using file fallback for DELETE. Error:', dbError);
        }

        // File Fallback
        console.log('[API] Attempting file fallback deletion...');
        const keys = readKeysFromFile();
        const initialLength = keys.length;
        // Filter out key by _id (string comparison)
        const newKeys = keys.filter((k: any) => String(k._id) !== String(id));

        if (initialLength === newKeys.length) {
            console.warn(`[API] Key with ID ${id} not found in file.`);
            return NextResponse.json({ error: 'Key not found in DB or File' }, { status: 404 });
        }

        writeKeysToFile(newKeys);
        console.log('[API] Key deleted from file successfully');
        return NextResponse.json({ message: 'Key deleted successfully (File)' });

    } catch (error) {
        console.error('Error deleting API key:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
