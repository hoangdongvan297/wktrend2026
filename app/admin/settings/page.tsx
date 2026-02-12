'use client';

import { useState, useEffect } from 'react';
import { Save, Globe, Share2, Shield, Settings as SettingsIcon, Image as ImageIcon, Lock, Key } from 'lucide-react';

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
                alert(`Setting "${setting.key}" updated!`);
            }
        } catch (error) {
            console.error('Error saving setting:', error);
        }
    };

    const groups = [
        { id: 'general', label: 'General', icon: SettingsIcon },
        { id: 'appearance', label: 'Appearance', icon: ImageIcon },
        { id: 'seo', label: 'SEO', icon: Globe },

        { id: 'social', label: 'Social Networks', icon: Share2 },
        { id: 'security', label: 'Security', icon: Lock },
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

    if (loading) return <div className="p-8 text-white">Loading Settings...</div>;

    const filteredSettings = settings.filter(s => s.group === activeGroup);

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white mb-2">System Settings</h1>
                <p className="text-slate-400">Global configuration for TrendzWorld Identity and SEO.</p>
            </div>

            <div className="flex gap-2 p-1 bg-white/5 border border-white/10 rounded-2xl w-fit">
                {groups.map((group) => (
                    <button
                        key={group.id}
                        onClick={() => setActiveGroup(group.id)}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all ${activeGroup === group.id
                            ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                            : 'text-white/40 hover:text-white/60 hover:bg-white/5'
                            }`}
                    >
                        <group.icon className="w-4 h-4" />
                        {group.label}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 gap-6 max-w-4xl">
                {filteredSettings.map((setting) => (
                    <div key={setting.key} className="glass-dark p-6 rounded-2xl">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h3 className="text-lg font-bold text-white capitalize">
                                    {setting.key.replace(/_/g, ' ')}
                                </h3>
                                <p className="text-xs text-slate-500">{setting.description || 'No description provided.'}</p>
                            </div>
                            <button
                                onClick={() => handleSave(setting)}
                                className="p-2 bg-blue-600/20 text-blue-400 hover:bg-blue-600/40 rounded-lg transition-all"
                            >
                                <Save className="w-4 h-4" />
                            </button>
                        </div>

                        <input
                            type="text"
                            value={setting.value}
                            onChange={(e) => handleUpdateSetting(setting.key, e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                        />
                    </div>
                ))}

                {activeGroup === 'security' && (
                    <div className="glass-dark p-6 rounded-2xl">
                        <div className="flex items-center gap-3 mb-6">
                            <Key className="w-6 h-6 text-red-500" />
                            <div>
                                <h3 className="text-lg font-bold text-white">Change Admin Password</h3>
                                <p className="text-xs text-slate-500">Update your login credentials securely.</p>
                            </div>
                        </div>

                        <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
                            <div>
                                <label className="block text-sm text-slate-400 mb-1">Current Password</label>
                                <input
                                    type="password"
                                    required
                                    value={passwordForm.currentPassword}
                                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-red-500 transition-all"
                                    placeholder="Enter current password"
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-slate-400 mb-1">New Password</label>
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    value={passwordForm.newPassword}
                                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-red-500 transition-all"
                                    placeholder="Enter new password (min 6 chars)"
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-slate-400 mb-1">Confirm New Password</label>
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    value={passwordForm.confirmPassword}
                                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-red-500 transition-all"
                                    placeholder="Confirm new password"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={passwordLoading}
                                className="w-full py-3 rounded-xl bg-gradient-to-r from-red-600 to-pink-600 text-white font-bold shadow-lg hover:shadow-red-500/30 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {passwordLoading ? 'Updating...' : <><Save className="w-4 h-4" /> Update Password</>}
                            </button>
                        </form>
                    </div>
                )}

                {filteredSettings.length === 0 && activeGroup !== 'security' && (
                    <div className="py-20 text-center text-white/20 border border-dashed border-white/10 rounded-3xl">
                        No settings found in this group yet.
                    </div>
                )}
            </div>
        </div>
    );
}

