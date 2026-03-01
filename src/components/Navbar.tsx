'use client'

import { useState, useEffect, FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ShoppingCart, Menu, X, Search, User as UserIcon, ShieldCheck } from "lucide-react";

import { useCartStore } from "@/lib/stores/cart";
import { createClient } from "@/utils/supabase/client";
import type { User } from "@supabase/supabase-js";

export default function Navbar({ initialUser = null }: { initialUser?: User | null }) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [isMounted, setIsMounted] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const router = useRouter();

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        const trimmed = searchQuery.trim();
        if (trimmed) {
            router.push(`/catalog?q=${encodeURIComponent(trimmed)}`);
            setSearchQuery('');
            setMobileMenuOpen(false);
        }
    };

    useEffect(() => {
        // eslint-disable-next-line
        setIsMounted(true);
    }, []);

    const handleLogout = async () => {
        const supabase = createClient();
        await supabase.auth.signOut();
        window.location.reload(); // Refresh to clear state properly
    };

    const items = useCartStore((state) => state.items);
    const toggleCart = useCartStore((state) => state.toggleCart);

    const cartCount = isMounted ? items.reduce((count, item) => count + item.cartQuantity, 0) : 0;
    const cartTotal = isMounted ? items.reduce((total, item) => total + (item.price * item.cartQuantity), 0) : 0;

    return (
        <header className="w-full flex flex-col font-sans sticky top-0 z-50">
            {/* Top Bar — Friendly green with warm feel */}
            <div className="bg-[#1a7a4c] text-white text-xs font-medium py-2.5 px-4 flex justify-between items-center w-full">
                <div className="hidden md:flex gap-3 items-center opacity-90">
                    <span className="flex items-center gap-1.5">123 TCG Avenue, Card City</span>
                    <span className="text-white/40">|</span>
                    <Link href="/events" className="hover:text-white/80 transition-colors">Store Events</Link>
                </div>
                <div className="flex gap-3 items-center justify-end w-full md:w-auto">
                    {initialUser ? (
                        <>
                            <span className="font-semibold flex items-center gap-1.5">
                                <UserIcon className="w-3.5 h-3.5" /> {initialUser.user_metadata?.full_name || 'My Account'}
                            </span>
                            {initialUser.app_metadata?.role === 'admin' && (
                                <>
                                    <Link href="/admin/orders" className="hover:text-white/80 transition-colors flex items-center gap-1">
                                        <ShieldCheck className="w-3.5 h-3.5" /> Admin
                                    </Link>
                                    <span className="text-white/40">|</span>
                                </>
                            )}
                            <Link href="/dashboard" className="hover:text-white/80 transition-colors">
                                Dashboard
                            </Link>
                            <span className="text-white/40">|</span>
                            <button onClick={handleLogout} className="hover:text-white/80 transition-colors">
                                Log Out
                            </button>
                        </>
                    ) : (
                        <>
                            <Link href="/login" className="hover:text-white/80 transition-colors font-semibold">Log In</Link>
                            <span className="text-white/50">or</span>
                            <Link href="/login" className="hover:text-white/80 transition-colors font-semibold">Register</Link>
                        </>
                    )}
                </div>
            </div>

            {/* Main Header — Clean white with warm shadow */}
            <div className="bg-white py-3 px-4 w-full border-b border-gray-100 shadow-sm">
                <div className="max-w-[1400px] mx-auto flex justify-between items-center gap-4">

                    {/* Logo */}
                    <Link href="/" className="flex-shrink-0 flex items-center gap-3">
                        <div className="rounded-xl overflow-hidden shadow-sm border border-gray-100 flex items-center justify-center bg-white cursor-pointer relative w-[45px] h-[45px] md:w-[55px] md:h-[55px]">
                            <Image src="/logo.jpg" alt="Card Central" fill sizes="55px" className="object-contain" priority />
                        </div>
                        <div className="hidden sm:block">
                            <h1 className="text-lg font-bold text-[#1a1a2e] leading-tight">Card Central</h1>
                            <p className="text-[10px] text-gray-400 font-medium tracking-wide">Cafe & Collectibles</p>
                        </div>
                    </Link>

                    {/* Search Bar — Friendly rounded */}
                    <form onSubmit={handleSearch} className="flex-1 max-w-lg hidden md:flex justify-center mx-6">
                        <div className="relative w-full">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search for cards, sets, or products..."
                                className="w-full bg-gray-50 text-gray-800 border border-gray-200 px-5 py-2.5 text-sm focus:outline-none focus:border-[#1a7a4c] focus:ring-2 focus:ring-[#1a7a4c]/20 transition-all rounded-full placeholder-gray-400"
                            />
                            <button type="submit" className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-[#1a7a4c] text-white p-2 rounded-full hover:bg-[#15633e] transition-colors">
                                <Search className="w-4 h-4" />
                            </button>
                        </div>
                    </form>

                    {/* Cart */}
                    <div className="flex items-center gap-4">
                        <button
                            onClick={toggleCart}
                            className="flex items-center gap-2.5 text-[#1a1a2e] group cursor-pointer hover:bg-gray-50 px-3 py-2 rounded-xl transition-colors"
                        >
                            <div className="relative">
                                <ShoppingCart className="w-5 h-5 text-gray-600 group-hover:text-[#1a7a4c] transition-colors" />
                                {cartCount > 0 && (
                                    <span className="absolute -top-2 -right-2 bg-[#1a7a4c] text-white text-[10px] font-bold h-5 w-5 flex items-center justify-center rounded-full shadow-sm">
                                        {cartCount}
                                    </span>
                                )}
                            </div>
                            <div className="hidden lg:flex flex-col items-start leading-none">
                                <span className="text-[10px] text-gray-400 font-medium mb-0.5">Cart</span>
                                <span className="text-sm font-bold text-[#1a1a2e]">₱{cartTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                            </div>
                        </button>

                        {/* Mobile Menu Toggle */}
                        <button
                            className="md:hidden text-[#1a1a2e] ml-1"
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        >
                            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>

                </div>
            </div>

            {/* Navigation — Soft category pills */}
            <nav className="bg-white hidden md:block w-full border-b border-gray-100">
                <div className="max-w-[1400px] mx-auto flex items-center px-4 py-2 gap-1">
                    <Link href="/catalog?category=pokemon" className="px-5 py-2 text-sm font-semibold text-gray-600 hover:text-[#1a7a4c] hover:bg-[#e8f5ee] rounded-full transition-all">
                        Pokémon
                    </Link>
                    <Link href="/catalog?category=onepiece" className="px-5 py-2 text-sm font-semibold text-gray-600 hover:text-[#1a7a4c] hover:bg-[#e8f5ee] rounded-full transition-all">
                        One Piece
                    </Link>
                    <Link href="/catalog?category=nba" className="px-5 py-2 text-sm font-semibold text-gray-600 hover:text-[#1a7a4c] hover:bg-[#e8f5ee] rounded-full transition-all">
                        NBA Cards
                    </Link>

                    <div className="ml-auto">
                        <Link href="/catalog" className="px-5 py-2 text-sm font-semibold text-[#1a7a4c] hover:bg-[#e8f5ee] rounded-full transition-all">
                            View All →
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Mobile Search */}
            <form onSubmit={handleSearch} className="md:hidden w-full bg-white p-3 border-b border-gray-100">
                <div className="relative w-full">
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search cards..."
                        className="w-full bg-gray-50 text-gray-800 px-5 py-2.5 text-sm focus:outline-none rounded-full border border-gray-200 placeholder-gray-400"
                    />
                    <button type="submit" className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-[#1a7a4c] text-white p-2 rounded-full">
                        <Search className="w-4 h-4" />
                    </button>
                </div>
            </form>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <div className="md:hidden bg-white text-[#1a1a2e] px-4 pb-4 absolute top-full left-0 w-full z-50 border-b border-gray-100 shadow-lg rounded-b-2xl">
                    <Link href="/catalog?category=pokemon" className="flex items-center gap-3 py-3.5 border-b border-gray-100 text-sm font-semibold">Pokémon</Link>
                    <Link href="/catalog?category=onepiece" className="flex items-center gap-3 py-3.5 border-b border-gray-100 text-sm font-semibold">One Piece</Link>
                    <Link href="/catalog?category=nba" className="flex items-center gap-3 py-3.5 text-sm font-semibold">NBA Cards</Link>
                </div>
            )}
        </header>
    );
}
