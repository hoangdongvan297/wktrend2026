'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';

interface AdUnitProps {
    slot: 'header' | 'sidebar' | 'article' | 'footer';
    className?: string;
}

export default function AdUnit({ slot, className = '' }: AdUnitProps) {
    const [settings, setSettings] = useState<Record<string, any>>({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                // In a real app, these should be passed from a context or layout fetch to avoid hydration mismatch/multiple fetches
                // For simplicity here, we fetch on client
                const res = await fetch('/api/admin/settings?group=ads');
                const data = await res.json();
                const config: Record<string, any> = {};
                if (Array.isArray(data)) {
                    data.forEach((s: any) => config[s.key] = s.value);
                }
                setSettings(config);
            } catch (error) {
                console.error('Error fetching ad settings:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchSettings();
    }, []);

    if (loading || !settings.ads_enabled) return null;

    // Simulation Mode
    if (settings.ads_simulation_mode) {
        return (
            <div className={`w-full bg-yellow-400/10 border-2 border-dashed border-yellow-500/50 rounded-xl p-4 flex flex-col items-center justify-center text-center min-h-[100px] ${className}`}>
                <span className="text-yellow-500 font-bold uppercase text-xs tracking-wider mb-1">Ad Simulation</span>
                <span className="text-white font-bold text-lg capitalize">{slot} Ad Slot</span>
                <span className="text-slate-400 text-xs mt-1">
                    {settings[`adsense_slot_${slot}`] ? `AdSense ID: ${settings[`adsense_slot_${slot}`]}` : 'No AdSense ID configured'}
                </span>
            </div>
        );
    }

    // Google AdSense
    const adsenseId = settings[`adsense_slot_${slot}`];
    const publisherId = settings.adsense_publisher_id;

    if (adsenseId && publisherId) {
        return (
            <div className={`w-full overflow-hidden ${className}`}>
                <div className="text-xs text-slate-600 text-center mb-1">Advertisement</div>
                <ins className="adsbygoogle"
                    style={{ display: 'block' }}
                    data-ad-client={publisherId}
                    data-ad-slot={adsenseId}
                    data-ad-format="auto"
                    data-full-width-responsive="true"></ins>
                <script>
                    {`(adsbygoogle = window.adsbygoogle || []).push({});`}
                </script>
            </div>
        );
    }

    // Custom Banner Configuration
    const bannerImage = settings[`banner_${slot}_image`];
    const bannerLink = settings[`banner_${slot}_link`];

    if (bannerImage) {
        return (
            <div className={`w-full ${className}`}>
                <div className="text-xs text-slate-600 text-center mb-1">Advertisement</div>
                <a
                    href={bannerLink || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block relative w-full h-auto aspect-[4/1] rounded-xl overflow-hidden hover:opacity-95 transition-opacity"
                >
                    <Image
                        src={bannerImage}
                        alt="Advertisement"
                        fill
                        className="object-cover"
                        unoptimized // Allow external URLs
                    />
                </a>
            </div>
        );
    }

    return null;
}
