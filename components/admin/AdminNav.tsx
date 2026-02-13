'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Key, FileText, LogOut, Menu, X, Settings, Palette, Image, DollarSign, MessageSquare, BarChart3, CloudLightning } from 'lucide-react';
import { useState } from 'react';

export default function AdminNav() {
    const pathname = usePathname();
    const router = useRouter();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const navItems = [
        {
            name: 'Dashboard',
            href: '/admin',
            icon: LayoutDashboard,
        },
        {
            name: 'Posts',
            href: '/admin/posts',
            icon: FileText,
        },
        {
            name: 'Media',
            href: '/admin/media',
            icon: Image as any, // Temporary fix for icon type
        },
        {
            name: 'Appearance',
            href: '/admin/menus',
            icon: Palette,
        },
        {
            name: 'Analytics',
            href: '/admin/analytics/content',
            icon: BarChart3,
        },
        {
            name: 'Comments',
            href: '/admin/comments',
            icon: MessageSquare,
        },
        {
            name: 'Scrapers',
            href: '/admin/scrapers',
            icon: CloudLightning,
        },
        {
            name: 'API Keys',
            href: '/admin/api-keys',
            icon: Key,
        },
        {
            name: 'Ads',
            href: '/admin/ads',
            icon: DollarSign,
        },
        {
            name: 'Settings',
            href: '/admin/settings',
            icon: Settings,
        },
    ];

    const handleLogout = async () => {
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
            router.push('/admin/login');
            router.refresh();
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    return (
        <nav className="glass-dark border-b border-white/10 sticky top-0 z-50">
            <div className="container-custom">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link href="/admin" className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                            <LayoutDashboard className="w-5 h-5 text-white" />
                        </div>
                        <span className="font-bold text-white text-lg">WKTrend Admin</span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-6">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = pathname === item.href;

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${isActive
                                        ? 'bg-gradient-primary text-white'
                                        : 'text-white/70 hover:text-white hover:bg-white/5'
                                        }`}
                                >
                                    <Icon className="w-4 h-4" />
                                    {item.name}
                                </Link>
                            );
                        })}

                        {/* Logout Button */}
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg text-neon-pink hover:bg-neon-pink/10 transition-all"
                        >
                            <LogOut className="w-4 h-4" />
                            Logout
                        </button>
                    </div>

                    {/* Mobile Menu Toggle */}
                    <button
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="md:hidden btn-ghost p-2"
                    >
                        {mobileMenuOpen ? (
                            <X className="w-5 h-5" />
                        ) : (
                            <Menu className="w-5 h-5" />
                        )}
                    </button>
                </div>

                {/* Mobile Navigation */}
                {mobileMenuOpen && (
                    <div className="md:hidden py-4 space-y-2">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = pathname === item.href;

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={`flex items-center gap-2 px-4 py-3 rounded-lg transition-all ${isActive
                                        ? 'bg-gradient-primary text-white'
                                        : 'text-white/70 hover:text-white hover:bg-white/5'
                                        }`}
                                >
                                    <Icon className="w-4 h-4" />
                                    {item.name}
                                </Link>
                            );
                        })}

                        <button
                            onClick={() => {
                                handleLogout();
                                setMobileMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-2 px-4 py-3 rounded-lg text-neon-pink hover:bg-neon-pink/10 transition-all"
                        >
                            <LogOut className="w-4 h-4" />
                            Logout
                        </button>
                    </div>
                )}
            </div>
        </nav>
    );
}
