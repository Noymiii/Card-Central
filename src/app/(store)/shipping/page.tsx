import Link from "next/link";
import { ChevronRight, Truck, RotateCcw } from "lucide-react";

export const metadata = {
    title: "Shipping & Returns | Card Central",
    description: "Shipping and returns policy for Card Central.",
};

export default function ShippingPage() {
    return (
        <div className="min-h-screen bg-[#f8f9fa]">
            <div className="bg-white border-b border-gray-100 py-8">
                <div className="max-w-3xl mx-auto px-4">
                    <h1 className="text-2xl font-bold text-[#1a1a2e] mb-1">Shipping & Returns</h1>
                    <div className="flex items-center text-xs text-gray-400 font-medium mt-3">
                        <Link href="/" className="hover:text-[#1a7a4c] transition-colors">Home</Link>
                        <ChevronRight className="w-3 h-3 mx-2" />
                        <span className="text-[#1a1a2e] font-semibold">Shipping & Returns</span>
                    </div>
                </div>
            </div>
            <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
                <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-4">
                        <Truck className="w-5 h-5 text-[#1a7a4c]" />
                        <h2 className="text-lg font-bold text-[#1a1a2e]">Shipping Policy</h2>
                    </div>
                    <div className="text-sm text-gray-500 leading-relaxed space-y-3">
                        <p>All orders are processed within <strong>1 business day</strong>. You will receive a confirmation email once your order has been shipped.</p>
                        <p><strong>Metro Manila:</strong> 2–3 business days (₱80 flat rate)</p>
                        <p><strong>Provincial:</strong> 5–7 business days (₱150 flat rate)</p>
                        <p>All cards are shipped in protective top loaders inside padded envelopes or rigid mailers to prevent damage.</p>
                    </div>
                </div>
                <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-4">
                        <RotateCcw className="w-5 h-5 text-[#1a7a4c]" />
                        <h2 className="text-lg font-bold text-[#1a1a2e]">Returns Policy</h2>
                    </div>
                    <div className="text-sm text-gray-500 leading-relaxed space-y-3">
                        <p>We accept returns within <strong>3 days</strong> of delivery for items that are damaged in transit or significantly misrepresented in the listing.</p>
                        <p>To initiate a return, please contact us with your order number and photos of the issue. Refunds are processed within 5–7 business days after we receive the item back.</p>
                        <p><strong>Sealed products</strong> cannot be returned once opened.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
