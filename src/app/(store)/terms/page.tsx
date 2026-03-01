import Link from "next/link";
import { ChevronRight } from "lucide-react";

export const metadata = {
    title: "Terms of Service | Card Central",
    description: "Card Central's terms of service.",
};

export default function TermsPage() {
    return (
        <div className="min-h-screen bg-[#f8f9fa]">
            <div className="bg-white border-b border-gray-100 py-8">
                <div className="max-w-3xl mx-auto px-4">
                    <h1 className="text-2xl font-bold text-[#1a1a2e] mb-1">Terms of Service</h1>
                    <div className="flex items-center text-xs text-gray-400 font-medium mt-3">
                        <Link href="/" className="hover:text-[#1a7a4c] transition-colors">Home</Link>
                        <ChevronRight className="w-3 h-3 mx-2" />
                        <span className="text-[#1a1a2e] font-semibold">Terms of Service</span>
                    </div>
                </div>
            </div>
            <div className="max-w-3xl mx-auto px-4 py-10">
                <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm prose prose-sm prose-gray max-w-none">
                    <p className="text-sm text-gray-500 leading-relaxed">Last updated: February 2026</p>
                    <h2 className="text-base font-bold text-[#1a1a2e] mt-6 mb-2">1. Acceptance of Terms</h2>
                    <p className="text-sm text-gray-500 leading-relaxed">By accessing and using Card Central, you agree to be bound by these Terms of Service. If you do not agree, please do not use our platform.</p>
                    <h2 className="text-base font-bold text-[#1a1a2e] mt-6 mb-2">2. Products & Pricing</h2>
                    <p className="text-sm text-gray-500 leading-relaxed">All prices are listed in Philippine Pesos (₱). Prices are subject to change without notice. We reserve the right to limit order quantities.</p>
                    <h2 className="text-base font-bold text-[#1a1a2e] mt-6 mb-2">3. Checkout & Inventory Lock</h2>
                    <p className="text-sm text-gray-500 leading-relaxed">When you begin checkout, your items are reserved for 15 minutes. If checkout is not completed within this window, the items are released back to public inventory.</p>
                    <h2 className="text-base font-bold text-[#1a1a2e] mt-6 mb-2">4. Payments</h2>
                    <p className="text-sm text-gray-500 leading-relaxed">All payments are processed through PayMongo. We accept GCash, Maya, and major credit/debit cards. Orders are confirmed only after successful payment.</p>
                    <h2 className="text-base font-bold text-[#1a1a2e] mt-6 mb-2">5. Limitation of Liability</h2>
                    <p className="text-sm text-gray-500 leading-relaxed">Card Central is provided &ldquo;as is&rdquo; without warranties of any kind. We are not liable for any indirect, incidental, or consequential damages arising from your use of the platform.</p>
                </div>
            </div>
        </div>
    );
}
