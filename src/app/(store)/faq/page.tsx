import Link from "next/link";
import { ChevronRight, HelpCircle } from "lucide-react";

export const metadata = {
    title: "FAQ | Card Central",
    description: "Frequently asked questions about Card Central.",
};

const faqs = [
    { q: "How do I place an order?", a: "Browse our catalog, add items to your cart, and proceed to checkout. We accept GCash, Maya, and credit/debit cards via PayMongo." },
    { q: "Are all cards authenticated?", a: "Yes. Every single and sealed product is inspected and graded by our in-house team before listing." },
    { q: "How long does shipping take?", a: "Metro Manila orders are delivered within 2–3 business days. Provincial orders take 5–7 business days." },
    { q: "Can I return or exchange a product?", a: "We accept returns within 3 days of delivery if the item was damaged in transit or significantly misrepresented. Contact us for details." },
    { q: "What does the condition grading mean?", a: "NM = Near Mint, LP = Lightly Played, MP = Moderately Played. Check our Condition Guide for photos and detailed descriptions." },
    { q: "Do you ship internationally?", a: "Not at this time. We currently only ship within the Philippines." },
];

export default function FAQPage() {
    return (
        <div className="min-h-screen bg-[#f8f9fa]">
            <div className="bg-white border-b border-gray-100 py-8">
                <div className="max-w-3xl mx-auto px-4">
                    <h1 className="text-2xl font-bold text-[#1a1a2e] mb-1">Frequently Asked Questions</h1>
                    <div className="flex items-center text-xs text-gray-400 font-medium mt-3">
                        <Link href="/" className="hover:text-[#1a7a4c] transition-colors">Home</Link>
                        <ChevronRight className="w-3 h-3 mx-2" />
                        <span className="text-[#1a1a2e] font-semibold">FAQ</span>
                    </div>
                </div>
            </div>
            <div className="max-w-3xl mx-auto px-4 py-10">
                <div className="space-y-4">
                    {faqs.map((faq, i) => (
                        <details key={i} className="bg-white border border-gray-100 rounded-xl p-5 group shadow-sm">
                            <summary className="cursor-pointer font-semibold text-sm text-[#1a1a2e] flex items-center gap-3 list-none">
                                <HelpCircle className="w-4 h-4 text-[#1a7a4c] shrink-0" />
                                {faq.q}
                            </summary>
                            <p className="mt-3 text-sm text-gray-500 leading-relaxed pl-7">{faq.a}</p>
                        </details>
                    ))}
                </div>
            </div>
        </div>
    );
}
