import Link from "next/link";
import { ChevronRight, Mail, MapPin, Clock } from "lucide-react";

export const metadata = {
    title: "Contact Us | Card Central",
    description: "Get in touch with Card Central.",
};

export default function ContactPage() {
    return (
        <div className="min-h-screen bg-[#f8f9fa]">
            <div className="bg-white border-b border-gray-100 py-8">
                <div className="max-w-3xl mx-auto px-4">
                    <h1 className="text-2xl font-bold text-[#1a1a2e] mb-1">Contact Us</h1>
                    <div className="flex items-center text-xs text-gray-400 font-medium mt-3">
                        <Link href="/" className="hover:text-[#1a7a4c] transition-colors">Home</Link>
                        <ChevronRight className="w-3 h-3 mx-2" />
                        <span className="text-[#1a1a2e] font-semibold">Contact</span>
                    </div>
                </div>
            </div>
            <div className="max-w-3xl mx-auto px-4 py-10">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm text-center">
                        <Mail className="w-6 h-6 text-[#1a7a4c] mx-auto mb-3" />
                        <h3 className="text-sm font-bold text-[#1a1a2e] mb-1">Email</h3>
                        <p className="text-sm text-gray-500">support@cardcentral.ph</p>
                    </div>
                    <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm text-center">
                        <MapPin className="w-6 h-6 text-[#1a7a4c] mx-auto mb-3" />
                        <h3 className="text-sm font-bold text-[#1a1a2e] mb-1">Visit Us</h3>
                        <p className="text-sm text-gray-500">123 TCG Avenue, Card City</p>
                    </div>
                    <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm text-center">
                        <Clock className="w-6 h-6 text-[#1a7a4c] mx-auto mb-3" />
                        <h3 className="text-sm font-bold text-[#1a1a2e] mb-1">Hours</h3>
                        <p className="text-sm text-gray-500">Mon–Sat, 10AM–8PM</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
