'use client'

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Package, ShoppingBag, LayoutDashboard, ShieldCheck, LogOut, Store, Menu, X } from "lucide-react"
import { Toaster } from 'sonner'

import type { User } from "@supabase/supabase-js"

export default function AdminClientLayout({
    children,
    user,
    pendingOrders = 0,
    outOfStock = 0,
}: {
    children: React.ReactNode;
    user: User | null;
    pendingOrders?: number;
    outOfStock?: number;
}) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false)
    const pathname = usePathname()

    // Close mobile sidebar on navigation
    useEffect(() => {
        setIsSidebarOpen(false)
    }, [pathname])

    return (
        <div className="flex min-h-screen bg-[#0a0a0a] text-white font-sans">
            {/* Mobile Backdrop */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/60 z-30 md:hidden backdrop-blur-sm transition-opacity"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Admin Sidebar */}
            <aside className={`w-64 bg-[#111] border-r border-[#1c1c1c] flex flex-col fixed top-0 left-0 h-screen z-40 transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
                {/* Mobile Close Button */}
                <button
                    className="md:hidden absolute top-4 right-4 p-2 text-gray-400 hover:text-white"
                    onClick={() => setIsSidebarOpen(false)}
                >
                    <X className="w-5 h-5" />
                </button>

                {/* Branding */}
                <div className="p-5 border-b border-[#1c1c1c] flex items-center gap-3">
                    <div className="bg-[#143a24] p-2.5 rounded-lg shrink-0">
                        <ShieldCheck className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="font-black uppercase tracking-tight text-sm leading-none">Card Central</h1>
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold flex items-center gap-1 mt-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
                            Admin Console
                        </p>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-3 flex flex-col gap-1 overflow-y-auto">
                    <p className="text-[9px] text-gray-600 uppercase tracking-widest font-bold px-4 pt-3 pb-2">Main</p>
                    <Link
                        href="/admin"
                        className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-sm font-medium group ${pathname === '/admin'
                            ? 'bg-[#143a24] text-white'
                            : 'text-gray-300 hover:text-white hover:bg-[#1a1a1a]'
                            }`}
                    >
                        <LayoutDashboard className={`w-4 h-4 transition-colors ${pathname === '/admin' ? 'text-emerald-400' : 'text-gray-500 group-hover:text-emerald-400'}`} />
                        Overview
                    </Link>

                    <p className="text-[9px] text-gray-600 uppercase tracking-widest font-bold px-4 pt-5 pb-2">Management</p>
                    <Link
                        href="/admin/orders"
                        className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-sm font-medium group ${pathname === '/admin/orders'
                            ? 'bg-[#143a24] text-white'
                            : 'text-gray-300 hover:text-white hover:bg-[#1a1a1a]'
                            }`}
                    >
                        <ShoppingBag className={`w-4 h-4 transition-colors ${pathname === '/admin/orders' ? 'text-emerald-400' : 'text-gray-500 group-hover:text-emerald-400'}`} />
                        Orders
                        {pendingOrders > 0 && (
                            <span className="ml-auto bg-amber-900/30 text-amber-400 text-[9px] font-bold min-w-[18px] h-[18px] rounded-full flex items-center justify-center border border-amber-900/50 px-1">
                                {pendingOrders}
                            </span>
                        )}
                    </Link>
                    <Link
                        href="/admin/products"
                        className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-sm font-medium group ${pathname === '/admin/products'
                            ? 'bg-[#143a24] text-white'
                            : 'text-gray-300 hover:text-white hover:bg-[#1a1a1a]'
                            }`}
                    >
                        <Package className={`w-4 h-4 transition-colors ${pathname === '/admin/products' ? 'text-emerald-400' : 'text-gray-500 group-hover:text-emerald-400'}`} />
                        Products
                        {outOfStock > 0 && (
                            <span className="ml-auto bg-red-900/30 text-red-400 text-[9px] font-bold min-w-[18px] h-[18px] rounded-full flex items-center justify-center border border-red-900/50 px-1">
                                {outOfStock}
                            </span>
                        )}
                    </Link>

                    <p className="text-[9px] text-gray-600 uppercase tracking-widest font-bold px-4 pt-5 pb-2">Quick Links</p>
                    <Link
                        href="/"
                        className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-[#1a1a1a] transition-colors text-sm font-medium text-gray-300 hover:text-white group"
                    >
                        <Store className="w-4 h-4 text-gray-500 group-hover:text-emerald-400 transition-colors" />
                        View Storefront
                    </Link>
                </nav>

                {/* User Info + Sign Out */}
                <div className="p-4 border-t border-[#1c1c1c]">
                    <div className="flex items-center gap-3 mb-3 px-1">
                        <div className="w-8 h-8 rounded-full bg-[#143a24] flex items-center justify-center text-xs font-bold uppercase">
                            {user?.user_metadata?.full_name?.charAt(0) || 'A'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold truncate">{user?.user_metadata?.full_name || 'Admin'}</p>
                            <p className="text-[10px] text-gray-500 truncate">{user?.email}</p>
                        </div>
                    </div>
                    <form action="/api/auth/signout" method="POST">
                        <button
                            type="submit"
                            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1a1a1a] hover:bg-red-950/30 border border-[#1c1c1c] hover:border-red-900/50 text-gray-400 hover:text-red-400 transition-all text-xs font-bold uppercase tracking-wider"
                        >
                            <LogOut className="w-3.5 h-3.5" />
                            Sign Out
                        </button>
                    </form>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
                {/* Top Header Bar */}
                <header className="h-14 bg-[#111] border-b border-[#1c1c1c] flex items-center justify-between px-6 sticky top-0 z-30">
                    <div className="flex items-center gap-2">
                        <button
                            className="md:hidden bg-[#143a24] p-1.5 rounded mr-2 hover:bg-[#1b4e30] transition-colors"
                            onClick={() => setIsSidebarOpen(true)}
                            aria-label="Open mobile menu"
                        >
                            <Menu className="w-4 h-4 text-white" />
                        </button>
                        <span className="text-xs text-gray-500 uppercase tracking-widest font-bold">Admin Console</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-xs text-gray-400 hidden sm:inline">
                            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </span>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 p-6 md:p-8 lg:p-10 overflow-x-hidden">
                    <div className="max-w-[1400px] mx-auto">
                        {children}
                    </div>
                </main>
            </div>
            <Toaster theme="dark" position="top-right" />
        </div>
    )
}
