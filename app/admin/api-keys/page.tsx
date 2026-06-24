'use client';

import { useState, useEffect } from 'react';
import { Key, Activity, CheckCircle, AlertTriangle, Plus, Trash2, X, RefreshCw } from 'lucide-react';

interface APIKey {
    _id: string;
    name: string;
    key: string;
    provider: 'youtube' | 'openrouter' | 'tiktok' | 'spotify' | 'rapidapi' | 'apple-music';
    quotaUsed: number;
    quotaLimit: number;
    status: 'active' | 'warning' | 'exhausted';
    isActive: boolean;
    lastUsed?: string;
}

export default function APIKeysPage() {
    const [apiKeys, setApiKeys] = useState<APIKey[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    // Form State
    const [newKeyName, setNewKeyName] = useState('');
    const [newKeyValue, setNewKeyValue] = useState('');
    const [selectedProvider, setSelectedProvider] = useState('youtube');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchKeys();
    }, []);

    const fetchKeys = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/admin/api-keys');
            if (res.ok) {
                const data = await res.json();
                setApiKeys(data);
            }
        } catch (error) {
            console.error('Error fetching keys:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddKey = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newKeyName || !newKeyValue) return;

        setSubmitting(true);
        try {
            const res = await fetch('/api/admin/api-keys', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: newKeyName,
                    key: newKeyValue,
                    provider: selectedProvider
                })
            });

            if (res.ok) {
                setNewKeyName('');
                setNewKeyValue('');
                setSelectedProvider('youtube');
                setIsAddModalOpen(false);
                fetchKeys();
            } else {
                alert('Failed to add key');
            }
        } catch (error) {
            console.error('Error adding key:', error);
            alert('Error adding key');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteKey = async (id: string, name: string) => {
        if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;

        console.log('Deleting key with ID:', id);

        try {
            const res = await fetch(`/api/admin/api-keys?id=${id}`, {
                method: 'DELETE'
            });

            if (res.ok) {
                console.log('Delete successful');
                fetchKeys();
            } else {
                const err = await res.json();
                console.error('Delete failed:', err);
                alert(`Failed to delete key: ${err.error || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('Error deleting key:', error);
            alert('Error deleting key. Check console for details.');
        }
    };

    // Derived stats
    const totalKeys = apiKeys.length;
    const activeKeys = apiKeys.filter(k => k.isActive).length;
    const totalQuotaUsed = apiKeys.reduce((acc, k) => acc + (k.quotaUsed || 0), 0);
    const totalQuotaLimit = apiKeys.reduce((acc, k) => acc + (k.quotaLimit || 10000), 0);
    const avgQuotaPercentage = totalKeys > 0 ? Math.round((totalQuotaUsed / totalQuotaLimit) * 100) : 0;

    const getProviderIcon = (provider: string) => {
        switch (provider) {
            case 'tiktok': return '🎵';
            case 'spotify': return '🎧';
            case 'rapidapi': return '🚀';
            case 'openrouter': return '🤖';
            case 'apple-music': return '🍎';
            default: return <Key className="w-6 h-6" />;
        }
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">
                        API Keys Management
                    </h1>
                    <p className="text-slate-400">
                        Monitor and manage API keys for various services
                    </p>
                </div>

                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="btn-primary flex items-center gap-2"
                >
                    <Plus className="w-4 h-4" />
                    Add New Key
                </button>
            </div>

            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-dark p-6 rounded-2xl">
                    <div className="flex items-center gap-3 mb-2">
                        <Key className="w-5 h-5 text-neon-blue" />
                        <span className="text-slate-400 text-sm">Total Keys</span>
                    </div>
                    <p className="text-3xl font-bold text-white max-w-full overflow-hidden text-ellipsis">{totalKeys}</p>
                </div>

                <div className="glass-dark p-6 rounded-2xl">
                    <div className="flex items-center gap-3 mb-2">
                        <Activity className="w-5 h-5 text-neon-green" />
                        <span className="text-slate-400 text-sm">Active Keys</span>
                    </div>
                    <p className="text-3xl font-bold text-white max-w-full overflow-hidden text-ellipsis">
                        {activeKeys}
                    </p>
                </div>

                <div className="glass-dark p-6 rounded-2xl">
                    <div className="flex items-center gap-3 mb-2">
                        <AlertTriangle className="w-5 h-5 text-neon-yellow" />
                        <span className="text-slate-400 text-sm">Total Quota Used</span>
                    </div>
                    <p className="text-3xl font-bold text-white max-w-full overflow-hidden text-ellipsis">
                        {avgQuotaPercentage}%
                    </p>
                </div>
            </div>

            {/* API Keys List */}
            <div className="space-y-4">
                {loading ? (
                    <div className="text-white text-center py-8">Loading keys...</div>
                ) : apiKeys.length === 0 ? (
                    <div className="text-white/40 text-center py-8">No API keys found. Add one to get started.</div>
                ) : (
                    apiKeys.map((apiKey) => {
                        const quotaPercentage = (apiKey.quotaUsed / (apiKey.quotaLimit || 10000)) * 100;
                        const isWarning = quotaPercentage > 80;

                        return (
                            <div key={apiKey._id} className="glass-dark p-6 rounded-2xl group relative">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center gap-3 max-w-[70%]">
                                        <div
                                            className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${isWarning
                                                ? 'bg-neon-yellow/20 text-neon-yellow'
                                                : 'bg-neon-green/20 text-neon-green'
                                                }`}
                                        >
                                            {typeof getProviderIcon(apiKey.status) === 'string' ? (
                                                <span className="text-2xl">{getProviderIcon(apiKey.status)}</span> // Fallback if provider field missing
                                            ) : (
                                                getProviderIcon(apiKey.provider || 'youtube')
                                            )}
                                        </div>
                                        <div className="overflow-hidden">
                                            <h3 className="font-semibold text-white truncate">
                                                {apiKey.name}
                                                <span className="ml-2 text-xs bg-white/10 px-2 py-0.5 rounded text-slate-300">
                                                    {apiKey.provider || 'youtube'}
                                                </span>
                                            </h3>
                                            <p className="text-slate-500 text-sm font-mono truncate">
                                                {apiKey.key.substring(0, 8)}...{apiKey.key.substring(apiKey.key.length - 4)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        {apiKey.isActive ? (
                                            <span className="px-3 py-1 rounded-full bg-neon-green/20 text-neon-green text-sm flex items-center gap-1">
                                                <CheckCircle className="w-3 h-3" />
                                                Active
                                            </span>
                                        ) : (
                                            <span className="px-3 py-1 rounded-full bg-neon-yellow/20 text-neon-yellow text-sm flex items-center gap-1">
                                                <AlertTriangle className="w-3 h-3" />
                                                Inactive
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Quota Progress */}
                                <div className="mb-3">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-slate-400 text-sm">Quota Usage</span>
                                        <span className="text-white font-semibold text-sm">
                                            {apiKey.quotaUsed?.toLocaleString() || 0} /{' '}
                                            {apiKey.quotaLimit?.toLocaleString() || 10000}
                                        </span>
                                    </div>
                                    <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                                        <div
                                            className={`h-full transition-all ${isWarning
                                                ? 'bg-gradient-to-r from-neon-yellow to-neon-pink'
                                                : 'bg-gradient-to-r from-neon-green to-neon-blue'
                                                }`}
                                            style={{ width: `${Math.min(quotaPercentage, 100)}%` }}
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-3 border-t border-white/10">
                                    <span className="text-slate-500 text-sm">
                                        Last used: {apiKey.lastUsed ? new Date(apiKey.lastUsed).toLocaleDateString() : 'Never'}
                                        <div className="text-[10px] opacity-30 mt-1 font-mono">{apiKey._id}</div>
                                    </span>

                                    <button
                                        onClick={() => handleDeleteKey(apiKey._id, apiKey.name)}
                                        className="btn-ghost text-sm px-3 py-1 text-neon-pink hover:bg-neon-pink/10 flex items-center gap-1"
                                    >
                                        <Trash2 className="w-3 h-3" />
                                        Remove
                                    </button>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Add Key Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                    <div className="glass-dark w-full max-w-md relative animate-in fade-in zoom-in duration-200">
                        <button
                            onClick={() => setIsAddModalOpen(false)}
                            className="absolute top-4 right-4 text-white/40 hover:text-white"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <h2 className="text-xl font-bold text-white mb-6">Add New API Key</h2>

                        <form onSubmit={handleAddKey} className="space-y-4">
                            <div>
                                <label className="block text-sm text-white/60 mb-1">Provider</label>
                                <select
                                    value={selectedProvider}
                                    onChange={(e) => setSelectedProvider(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-neon-blue"
                                >
                                    <option value="youtube" className="bg-slate-900 text-white">YouTube Data API</option>
                                    <option value="tiktok" className="bg-slate-900 text-white">TikTok API</option>
                                    <option value="spotify" className="bg-slate-900 text-white">Spotify API</option>
                                    <option value="rapidapi" className="bg-slate-900 text-white">RapidAPI (General)</option>
                                    <option value="apple-music" className="bg-slate-900 text-white">Apple Music API</option>
                                    <option value="openrouter" className="bg-slate-900 text-white">OpenRouter (Free Models)</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm text-white/60 mb-1">Key Name</label>
                                <input
                                    type="text"
                                    value={newKeyName}
                                    onChange={(e) => setNewKeyName(e.target.value)}
                                    placeholder="e.g. My TikTok Token"
                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-neon-blue"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-white/60 mb-1">API Key</label>
                                <input
                                    type="text"
                                    value={newKeyValue}
                                    onChange={(e) => setNewKeyValue(e.target.value)}
                                    placeholder="Paste key here..."
                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-neon-blue font-mono"
                                    required
                                />
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsAddModalOpen(false)}
                                    className="flex-1 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="flex-1 btn-primary"
                                >
                                    {submitting ? 'Adding...' : 'Add Key'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
