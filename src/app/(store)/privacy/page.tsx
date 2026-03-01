import Link from "next/link";
import { ChevronRight } from "lucide-react";

export const metadata = {
    title: "Privacy Policy | Card Central",
    description: "Card Central's privacy policy.",
};

export default function PrivacyPage() {
    return (
        <div className="min-h-screen bg-[#f8f9fa]">
            <div className="bg-white border-b border-gray-100 py-8">
                <div className="max-w-3xl mx-auto px-4">
                    <h1 className="text-2xl font-bold text-[#1a1a2e] mb-1">Privacy Policy</h1>
                    <div className="flex items-center text-xs text-gray-400 font-medium mt-3">
                        <Link href="/" className="hover:text-[#1a7a4c] transition-colors">Home</Link>
                        <ChevronRight className="w-3 h-3 mx-2" />
                        <span className="text-[#1a1a2e] font-semibold">Privacy Policy</span>
                    </div>
                </div>
            </div>
            <div className="max-w-3xl mx-auto px-4 py-10">
                <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm prose prose-sm prose-gray max-w-none">
                    <p className="text-sm text-gray-500 leading-relaxed">Last updated: February 2026</p>
                    <h2 className="text-base font-bold text-[#1a1a2e] mt-6 mb-2">Information We Collect</h2>
                    <p className="text-sm text-gray-500 leading-relaxed">When you create an account or place an order, we collect your name, email address, and shipping address. Payment processing is handled securely by PayMongo — we never store your credit card or e-wallet credentials.</p>
                    <h2 className="text-base font-bold text-[#1a1a2e] mt-6 mb-2">How We Use Your Information</h2>
                    <p className="text-sm text-gray-500 leading-relaxed">We use your information to process orders, communicate shipping updates, and improve your shopping experience. We do not sell or share your personal data with third parties for marketing purposes.</p>
                    <h2 className="text-base font-bold text-[#1a1a2e] mt-6 mb-2">Data Security</h2>
                    <p className="text-sm text-gray-500 leading-relaxed">Your data is stored securely using industry-standard encryption. Our authentication is powered by Supabase Auth, and all traffic is served over HTTPS.</p>
                    <h2 className="text-base font-bold text-[#1a1a2e] mt-6 mb-2">Contact</h2>
                    <p className="text-sm text-gray-500 leading-relaxed">For any privacy-related concerns, please reach out to <strong>support@cardcentral.ph</strong>.</p>
                </div>
            </div>
        </div>
    );
}
