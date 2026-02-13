'use client';

import { useState, useEffect } from 'react';
import { Menu, Plus, Trash2, Edit2, Save, MoveUp, MoveDown, Globe, Layout } from 'lucide-react';

interface IMenuItem {
    label: string;
    href: string;
    icon?: string;
    color?: string;
}

interface IMenu {
    _id?: string;
    name: string;
    location: 'header' | 'footer' | 'sidebar' | 'custom';
    items: IMenuItem[];
}

export default function MenuManagementPage() {
    const [menus, setMenus] = useState<IMenu[]>([]);
    const [selectedMenu, setSelectedMenu] = useState<IMenu | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMenus();
    }, []);

    const fetchMenus = async () => {
        try {
            const res = await fetch('/api/admin/menus');
            const data = await res.json();
            if (Array.isArray(data)) {
                setMenus(data);
                if (data.length > 0) setSelectedMenu(data[0]);
            }
        } catch (error) {
            console.error('Error fetching menus:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddItem = () => {
        if (!selectedMenu) return;
        const newItem: IMenuItem = { label: 'New Link', href: '/' };
        const updatedMenu = { ...selectedMenu, items: [...selectedMenu.items, newItem] };
        setSelectedMenu(updatedMenu);
    };

    const handleUpdateItem = (index: number, field: keyof IMenuItem, value: string) => {
        if (!selectedMenu) return;
        const updatedItems = [...selectedMenu.items];
        updatedItems[index] = { ...updatedItems[index], [field]: value };
        setSelectedMenu({ ...selectedMenu, items: updatedItems });
    };

    const handleRemoveItem = (index: number) => {
        if (!selectedMenu) return;
        const updatedItems = selectedMenu.items.filter((_, i) => i !== index);
        setSelectedMenu({ ...selectedMenu, items: updatedItems });
    };

    const handleSave = async () => {
        if (!selectedMenu) return;
        try {
            const res = await fetch('/api/admin/menus', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(selectedMenu),
            });
            if (res.ok) {
                alert('Menu saved successfully!');
                fetchMenus();
            }
        } catch (error) {
            console.error('Error saving menu:', error);
        }
    };

    if (loading) return <div className="p-8 text-white">Loading Menus...</div>;

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Appearance Manager</h1>
                    <p className="text-slate-400">Customize your navigation menus and site layout.</p>
                </div>
                <button
                    onClick={handleSave}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold shadow-lg hover:shadow-blue-500/20 transition-all"
                >
                    <Save className="w-5 h-5" />
                    Save All Changes
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Menu List */}
                <div className="space-y-4">
                    <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                        <Layout className="w-5 h-5 text-blue-400" />
                        Select Menu
                    </h2>
                    {menus.map((menu) => (
                        <button
                            key={menu._id}
                            onClick={() => setSelectedMenu(menu)}
                            className={`w-full p-4 rounded-xl text-left border transition-all ${selectedMenu?._id === menu._id
                                ? 'bg-blue-600/20 border-blue-500 text-white shadow-lg'
                                : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                                }`}
                        >
                            <div className="font-bold">{menu.name}</div>
                            <div className="text-xs uppercase opacity-60 tracking-widest">{menu.location}</div>
                        </button>
                    ))}
                    <button className="w-full p-4 rounded-xl border border-dashed border-white/20 text-slate-500 hover:text-white hover:border-white/40 transition-all flex items-center justify-center gap-2">
                        <Plus className="w-4 h-4" />
                        Create New Menu
                    </button>
                </div>

                {/* Menu Editor */}
                <div className="lg:col-span-2 space-y-4">
                    {selectedMenu ? (
                        <div className="glass-dark p-6 rounded-2xl">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-xl font-bold text-white">Editor: {selectedMenu.name}</h3>
                                <button
                                    onClick={handleAddItem}
                                    className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 font-bold"
                                >
                                    <Plus className="w-4 h-4" />
                                    Add Link Item
                                </button>
                            </div>

                            <div className="space-y-3">
                                {selectedMenu.items.map((item, index) => (
                                    <div key={index} className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/10 group">
                                        <div className="flex flex-col gap-1 text-slate-600 group-hover:text-slate-400 transition-colors">
                                            <MoveUp className="w-4 h-4 cursor-pointer hover:text-white" />
                                            <MoveDown className="w-4 h-4 cursor-pointer hover:text-white" />
                                        </div>
                                        <div className="grid grid-cols-2 flex-1 gap-4">
                                            <div className="space-y-1">
                                                <label className="text-[10px] uppercase font-bold text-slate-500">Label</label>
                                                <input
                                                    type="text"
                                                    value={item.label}
                                                    onChange={(e) => handleUpdateItem(index, 'label', e.target.value)}
                                                    className="w-full bg-white/10 border-white/10 rounded-lg p-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <label className="text-[10px] uppercase font-bold text-slate-500">URL / Route</label>
                                                <input
                                                    type="text"
                                                    value={item.href}
                                                    onChange={(e) => handleUpdateItem(index, 'href', e.target.value)}
                                                    className="w-full bg-white/10 border-white/10 rounded-lg p-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                                                />
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleRemoveItem(index)}
                                            className="p-2 text-red-400/40 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                                {selectedMenu.items.length === 0 && (
                                    <div className="py-12 text-center text-slate-500 border border-dashed border-white/10 rounded-xl">
                                        No items in this menu yet. Click "Add Link Item" to start.
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="glass-dark p-6 rounded-2xl flex items-center justify-center p-20 text-slate-500">
                            Select a menu from the left to start editing.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

