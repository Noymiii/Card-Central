import Link from "next/link";
import { ChevronRight } from "lucide-react";

export const metadata = {
    title: "Condition Guide | Card Central",
    description: "Understand our card grading conditions.",
};

const grades = [
    { grade: "NM", label: "Near Mint", color: "emerald", desc: "Card is in excellent condition with minimal to no wear. Corners are sharp, surfaces are clean, and edges are crisp." },
    { grade: "LP", label: "Lightly Played", color: "blue", desc: "Card shows minor signs of wear such as light scratches, small edge nicks, or slight corner wear. Still very presentable." },
    { grade: "MP", label: "Moderately Played", color: "amber", desc: "Card has noticeable wear including visible scratches, moderate corner/edge wear, or minor creasing. Fully playable." },
    { grade: "HP", label: "Heavily Played", color: "red", desc: "Card shows significant wear including heavy scratches, creases, or major edge/corner damage. Suitable for casual play." },
    { grade: "Sealed", label: "Factory Sealed", color: "purple", desc: "Product is in its original factory-sealed packaging and has never been opened." },
];

export default function GradingGuidePage() {
    return (
        <div className="min-h-screen bg-[#f8f9fa]">
            <div className="bg-white border-b border-gray-100 py-8">
                <div className="max-w-3xl mx-auto px-4">
                    <h1 className="text-2xl font-bold text-[#1a1a2e] mb-1">Condition Guide</h1>
                    <p className="text-sm text-gray-500 mt-1">How we grade our cards and sealed products.</p>
                    <div className="flex items-center text-xs text-gray-400 font-medium mt-3">
                        <Link href="/" className="hover:text-[#1a7a4c] transition-colors">Home</Link>
                        <ChevronRight className="w-3 h-3 mx-2" />
                        <span className="text-[#1a1a2e] font-semibold">Condition Guide</span>
                    </div>
                </div>
            </div>
            <div className="max-w-3xl mx-auto px-4 py-10 space-y-4">
                {grades.map((g) => (
                    <div key={g.grade} className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm flex items-start gap-4">
                        <div className={`w-12 h-12 rounded-lg bg-${g.color}-50 border border-${g.color}-200 flex items-center justify-center shrink-0`}>
                            <span className={`text-sm font-black text-${g.color}-600`}>{g.grade}</span>
                        </div>
                        <div>
                            <h3 className="font-bold text-sm text-[#1a1a2e]">{g.label}</h3>
                            <p className="text-sm text-gray-500 mt-1 leading-relaxed">{g.desc}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
