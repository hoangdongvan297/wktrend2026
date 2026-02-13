'use client';

import Link from 'next/link';
import { Flame, TrendingUp, Clock, Search, Menu, Music2, Archive, Play, X, User, FileText, DollarSign, LucideIcon } from 'lucide-react';
import CountrySelector from './CountrySelector';
import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

const iconMap: Record<string, LucideIcon> = {
    Flame, TrendingUp, Clock, Search, Menu, Music2, Archive, Play, X, User, FileText, DollarSign
};

interface HeaderProps {
    menuItems?: any[];
    title?: string;
    tagline?: string;
}

export default function Header({ menuItems = [], title = 'WKTrend', tagline = 'Analytics' }: HeaderProps) {
    const router = useRouter();
    const pathname = usePathname();
    const [selectedCountry, setSelectedCountry] = useState('US');
    const [scrolled, setScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);

        const saved = localStorage.getItem('selectedCountry');
        if (saved) {
            setSelectedCountry(saved);
        }
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleCountryChange = (country: string) => {
        setSelectedCountry(country);
        localStorage.setItem('selectedCountry', country);
        window.dispatchEvent(new CustomEvent('countryChanged', { detail: country }));

        // Dynamic navigation based on current route
        if (pathname?.startsWith('/trending/')) {
            router.push(`/trending/${country}`);
        } else if (pathname?.startsWith('/velocity/')) {
            router.push(`/velocity/${country}`);
        } else if (pathname?.startsWith('/youtube-music/')) {
            router.push(`/youtube-music/${country}`);
        } else if (pathname === '/youtube-music') {
            router.push(`/youtube-music/${country}`);
        }
    };

    const navItems = menuItems.map((item: any) => ({
        ...item,
        icon: iconMap[item.icon] || TrendingUp
    }));

    return (
        <header
            className={`sticky top-0 z-50 transition-all duration-500 ${scrolled ? 'py-2 px-4' : 'py-4 px-0'
                }`}
        >
            <div
                className={`container-custom transition-all duration-500 ${scrolled
                    ? 'bg-white/70 dark:bg-black/70 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-2xl rounded-3xl'
                    : 'bg-transparent border-transparent'
                    }`}
            >
                <div className="flex items-center justify-between h-14 md:h-16">
                    {/* Logo Area */}
                    <Link href="/" className="flex items-center gap-3 group relative">
                        <motion.div
                            whileHover={{ scale: 1.05, rotate: 5 }}
                            whileTap={{ scale: 0.95 }}
                            className="w-9 h-9 md:w-11 md:h-11 rounded-xl bg-gradient-to-br from-red-500 via-purple-600 to-blue-500 flex items-center justify-center shadow-lg relative overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <TrendingUp className="w-5 h-5 md:w-6 md:h-6 text-white relative z-10" strokeWidth={3} />
                        </motion.div>
                        <div className="flex flex-col">
                            <span className="text-lg md:text-xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400 leading-none">
                                {title}
                            </span>
                            <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 tracking-widest uppercase">
                                {tagline}
                            </span>
                        </div>
                    </Link>

                    {/* Desktop nav */}
                    <nav className="hidden lg:flex items-center gap-1 ml-auto mr-4 bg-white/50 dark:bg-white/5 px-2 py-1 rounded-2xl border border-black/5 dark:border-white/5 relative">
                        {navItems.map((item: any) => {
                            const isActive = pathname === item.href;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`
                                        relative flex items-center gap-1.5 px-3 py-2 rounded-xl text-[14px] font-bold transition-all duration-300 group whitespace-nowrap
                                        ${isActive ? 'text-black dark:text-white' : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-300'}
                                    `}
                                >
                                    {isActive && (
                                        <motion.div
                                            layoutId="active-pill"
                                            className="absolute inset-0 bg-white dark:bg-white/10 shadow-sm rounded-xl z-0"
                                            transition={{ type: 'spring', bounce: 0.25, duration: 0.5 }}
                                        />
                                    )}
                                    <item.icon className={`w-4 h-4 relative z-10 transition-colors ${isActive ? item.color : 'group-hover:' + item.color}`} />
                                    <span className="relative z-10">{item.label}</span>
                                </Link>
                            )
                        })}
                    </nav>

                    {/* Right Actions */}
                    <div className="flex items-center gap-2 md:gap-4">
                        <div className="block">
                            <CountrySelector
                                selectedCountry={selectedCountry}
                                onSelect={handleCountryChange}
                            />
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className="lg:hidden w-10 h-10 flex items-center justify-center rounded-2xl bg-white dark:bg-white/10 transition-all text-gray-700 dark:text-gray-300 border border-black/5 dark:border-white/10"
                        >
                            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                        </motion.button>
                    </div>
                </div>

                {/* Mobile Menu Overlay */}
                <AnimatePresence>
                    {isMobileMenuOpen && (
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="lg:hidden absolute top-full left-4 right-4 mt-2 p-4 bg-white/90 dark:bg-black/90 backdrop-blur-2xl rounded-3xl border border-white/20 dark:border-white/10 shadow-2xl z-40"
                        >
                            <nav className="flex flex-col gap-2">
                                {navItems.map((item: any) => (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className={`flex items-center gap-3 p-4 rounded-2xl transition-all font-bold ${pathname === item.href
                                            ? 'bg-black/5 dark:bg-white/10 text-black dark:text-white'
                                            : 'text-gray-500'
                                            }`}
                                    >
                                        <item.icon className={`w-5 h-5 ${item.color}`} />
                                        <span>{item.label}</span>
                                    </Link>
                                ))}
                            </nav>
                            <div className="w-full flex justify-center">
                                <Link
                                    href="/admin/login"
                                    className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-red-500 to-purple-600 rounded-xl text-white text-sm font-bold shadow-lg w-full justify-center"
                                >
                                    <User className="w-4 h-4" />
                                    Login
                                </Link>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </header>
    );
}
