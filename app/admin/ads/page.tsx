'use client';

import { useState, useEffect } from 'react';
import { Save, Monitor, LayoutTemplate, Square, Image as ImageIcon, Eye } from 'lucide-react';

interface ISetting {
    key: string;
    value: any;
    group: string;
    description?: string;
}

export default function AdsPage() {
    const [settings, setSettings] = useState<Record<string, any>>({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [simulationMode, setSimulationMode] = useState(false);

    // Default settings structure
    const defaultSettings = {
        ads_enabled: false,
        ads_simulation_mode: false,

        // AdSense
        adsense_publisher_id: '',
        adsense_slot_header: '',
        adsense_slot_sidebar: '',
        adsense_slot_article: '',
        adsense_slot_footer: '',

        // Custom Banners (Alternative to AdSense)
        banner_header_image: '',
        banner_header_link: '',
        banner_sidebar_image: '',
        banner_sidebar_link: '',
        banner_article_image: '',
        banner_article_link: '',
    };

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const res = await fetch('/api/admin/settings?group=ads');
            const data = await res.json();

            const currentSettings: Record<string, any> = { ...defaultSettings };
            if (Array.isArray(data)) {
                data.forEach((s: ISetting) => {
                    currentSettings[s.key] = s.value;
                });
            }
            setSettings(currentSettings);
            setSimulationMode(currentSettings.ads_simulation_mode);
        } catch (error) {
            console.error('Error fetching settings:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            // Save all settings one by one (or could be bulk if API supported it)
            const promises = Object.entries(settings).map(([key, value]) => {
                return fetch('/api/admin/settings', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        key,
                        value,
                        group: 'ads',
                        description: getKeyDescription(key)
                    }),
                });
            });

            await Promise.all(promises);
            alert('Ads settings saved successfully!');

            // Update local state if needed
            setSimulationMode(settings.ads_simulation_mode);
        } catch (error) {
            console.error('Error saving settings:', error);
            alert('Failed to save settings');
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (key: string, value: any) => {
        setSettings(prev => ({ ...prev, [key]: value }));
    };

    const getKeyDescription = (key: string): string => {
        const descriptions: Record<string, string> = {
            ads_enabled: 'Master toggle to enable/disable all ads on the site.',
            ads_simulation_mode: 'Show placeholder boxes instead of real ads for testing layout.',
            adsense_publisher_id: 'Your Google AdSense Publisher ID (e.g., pub-1234567890).',
            adsense_slot_header: 'Ad Unit ID for the Header slot.',
            adsense_slot_sidebar: 'Ad Unit ID for the Sidebar slot.',
            adsense_slot_article: 'Ad Unit ID for the Article Inline slot.',
            adsense_slot_footer: 'Ad Unit ID for the Footer slot.',
            banner_header_image: 'URL of the custom banner image for Header.',
            banner_header_link: 'Destination URL when Header banner is clicked.',
            banner_sidebar_image: 'URL of the custom banner image for Sidebar.',
            banner_sidebar_link: 'Destination URL when Sidebar banner is clicked.',
            banner_article_image: 'URL of the custom banner image for Article.',
            banner_article_link: 'Destination URL when Article banner is clicked.',
        };
        return descriptions[key] || '';
    };

    if (loading) return <div className="p-8 text-white">Loading Ad Settings...</div>;

    return (
        <div className="space-y-8 max-w-5xl pb-20">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Ad Management</h1>
                    <p className="text-slate-400">Configure AdSense, Custom Banners, and Layout Positions.</p>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold shadow-lg shadow-blue-900/20 transition-all disabled:opacity-50"
                >
                    <Save className="w-5 h-5" />
                    {saving ? 'Saving...' : 'Save Changes'}
                </button>
            </div>

            {/* Global Settings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
                    <div className="flex items-center gap-3 mb-4">
                        <Monitor className="w-6 h-6 text-green-400" />
                        <h2 className="text-xl font-bold text-white">Global Visibility</h2>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                            <div>
                                <h3 className="text-white font-medium">Enable Ads</h3>
                                <p className="text-xs text-slate-400">Turn ads on/off globally</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={settings.ads_enabled}
                                    onChange={(e) => handleChange('ads_enabled', e.target.checked)}
                                />
                                <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                            </label>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                            <div>
                                <h3 className="text-white font-medium">Simulation Mode</h3>
                                <p className="text-xs text-slate-400">Show placeholders for testing</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={settings.ads_simulation_mode}
                                    onChange={(e) => handleChange('ads_simulation_mode', e.target.checked)}
                                />
                                <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-yellow-500"></div>
                            </label>
                        </div>
                    </div>
                </div>

                {/* Simulation Preview (Visual Aid) */}
                <div className="bg-white/5 border border-white/10 p-6 rounded-2xl flex flex-col items-center justify-center text-center">
                    <Eye className={`w-12 h-12 mb-4 ${simulationMode ? 'text-yellow-400' : 'text-slate-600'}`} />
                    <h3 className="text-lg font-bold text-white">
                        {simulationMode ? 'Simulation Active' : 'Live Mode'}
                    </h3>
                    <p className="text-slate-400 text-sm mt-2">
                        {simulationMode
                            ? 'You will see colored boxes where ads should appear on the site.'
                            : 'Real ads (or nothing if empty) will be displayed to users.'}
                    </p>
                </div>
            </div>

            {/* Google AdSense Configuration */}
            <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
                <div className="flex items-center gap-3 mb-6">
                    <LayoutTemplate className="w-6 h-6 text-orange-400" />
                    <div>
                        <h2 className="text-xl font-bold text-white">Google AdSense</h2>
                        <p className="text-xs text-slate-400">Configure your AdSense Publisher ID and Ad Units.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="col-span-1 md:col-span-2">
                        <label className="block text-sm text-slate-300 mb-2">Publisher ID (pub-xxxxxxxx)</label>
                        <input
                            type="text"
                            value={settings.adsense_publisher_id}
                            onChange={(e) => handleChange('adsense_publisher_id', e.target.value)}
                            placeholder="ca-pub-1234567890123456"
                            className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm text-slate-300 mb-2">Header Slot ID</label>
                        <input
                            type="text"
                            value={settings.adsense_slot_header}
                            onChange={(e) => handleChange('adsense_slot_header', e.target.value)}
                            placeholder="1234567890"
                            className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm text-slate-300 mb-2">Sidebar Slot ID</label>
                        <input
                            type="text"
                            value={settings.adsense_slot_sidebar}
                            onChange={(e) => handleChange('adsense_slot_sidebar', e.target.value)}
                            placeholder="1234567890"
                            className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm text-slate-300 mb-2">Article Inline Slot ID</label>
                        <input
                            type="text"
                            value={settings.adsense_slot_article}
                            onChange={(e) => handleChange('adsense_slot_article', e.target.value)}
                            placeholder="1234567890"
                            className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm text-slate-300 mb-2">Footer Slot ID</label>
                        <input
                            type="text"
                            value={settings.adsense_slot_footer}
                            onChange={(e) => handleChange('adsense_slot_footer', e.target.value)}
                            placeholder="1234567890"
                            className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>
            </div>

            {/* Custom Banners Configuration */}
            <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
                <div className="flex items-center gap-3 mb-6">
                    <ImageIcon className="w-6 h-6 text-purple-400" />
                    <div>
                        <h2 className="text-xl font-bold text-white">Custom Banners</h2>
                        <p className="text-xs text-slate-400">Use these if you want to display your own fallback banners instead of AdSense.</p>
                    </div>
                </div>

                <div className="space-y-6">
                    {/* Header Banner */}
                    <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                        <div className="flex items-center gap-2 mb-3">
                            <Square className="w-4 h-4 text-slate-300" />
                            <h3 className="font-bold text-white">Header Banner</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs text-slate-400 mb-1">Image URL</label>
                                <input
                                    type="text"
                                    value={settings.banner_header_image}
                                    onChange={(e) => handleChange('banner_header_image', e.target.value)}
                                    placeholder="https://..."
                                    className="w-full bg-black/20 border border-white/10 rounded-lg p-2 text-sm text-white"
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-slate-400 mb-1">Destination URL</label>
                                <input
                                    type="text"
                                    value={settings.banner_header_link}
                                    onChange={(e) => handleChange('banner_header_link', e.target.value)}
                                    placeholder="https://..."
                                    className="w-full bg-black/20 border border-white/10 rounded-lg p-2 text-sm text-white"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Sidebar Banner */}
                    <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                        <div className="flex items-center gap-2 mb-3">
                            <Square className="w-4 h-4 text-slate-300" />
                            <h3 className="font-bold text-white">Sidebar Banner</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs text-slate-400 mb-1">Image URL</label>
                                <input
                                    type="text"
                                    value={settings.banner_sidebar_image}
                                    onChange={(e) => handleChange('banner_sidebar_image', e.target.value)}
                                    placeholder="https://..."
                                    className="w-full bg-black/20 border border-white/10 rounded-lg p-2 text-sm text-white"
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-slate-400 mb-1">Destination URL</label>
                                <input
                                    type="text"
                                    value={settings.banner_sidebar_link}
                                    onChange={(e) => handleChange('banner_sidebar_link', e.target.value)}
                                    placeholder="https://..."
                                    className="w-full bg-black/20 border border-white/10 rounded-lg p-2 text-sm text-white"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Article Banner */}
                    <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                        <div className="flex items-center gap-2 mb-3">
                            <Square className="w-4 h-4 text-slate-300" />
                            <h3 className="font-bold text-white">Article Banner</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs text-slate-400 mb-1">Image URL</label>
                                <input
                                    type="text"
                                    value={settings.banner_article_image}
                                    onChange={(e) => handleChange('banner_article_image', e.target.value)}
                                    placeholder="https://..."
                                    className="w-full bg-black/20 border border-white/10 rounded-lg p-2 text-sm text-white"
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-slate-400 mb-1">Destination URL</label>
                                <input
                                    type="text"
                                    value={settings.banner_article_link}
                                    onChange={(e) => handleChange('banner_article_link', e.target.value)}
                                    placeholder="https://..."
                                    className="w-full bg-black/20 border border-white/10 rounded-lg p-2 text-sm text-white"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
