"use client";

import { useState } from "react";
import { updateOrderStatus } from "./actions";
import { AlertTriangle, Loader2, CheckCircle, XCircle } from "lucide-react";

export default function OrderStatusSelect({
    orderId,
    currentStatus,
}: {
    orderId: string;
    currentStatus: string;
}) {
    const [status, setStatus] = useState(currentStatus);
    const [isUpdating, setIsUpdating] = useState(false);
    const [showConfirm, setShowConfirm] = useState<string | null>(null);
    const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    const statuses = ["Pending Gateway", "Paid", "Shipped", "Cancelled"];

    const destructiveStatuses = ["Cancelled"];

    const handleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newStatus = e.target.value;

        // Require confirmation for destructive status changes
        if (destructiveStatuses.includes(newStatus)) {
            setShowConfirm(newStatus);
            // Reset the select to current value (don't change yet)
            e.target.value = status;
            return;
        }

        await applyStatus(newStatus);
    };

    const applyStatus = async (newStatus: string) => {
        setStatus(newStatus);
        setIsUpdating(true);
        setShowConfirm(null);

        try {
            await updateOrderStatus(orderId, newStatus);
            showToast('success', `Status updated to ${newStatus}`);
        } catch (error) {
            console.error("Failed to update status", error);
            setStatus(currentStatus);
            showToast('error', 'Failed to update order status.');
        } finally {
            setIsUpdating(false);
        }
    };

    const showToast = (type: 'success' | 'error', message: string) => {
        setToast({ type, message });
        setTimeout(() => setToast(null), 3000);
    };

    return (
        <div className="relative">
            <select
                value={status}
                onChange={handleChange}
                disabled={isUpdating}
                className={`appearance-none bg-[#0a0a0a] border text-xs font-bold uppercase tracking-wider py-1 pl-3 pr-8 rounded-md cursor-pointer focus:outline-none transition-colors ${status === "Paid"
                    ? "text-emerald-400 border-[#143a24]/50 focus:border-emerald-500"
                    : status === "Shipped"
                        ? "text-blue-400 border-blue-900/50 focus:border-blue-500"
                        : status === "Cancelled"
                            ? "text-red-400 border-red-900/50 focus:border-red-500"
                            : "text-amber-400 border-amber-900/50 focus:border-amber-500" /* Pending */
                    } ${isUpdating ? "opacity-50 cursor-not-allowed" : ""}`}
            >
                {statuses.map((s) => (
                    <option key={s} value={s} className="bg-[#111] text-gray-300">
                        {s}
                    </option>
                ))}
            </select>
            {/* Custom Chevron */}
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                {isUpdating ? (
                    <Loader2 className="h-3 w-3 text-white animate-spin" />
                ) : (
                    <svg className={`h-3 w-3 ${status === "Paid" ? "text-emerald-500" :
                        status === "Shipped" ? "text-blue-500" :
                            status === "Cancelled" ? "text-red-500" :
                                "text-amber-500"
                        }`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                )}
            </div>

            {/* Confirmation Dialog */}
            {showConfirm && (
                <div className="absolute top-full right-0 mt-1 z-50 bg-[#111] border border-red-900/50 rounded-lg shadow-xl p-3 w-56">
                    <div className="flex items-start gap-2 mb-3">
                        <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                        <p className="text-xs text-gray-300">
                            Are you sure you want to mark this order as <span className="text-red-400 font-bold">{showConfirm}</span>?
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setShowConfirm(null)}
                            className="flex-1 text-[10px] font-bold uppercase tracking-wider text-gray-400 hover:text-white bg-[#1c1c1c] hover:bg-[#2a2a2a] py-1.5 rounded transition-colors"
                        >
                            No
                        </button>
                        <button
                            onClick={() => applyStatus(showConfirm)}
                            className="flex-1 text-[10px] font-bold uppercase tracking-wider text-red-400 hover:text-white bg-red-900/20 hover:bg-red-900/40 border border-red-900/30 py-1.5 rounded transition-colors"
                        >
                            Yes, Cancel
                        </button>
                    </div>
                </div>
            )}

            {/* Toast */}
            {toast && (
                <div className={`absolute top-full right-0 mt-1 z-50 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold border whitespace-nowrap ${toast.type === 'success'
                        ? 'bg-emerald-900/20 text-emerald-400 border-emerald-900/30'
                        : 'bg-red-900/20 text-red-400 border-red-900/30'
                    }`}>
                    {toast.type === 'success'
                        ? <CheckCircle className="w-3 h-3" />
                        : <XCircle className="w-3 h-3" />}
                    {toast.message}
                </div>
            )}
        </div>
    );
}
