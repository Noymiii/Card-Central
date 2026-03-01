'use client'

import Link from "next/link";
import { ShieldCheck, Zap, Clock } from "lucide-react";

export function Hero() {
    return (
        <section className="relative w-full home-dark py-16 lg:py-28 overflow-hidden"
            style={{ backgroundImage: "url('/bg.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
            {/* Warm dark overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#1a1a2e]/90 via-[#1a1a2e]/85 to-[#16213e]/90 z-0"></div>

            <div className="max-w-[1400px] mx-auto px-4 flex flex-col lg:flex-row items-center gap-12 relative z-10 w-full">

                {/* Left Content */}
                <div className="w-full lg:w-1/2 flex flex-col items-start text-left">
                    <div className="inline-flex items-center gap-2 bg-[#1a7a4c]/20 border border-[#1a7a4c]/30 text-[#6ee7a8] text-xs font-semibold px-4 py-1.5 rounded-full mb-6">
                        Your favorite card shop, now online!
                    </div>

                    <h1 className="text-4xl lg:text-5xl font-extrabold leading-[1.15] text-white mb-5">
                        Welcome to <br />
                        <span className="text-[#4ade80]">Card Central</span> Cafe.
                    </h1>

                    <p className="text-gray-300 text-base lg:text-lg mb-8 max-w-md leading-relaxed">
                        A one-stop venue where collectors can hang out and enjoy the thrill of the hobby we love. Shop Pokémon, One Piece, and NBA cards!
                    </p>

                    <div className="flex flex-wrap gap-3">
                        <Link href="/catalog" className="bg-[#1a7a4c] text-white hover:bg-[#15633e] font-semibold text-sm px-7 py-3 rounded-xl transition-all hover:shadow-lg hover:shadow-[#1a7a4c]/30 hover:-translate-y-0.5">
                            Browse All Cards
                        </Link>
                        <Link href="/catalog?category=pokemon" className="border-2 border-white/20 text-white hover:bg-white/10 font-semibold text-sm px-7 py-3 rounded-xl transition-all backdrop-blur-sm">
                            New Arrivals
                        </Link>
                    </div>
                </div>

                {/* Right Content (Category Tiles) */}
                <div className="w-full lg:w-1/2 grid grid-cols-1 sm:grid-cols-2 gap-4">

                    {/* One Piece Card — Featured (spans 2 cols) */}
                    <Link href="/catalog?category=onepiece" className="relative group overflow-hidden sm:col-span-2 flex items-end p-7 min-h-[280px] rounded-2xl border border-white/10">
                        <div className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-[1.5s]" style={{ backgroundImage: "url('/onepiece.jpg')" }} />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent rounded-2xl" />
                        <div className="relative z-10 w-full flex justify-between items-end">
                            <div>
                                <h3 className="text-white font-bold text-2xl md:text-3xl mb-1">One Piece</h3>
                                <p className="text-sm text-gray-300 font-medium">TCG Singles & Sealed</p>
                            </div>
                            <span className="text-xs text-white bg-white/20 backdrop-blur-sm px-4 py-2 rounded-lg font-semibold group-hover:bg-[#1a7a4c] transition-colors">Shop →</span>
                        </div>
                    </Link>

                    {/* Pokemon */}
                    <Link href="/catalog?category=pokemon" className="relative group overflow-hidden flex items-end p-6 min-h-[200px] rounded-2xl border border-white/10">
                        <div className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-[1.5s]" style={{ backgroundImage: "url('/pokemon.jpg')" }} />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent rounded-2xl" />
                        <div className="relative z-10">
                            <h3 className="text-white font-bold text-xl mb-1">Pokémon</h3>
                            <span className="text-xs text-gray-300 font-medium group-hover:text-white transition-colors">Shop Collection →</span>
                        </div>
                    </Link>

                    {/* NBA */}
                    <Link href="/catalog?category=nba" className="relative group overflow-hidden flex items-end p-6 min-h-[200px] rounded-2xl border border-white/10">
                        <div className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-[1.5s]" style={{ backgroundImage: "url('/nba.jpg')" }} />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent rounded-2xl" />
                        <div className="relative z-10">
                            <h3 className="text-white font-bold text-xl mb-1">NBA Cards</h3>
                            <span className="text-xs text-gray-300 font-medium group-hover:text-white transition-colors">Shop Panini →</span>
                        </div>
                    </Link>
                </div>

            </div>
        </section>
    )
}

export function Features() {
    const features = [
        {
            icon: <ShieldCheck className="w-8 h-8" strokeWidth={1.5} />,
            title: "Checkout Protection",
            desc: "15-minute inventory lock so your singles won\u0027t get sniped while you\u0027re paying."
        },
        {
            icon: <Zap className="w-8 h-8" strokeWidth={1.5} />,
            title: "Instant Processing",
            desc: "Automated clearance for GCash, Maya, and Credit Cards 24/7."
        },
        {
            icon: <Clock className="w-8 h-8" strokeWidth={1.5} />,
            title: "Market Pricing",
            desc: "Daily audits to match Yuyutei and secondary markets for absolute fairness."
        }
    ];

    return (
        <section className="bg-[#f8f9fa] py-16 border-b border-gray-100 w-full">
            <div className="max-w-[1400px] mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-6">
                {features.map((f, i) => (
                    <div key={i} className="flex flex-col items-center text-center bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow border border-gray-100">
                        <div className="text-[#1a7a4c] mb-3">{f.icon}</div>
                        <h4 className="text-[#1a1a2e] font-bold text-sm mb-2">{f.title}</h4>
                        <p className="text-gray-500 text-xs leading-relaxed max-w-xs">{f.desc}</p>
                    </div>
                ))}
            </div>
        </section>
    )
}
