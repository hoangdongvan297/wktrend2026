import dbConnect from './db/mongodb';
import Setting from '@/models/Setting';
import Menu from '@/models/Menu';

/**
 * Helper to deep serialize objects for Next.js client components
 */
function serialize<T>(obj: T): T {
    return JSON.parse(JSON.stringify(obj));
}

/**
 * Get a global setting value with fallback
 */
export async function getSetting(key: string, defaultValue: any): Promise<any> {
    try {
        await dbConnect();
        const setting = await Setting.findOne({ key }).lean();
        return setting ? serialize(setting.value) : defaultValue;
    } catch (error) {
        console.warn(`CMS: Failed to fetch setting "${key}", using fallback.`);
        return defaultValue;
    }
}

/**
 * Get a menu by location with fallback items
 */
export async function getMenu(location: string, fallbackItems: any[]): Promise<any[]> {
    try {
        await dbConnect();
        const menu = await Menu.findOne({ location, isActive: true }).lean();
        return menu ? serialize(menu.items) : fallbackItems;
    } catch (error) {
        console.warn(`CMS: Failed to fetch menu "${location}", using fallback.`);
        return fallbackItems;
    }
}

/**
 * Get multiple settings as an object
 */
export async function getSettingsGroup(group: string): Promise<Record<string, any>> {
    try {
        await dbConnect();
        const settings = await Setting.find({ group }).lean();
        return settings.reduce((acc: any, s: any) => ({ ...acc, [s.key]: serialize(s.value) }), {});
    } catch (error) {
        return {};
    }
}
