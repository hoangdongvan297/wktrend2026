'use client';

import { useState, useEffect } from 'react';
import { Save, Globe, Share2, Shield, Settings as SettingsIcon, Image as ImageIcon, Lock, Key, Cpu, ToggleLeft, ToggleRight, Type, AlignLeft } from 'lucide-react';

interface ISetting {
    _id?: string;
    key: string;
    value: any;
    group: string;
    description?: string;
}

export default function SettingsPage() {
    const [settings, setSettings] = useState<ISetting[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeGroup, setActiveGroup] = useState('general');

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const res = await fetch('/api/admin/settings');
            const data = await res.json();
            if (Array.isArray(data)) {
                setSettings(data);
            }
        } catch (error) {
            console.error('Error fetching settings:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateSetting = (key: string, value: any) => {
        setSettings(prev => prev.map(s => s.key === key ? { ...s, value } : s));
    };

    const handleSave = async (setting: ISetting) => {
        try {
            const res = await fetch('/api/admin/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(setting),
            });
            if (res.ok) {
                // Flash success state would be better, but alert is fine for now
                console.log(`Setting "${setting.key}" updated!`);
            }
        } catch (error) {
            console.error('Error saving setting:', error);
        }
    };

    const groups = [
        { id: 'general', label: 'General', icon: SettingsIcon, color: 'text-blue-400' },
        { id: 'appearance', label: 'Appearance', icon: ImageIcon, color: 'text-purple-400' },
        { id: 'seo', label: 'SEO', icon: Globe, color: 'text-green-400' },
        { id: 'social', label: 'Social', icon: Share2, color: 'text-pink-400' },
        { id: 'system', label: 'System', icon: Cpu, color: 'text-yellow-400' },
        { id: 'security', label: 'Security', icon: Lock, color: 'text-red-400' },
    ];

    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [passwordLoading, setPasswordLoading] = useState(false);

    const handlePasswordChange = async (e: React.FormEvent) => {
        e.preventDefault();

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            alert("New passwords do not match!");
            return;
        }

        setPasswordLoading(true);
        try {
            const res = await fetch('/api/admin/change-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    currentPassword: passwordForm.currentPassword,
                    newPassword: passwordForm.newPassword
                }),
            });
            const data = await res.json();

            if (res.ok) {
                alert("Password changed successfully! Please login again with your new password.");
                setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                window.location.href = '/admin/login';
            } else {
                alert(data.error || "Failed to change password");
            }
        } catch (error) {
            console.error('Error changing password:', error);
            alert("An error occurred. Please try again.");
        } finally {
            setPasswordLoading(false);
        }
    };

    const renderInput = (setting: ISetting) => {
        const key = setting.key.toLowerCase();
        const value = setting.value;

        // Long text fields / Code
        if (key.includes('description') || key.includes('scripts') || key.includes('robots') || key.includes('footer')) {
            return (
                <textarea
                    value={value}
                    onChange={(e) => handleUpdateSetting(setting.key, e.target.value)}
                    rows={4}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                />
            );
        }

        // Toggle fields
        if (value === 'true' || value === 'false') {
            const isEnabled = value === 'true';
            return (
                <button
                    onClick={() => handleUpdateSetting(setting.key, isEnabled ? 'false' : 'true')}
                    className={`flex items-center gap-3 px-4 py-2 rounded-xl transition-all ${isEnabled ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-slate-500/10 text-slate-400 border border-white/10'
                        }`}
                >
                    {isEnabled ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                    <span className="text-sm font-bold">{isEnabled ? 'Enabled' : 'Disabled'}</span>
                </button>
            );
        }

        // Default text input
        return (
            <input
                type="text"
                value={value}
                onChange={(e) => handleUpdateSetting(setting.key, e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium"
            />
        );
    };

    if (loading) return <div className="p-8 text-white text-center">Loading Settings...</div>;

    const filteredSettings = settings.filter(s => s.group === activeGroup);

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">System Configuration</h1>
                    <p className="text-slate-400">Manage global identity, SEO strategies, and site behavior.</p>
                </div>
                <div className="hidden md:flex items-center gap-2 p-1 bg-white/5 border border-white/10 rounded-2xl">
                    {groups.map((group) => (
                        <button
                            key={group.id}
                            onClick={() => setActiveGroup(group.id)}
                            className={`p-3 rounded-xl transition-all relative group ${activeGroup === group.id ? 'bg-white/10 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                            title={group.label}
                        >
                            <group.icon className="w-5 h-5" />
                            {activeGroup === group.id && <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-blue-500 rounded-full" />}
                        </button>
                    ))}
                </div>
            </div>

            {/* Mobile/Tab Nav */}
            <div className="flex md:hidden gap-2 overflow-x-auto pb-2 scrollbar-none">
                {groups.map((group) => (
                    <button
                        key={group.id}
                        onClick={() => setActiveGroup(group.id)}
                        className={`flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold transition-all ${activeGroup === group.id ? 'bg-blue-600 text-white' : 'bg-white/5 text-slate-400'}`}
                    >
                        <group.icon className="w-4 h-4" />
                        {group.label}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 gap-6 max-w-5xl">
                {activeGroup !== 'security' && filteredSettings.map((setting) => (
                    <div key={setting.key} className="glass-dark p-6 rounded-2xl group border border-white/5 hover:border-white/10 transition-all">
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-lg bg-white/5 ${groups.find(g => g.id === activeGroup)?.color}`}>
                                    {setting.key.toLowerCase().includes('text') || setting.key.toLowerCase().includes('description') ? <AlignLeft className="w-4 h-4" /> : <Type className="w-4 h-4" />}
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-white capitalize tracking-wide">
                                        {setting.key.replace(/_/g, ' ')}
                                    </h3>
                                    <p className="text-[11px] text-slate-500 mt-0.5">{setting.description || 'No description provided.'}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => handleSave(setting)}
                                className="flex items-center gap-2 px-4 py-2 bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 rounded-xl transition-all font-bold text-xs"
                            >
                                <Save className="w-3.5 h-3.5" />
                                Save
                            </button>
                        </div>

                        <div className="mt-2">
                            {renderInput(setting)}
                        </div>
                    </div>
                ))}

                {activeGroup === 'security' && (
                    <div className="glass-dark p-8 rounded-2xl border border-red-500/10">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="p-3 rounded-2xl bg-red-500/10 text-red-500">
                                <Lock className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-white">Security & Access</h3>
                                <p className="text-sm text-slate-400">Protect your administrative interface by updating credentials.</p>
                            </div>
                        </div>

                        <form onSubmit={handlePasswordChange} className="space-y-6 max-w-md">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-400 ml-1">Current Password</label>
                                <input
                                    type="password"
                                    required
                                    value={passwordForm.currentPassword}
                                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:ring-2 focus:ring-red-500/50 transition-all"
                                    placeholder="••••••••"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-400 ml-1">New Password</label>
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    value={passwordForm.newPassword}
                                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:ring-2 focus:ring-red-500/50 transition-all"
                                    placeholder="••••••••"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-400 ml-1">Confirm New Password</label>
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    value={passwordForm.confirmPassword}
                                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:ring-2 focus:ring-red-500/50 transition-all"
                                    placeholder="••••••••"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={passwordLoading}
                                className="w-full py-4 rounded-xl bg-gradient-to-r from-red-600 to-pink-600 text-white font-bold shadow-lg shadow-red-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-3"
                            >
                                {passwordLoading ? 'Updating Securely...' : <><Shield className="w-5 h-5" /> Update Admin Access</>}
                            </button>
                        </form>
                    </div>
                )}

                {filteredSettings.length === 0 && activeGroup !== 'security' && (
                    <div className="py-24 text-center glass-dark rounded-3xl border border-dashed border-white/10">
                        <Cpu className="w-12 h-12 text-white/5 mx-auto mb-4" />
                        <p className="text-white/20 font-medium">No configuration keys found in this category.</p>
                        <button
                            onClick={fetchSettings}
                            className="mt-4 text-xs text-blue-400 hover:underline"
                        >
                            Retry Refresh
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

