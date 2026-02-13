import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import Setting from '@/models/Setting';
import { isAuthenticated } from '@/lib/auth';
import { logActivity } from '@/app/actions/admin-actions';

export async function GET(request: Request) {
    try {
        const isAuth = await isAuthenticated();
        if (!isAuth) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const group = searchParams.get('group');

        await dbConnect();

        const query = group ? { group } : {};
        const settings = await Setting.find(query);
        console.log(`🔍 Found ${settings.length} settings for query:`, query);

        return NextResponse.json(settings);
    } catch (error) {
        console.error('Error fetching settings:', error);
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
        const { key, value, group, description } = body;

        if (!key || value === undefined) {
            return NextResponse.json({ error: 'Key and Value are required' }, { status: 400 });
        }

        await dbConnect();

        const setting = await Setting.findOneAndUpdate(
            { key },
            { value, group, description },
            { upsert: true, new: true }
        );


        // Log the change
        await logActivity(
            'Settings Updated',
            `System setting "${key}" was updated to: ${JSON.stringify(value)}`,
            'success',
            { key, value, group }
        );

        return NextResponse.json(setting);
    } catch (error) {
        console.error('Error updating setting:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
