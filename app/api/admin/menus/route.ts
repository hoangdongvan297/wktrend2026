import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import Menu from '@/models/Menu';
import { isAuthenticated } from '@/lib/auth';

export async function GET(request: Request) {
    try {
        const isAuth = await isAuthenticated();
        if (!isAuth) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const location = searchParams.get('location');

        await dbConnect();

        const query = location ? { location } : {};
        const menus = await Menu.find(query);

        return NextResponse.json(menus);
    } catch (error) {
        console.error('Error fetching menus:', error);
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
        const { name, location, items, isActive } = body;

        if (!name || !location || !items) {
            return NextResponse.json({ error: 'Name, Location and Items are required' }, { status: 400 });
        }

        await dbConnect();

        const menu = await Menu.findOneAndUpdate(
            { name },
            { location, items, isActive },
            { upsert: true, new: true }
        );

        return NextResponse.json(menu);
    } catch (error) {
        console.error('Error updating menu:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const isAuth = await isAuthenticated();
        if (!isAuth) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json({ error: 'ID is required' }, { status: 400 });
        }

        await dbConnect();
        const deletedMenu = await Menu.findByIdAndDelete(id);

        if (!deletedMenu) {
            return NextResponse.json({ error: 'Menu not found' }, { status: 404 });
        }

        return NextResponse.json({ message: 'Menu deleted successfully' });
    } catch (error) {
        console.error('Error deleting menu:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
