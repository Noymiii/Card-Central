import Link from "next/link";
import { Instagram, Twitter, Facebook } from "lucide-react";

export default function Footer() {
    return (
        <footer className="bg-[#1a1a2e] border-t border-[#2c2c54] py-12 lg:py-16 mt-auto relative overflow-hidden">
            {/* Subtle Background Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#1a7a4c]/5 rounded-full blur-[120px] pointer-events-none" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 lg:gap-8">

                    <div className="col-span-1 md:col-span-1">
                        <Link href="/" className="flex items-center gap-2.5 mb-4">
                            <div className="w-9 h-9 rounded-xl bg-[#1a7a4c] flex items-center justify-center">
                                <span className="text-white font-bold text-lg">C</span>
                            </div>
                            <span className="font-bold text-lg text-white">Card Central</span>
                        </Link>
                        <p className="text-gray-400 text-sm leading-relaxed mb-6">
                            Your favorite card cafe &amp; collectibles shop. Fast, secure, and always fair pricing.
                        </p>
                        <div className="flex space-x-3">
                            <span title="Coming soon" className="text-gray-500 cursor-default bg-white/5 p-2 rounded-lg">
                                <span className="sr-only">Instagram</span>
                                <Instagram className="h-4 w-4" />
                            </span>
                            <span title="Coming soon" className="text-gray-500 cursor-default bg-white/5 p-2 rounded-lg">
                                <span className="sr-only">Twitter</span>
                                <Twitter className="h-4 w-4" />
                            </span>
                            <span title="Coming soon" className="text-gray-500 cursor-default bg-white/5 p-2 rounded-lg">
                                <span className="sr-only">Facebook</span>
                                <Facebook className="h-4 w-4" />
                            </span>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-white mb-4">Shop</h3>
                        <ul className="space-y-2.5">
                            <li><Link href="/catalog?category=pokemon" className="text-sm text-gray-400 hover:text-[#1a7a4c] transition-colors">Pokémon</Link></li>
                            <li><Link href="/catalog?category=onepiece" className="text-sm text-gray-400 hover:text-[#1a7a4c] transition-colors">One Piece</Link></li>
                            <li><Link href="/catalog?category=nba" className="text-sm text-gray-400 hover:text-[#1a7a4c] transition-colors">NBA Cards</Link></li>
                            <li><Link href="/catalog" className="text-sm text-gray-400 hover:text-[#1a7a4c] transition-colors">View All</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-white mb-4">Support</h3>
                        <ul className="space-y-2.5">
                            <li><Link href="/faq" className="text-sm text-gray-400 hover:text-[#1a7a4c] transition-colors">FAQ</Link></li>
                            <li><Link href="/shipping" className="text-sm text-gray-400 hover:text-[#1a7a4c] transition-colors">Shipping & Returns</Link></li>
                            <li><Link href="/contact" className="text-sm text-gray-400 hover:text-[#1a7a4c] transition-colors">Contact Us</Link></li>
                            <li><Link href="/grading-guide" className="text-sm text-gray-400 hover:text-[#1a7a4c] transition-colors">Condition Guide</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-white mb-4">Legal</h3>
                        <ul className="space-y-2.5">
                            <li><Link href="/privacy" className="text-sm text-gray-400 hover:text-[#1a7a4c] transition-colors">Privacy Policy</Link></li>
                            <li><Link href="/terms" className="text-sm text-gray-400 hover:text-[#1a7a4c] transition-colors">Terms of Service</Link></li>
                        </ul>
                    </div>

                </div>

                <div className="mt-12 pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-gray-500 text-sm">
                        &copy; {new Date().getFullYear()} Card Central Cafe. All rights reserved.
                    </p>
                    <div className="flex gap-3 items-center">
                        <div className="h-7 w-12 bg-white/10 rounded-lg overflow-hidden flex items-center justify-center text-[9px] font-bold text-gray-400">GCASH</div>
                        <div className="h-7 w-12 bg-white/10 rounded-lg overflow-hidden flex items-center justify-center text-[9px] font-bold text-gray-400">MAYA</div>
                        <div className="h-7 w-12 border border-white/20 rounded-lg overflow-hidden flex items-center justify-center text-[9px] font-bold text-gray-400">BDO</div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
