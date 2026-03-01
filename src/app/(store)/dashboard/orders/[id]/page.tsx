import { createClient } from "@/utils/supabase/server";
import { supabaseAdmin } from "@/utils/supabase/admin";
import { redirect, notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import {
    Package, ArrowLeft, CheckCircle, Clock, Truck, CreditCard,
    XCircle, MapPin, ChevronRight
} from "lucide-react";

const STATUSES = ["Pending Gateway", "Paid", "Shipped"] as const;

function getStatusIndex(status: string): number {
    if (status === "Cancelled") return -1;
    return STATUSES.indexOf(status as typeof STATUSES[number]);
}

function getStepIcon(step: string, isActive: boolean, isCompleted: boolean) {
    const iconClass = `w-5 h-5 ${isCompleted ? 'text-emerald-500' : isActive ? 'text-white' : 'text-gray-300'}`;

    switch (step) {
        case "Pending Gateway": return <CreditCard className={iconClass} />;
        case "Paid": return <CheckCircle className={iconClass} />;
        case "Shipped": return <Truck className={iconClass} />;
        default: return <Clock className={iconClass} />;
    }
}

export default async function OrderDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    const { data: order, error } = await supabaseAdmin
        .from("orders")
        .select(`
            *,
            order_items (
                *,
                product:product_id (*)
            )
        `)
        .eq("id", id)
        .eq("user_id", user.id)
        .single();

    if (error || !order) {
        notFound();
    }

    const isCancelled = order.status === "Cancelled";
    const currentIndex = getStatusIndex(order.status);
    const itemCount = order.order_items.reduce((sum: number, item: any) => sum + item.quantity, 0);

    return (
        <div className="flex flex-col min-h-screen bg-[#f8f9fa]">

            {/* Breadcrumb Header */}
            <div className="w-full bg-white border-b border-gray-100 py-4">
                <div className="max-w-[900px] mx-auto px-4 flex items-center text-xs text-gray-400 font-medium">
                    <Link href="/" className="hover:text-[#1a7a4c] transition-colors">Home</Link>
                    <ChevronRight className="w-3 h-3 mx-2" />
                    <Link href="/dashboard" className="hover:text-[#1a7a4c] transition-colors">Dashboard</Link>
                    <ChevronRight className="w-3 h-3 mx-2" />
                    <span className="text-[#1a1a2e] font-semibold">Order #{order.id.split("-")[0].toUpperCase()}</span>
                </div>
            </div>

            <div className="max-w-[900px] mx-auto px-4 py-8 w-full">

                {/* Back Link */}
                <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-[#1a7a4c] transition-colors mb-6"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Dashboard
                </Link>

                {/* Order Header */}
                <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm mb-6">
                    <div className="p-6 sm:p-8 border-b border-gray-100">
                        <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                            <div>
                                <p className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold mb-1">Order Reference</p>
                                <h1 className="text-2xl font-bold text-[#1a1a2e] flex items-center gap-3">
                                    #{order.id.split("-")[0].toUpperCase()}
                                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${isCancelled
                                            ? 'bg-red-50 text-red-500 border border-red-200'
                                            : order.status === 'Shipped'
                                                ? 'bg-blue-50 text-blue-600 border border-blue-200'
                                                : order.status === 'Paid'
                                                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                                                    : 'bg-amber-50 text-amber-600 border border-amber-200'
                                        }`}>
                                        {order.status}
                                    </span>
                                </h1>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold mb-1">Order Placed</p>
                                <p className="text-sm font-medium text-[#1a1a2e]">{format(new Date(order.created_at), "MMMM d, yyyy 'at' h:mm a")}</p>
                            </div>
                        </div>
                    </div>

                    {/* Summary Stats */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-gray-100 bg-[#fafafa]">
                        <div className="p-4 sm:p-5">
                            <p className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold mb-1">Total</p>
                            <p className="text-lg font-bold text-[#1a1a2e]">₱{order.total_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                        </div>
                        <div className="p-4 sm:p-5">
                            <p className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold mb-1">Items</p>
                            <p className="text-lg font-bold text-[#1a1a2e]">{itemCount}</p>
                        </div>
                        <div className="p-4 sm:p-5">
                            <p className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold mb-1">Payment</p>
                            <p className="text-lg font-bold text-[#1a1a2e] capitalize">{order.payment_method || 'PayMongo'}</p>
                        </div>
                        <div className="p-4 sm:p-5">
                            <p className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold mb-1">Last Updated</p>
                            <p className="text-sm font-medium text-[#1a1a2e]">{format(new Date(order.updated_at), "MMM d, h:mm a")}</p>
                        </div>
                    </div>
                </div>

                {/* Status Timeline */}
                <div className="bg-white border border-gray-100 rounded-2xl p-6 sm:p-8 mb-6 shadow-sm">
                    <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-6">Order Status</h2>

                    {isCancelled ? (
                        <div className="flex items-center gap-4 bg-red-50 border border-red-200 rounded-xl p-5">
                            <XCircle className="w-8 h-8 text-red-400 flex-shrink-0" />
                            <div>
                                <p className="font-bold text-red-600">This order has been cancelled</p>
                                <p className="text-sm text-gray-500 mt-1">
                                    If you believe this is an error, please contact our support team.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="relative">
                            {/* Timeline Line */}
                            <div className="absolute left-[19px] top-3 bottom-3 w-0.5 bg-gray-100" />
                            <div
                                className="absolute left-[19px] top-3 w-0.5 bg-emerald-400 transition-all"
                                style={{
                                    height: currentIndex >= 0
                                        ? `${(currentIndex / (STATUSES.length - 1)) * 100}%`
                                        : '0%',
                                    maxHeight: 'calc(100% - 24px)',
                                }}
                            />

                            <div className="space-y-8">
                                {STATUSES.map((step, index) => {
                                    const isCompleted = index < currentIndex;
                                    const isActive = index === currentIndex;
                                    const stepLabels: Record<string, { title: string; desc: string }> = {
                                        "Pending Gateway": {
                                            title: "Order Placed",
                                            desc: "Your order has been received and is awaiting payment confirmation.",
                                        },
                                        "Paid": {
                                            title: "Payment Confirmed",
                                            desc: "Payment has been verified. Your order is being prepared for shipping.",
                                        },
                                        "Shipped": {
                                            title: "Shipped",
                                            desc: order.tracking_number
                                                ? `Your order is on its way! Tracking: ${order.tracking_number}`
                                                : "Your order has been shipped and is on its way to you.",
                                        },
                                    };

                                    const label = stepLabels[step] || { title: step, desc: "" };

                                    return (
                                        <div key={step} className="relative flex items-start gap-4">
                                            {/* Circle */}
                                            <div className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 border-2 transition-all ${isCompleted
                                                    ? 'bg-emerald-50 border-emerald-400'
                                                    : isActive
                                                        ? 'bg-[#1a7a4c] border-emerald-400 shadow-lg shadow-emerald-200'
                                                        : 'bg-gray-50 border-gray-200'
                                                }`}>
                                                {getStepIcon(step, isActive, isCompleted)}
                                            </div>

                                            {/* Content */}
                                            <div className="pt-1.5">
                                                <h3 className={`text-sm font-bold ${isCompleted || isActive ? 'text-[#1a1a2e]' : 'text-gray-300'}`}>
                                                    {label.title}
                                                </h3>
                                                <p className={`text-xs mt-0.5 ${isCompleted || isActive ? 'text-gray-500' : 'text-gray-300'}`}>
                                                    {label.desc}
                                                </p>
                                                {isActive && step !== "Shipped" && (
                                                    <span className="inline-flex items-center gap-1 mt-2 text-[10px] font-bold text-[#1a7a4c] uppercase tracking-widest">
                                                        <span className="w-1.5 h-1.5 bg-[#1a7a4c] rounded-full animate-pulse" />
                                                        Current Status
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* Tracking Number & Shipping */}
                {(order.tracking_number || order.shipping_address) && (
                    <div className="bg-white border border-gray-100 rounded-2xl p-6 sm:p-8 mb-6 shadow-sm">
                        <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Shipping Information</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {order.tracking_number && (
                                <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Truck className="w-4 h-4 text-blue-500" />
                                        <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold">Tracking Number</p>
                                    </div>
                                    <p className="font-mono text-sm font-bold text-blue-600">{order.tracking_number}</p>
                                </div>
                            )}
                            {order.shipping_address && (
                                <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                                    <div className="flex items-center gap-2 mb-2">
                                        <MapPin className="w-4 h-4 text-gray-400" />
                                        <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold">Shipping Address</p>
                                    </div>
                                    <p className="text-sm text-gray-600">{order.shipping_address}</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Order Items */}
                <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
                    <div className="p-6 sm:p-8 border-b border-gray-100">
                        <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400">Items in this Order</h2>
                    </div>
                    <div className="divide-y divide-gray-50">
                        {order.order_items.map((item: any) => (
                            <div key={item.id} className="p-4 sm:p-6 flex items-center gap-4">
                                <div className="relative w-16 h-24 sm:w-20 sm:h-28 flex-shrink-0 bg-[#f5f5f5] rounded-lg border border-gray-100 overflow-hidden">
                                    {item.product?.image_url ? (
                                        <Image
                                            src={item.product.image_url}
                                            alt={item.product?.name || "Product image"}
                                            fill
                                            className="object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-300">
                                            <Package className="w-6 h-6" />
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="text-sm sm:text-base font-bold text-[#1a1a2e] truncate">
                                        {item.product?.name || "Unknown Product"}
                                    </h4>
                                    <div className="mt-1 flex flex-wrap gap-2 text-xs text-gray-400">
                                        {item.product?.condition && (
                                            <span className="bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full text-[10px] uppercase font-semibold">
                                                {item.product.condition}
                                            </span>
                                        )}
                                        {item.product?.rarity && (
                                            <span className="bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full text-[10px] uppercase font-semibold">
                                                {item.product.rarity}
                                            </span>
                                        )}
                                        <span>Qty: {item.quantity}</span>
                                    </div>
                                    <p className="mt-2 text-sm font-medium text-[#1a1a2e]">
                                        ₱{item.price_at_time.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        {item.quantity > 1 && (
                                            <span className="text-gray-400 text-xs ml-2">
                                                (₱{(item.price_at_time * item.quantity).toLocaleString(undefined, { minimumFractionDigits: 2 })} total)
                                            </span>
                                        )}
                                    </p>
                                </div>
                                <div className="hidden sm:block">
                                    <Link
                                        href={`/product/${item.product_id}`}
                                        className="text-xs text-[#1a7a4c] hover:text-[#15633e] transition-colors flex items-center gap-1 uppercase tracking-wider font-bold"
                                    >
                                        View
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Order Total Footer */}
                    <div className="bg-[#fafafa] p-6 sm:p-8 border-t border-gray-100">
                        <div className="flex justify-between items-center">
                            <span className="text-sm font-bold uppercase tracking-widest text-gray-400">Order Total</span>
                            <span className="text-2xl font-bold text-[#1a1a2e]">
                                ₱{order.total_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </span>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
