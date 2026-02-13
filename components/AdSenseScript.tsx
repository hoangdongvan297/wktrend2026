'use client';

import Script from 'next/script';
import { useEffect, useState } from 'react';
import { getSettingsGroup } from '@/lib/cms';

export default function AdSenseScript() {
    const [publisherId, setPublisherId] = useState<string | null>(null);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const res = await fetch('/api/admin/settings?group=ads');
                const data = await res.json();
                const id = data.find((s: any) => s.key === 'adsense_publisher_id')?.value;
                if (id) setPublisherId(id);
            } catch (error) {
                console.error('Failed to load AdSense settings', error);
            }
        };
        fetchSettings();
    }, []);

    if (!publisherId) return null;

    return (
        <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${publisherId}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
        />
    );
}
