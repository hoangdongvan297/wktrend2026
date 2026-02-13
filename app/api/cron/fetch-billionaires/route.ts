import { NextRequest, NextResponse } from 'next/server';
import { updateBillionairesDataAction } from '@/app/actions/billionaires-actions';

/**
 * Cron Job: Fetch Real-time Billionaires
 * Run once per day (or as needed)
 * 
 * POST /api/cron/fetch-billionaires
 * Authorization: Bearer {CRON_SECRET}
 */

export async function POST(request: NextRequest) {
    try {
        // Verify cron secret
        const authHeader = request.headers.get('authorization');
        const cronSecret = process.env.CRON_SECRET;

        // For local development, if CRON_SECRET is not set, we might allow it or use a default
        if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        console.log('🔄 Starting billionaires data update...');
        const result = await updateBillionairesDataAction();

        if (result.success) {
            return NextResponse.json({
                success: true,
                count: result.count,
                timestamp: new Date().toISOString(),
            });
        } else {
            return NextResponse.json({
                success: false,
                error: result.error,
                timestamp: new Date().toISOString(),
            }, { status: 500 });
        }

    } catch (error) {
        console.error('❌ Billionaire cron job error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
