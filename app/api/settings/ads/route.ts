import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import Setting from '@/models/Setting';

const PUBLIC_AD_KEYS = [
    'ads_enabled',
    'ads_simulation_mode',
    'adsense_publisher_id',
    'adsense_slot_header',
    'adsense_slot_sidebar',
    'adsense_slot_article',
    'adsense_slot_footer',
    'banner_header_image',
    'banner_header_link',
    'banner_sidebar_image',
    'banner_sidebar_link',
    'banner_article_image',
    'banner_article_link',
    'banner_footer_image',
    'banner_footer_link',
];

export async function GET() {
    try {
        await dbConnect();

        const settings = await Setting.find({
            group: 'ads',
            key: { $in: PUBLIC_AD_KEYS },
        }).lean();

        const config = settings.reduce<Record<string, string | boolean>>((acc, setting) => {
            acc[setting.key] = setting.value;
            return acc;
        }, {});

        return NextResponse.json(config, {
            headers: {
                'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600',
            },
        });
    } catch (error) {
        console.error('Error fetching public ad settings:', error);
        return NextResponse.json({});
    }
}
