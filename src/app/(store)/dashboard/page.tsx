import { createClient } from "@/utils/supabase/server";
import { supabaseAdmin } from "@/utils/supabase/admin";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import { Package, ShoppingBag, ArrowRight, ChevronRight } from "lucide-react";

export const metadata = {
    title: "My Dashboard | Card Central",
    description: "View your order history and account details.",
};

export default async function DashboardPage() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    // Fetch user's orders with nested items and products
    const { data: orders, error } = await supabaseAdmin
        .from("orders")
        .select(
            `
      *,
      order_items (
        *,
        product:product_id (*)
      )
    `
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Error fetching orders:", error);
    }

    return (
        <div className="flex flex-col min-h-screen bg-[#f8f9fa]">

            {/* Breadcrumb Header */}
            <div className="w-full bg-white border-b border-gray-100 py-8">
                <div className="max-w-[1200px] mx-auto px-4">
                    <h1 className="text-2xl md:text-3xl font-bold text-[#1a1a2e] mb-2">
                        My Dashboard
                    </h1>
                    <p className="text-gray-400 text-sm">
                        Welcome back, {user.user_metadata?.full_name || "Collector"}.
                    </p>
                    <div className="flex items-center text-xs text-gray-400 font-medium mt-3">
                        <Link href="/" className="hover:text-[#1a7a4c] transition-colors">Home</Link>
                        <ChevronRight className="w-3 h-3 mx-2" />
                        <span className="text-[#1a1a2e] font-semibold">Dashboard</span>
                    </div>
                </div>
            </div>

            <div className="max-w-[1200px] mx-auto px-4 py-8 w-full flex-1">
                <div className="flex flex-col gap-6">
                    <div className="flex items-center gap-2 mb-2">
                        <Package className="w-5 h-5 text-[#1a7a4c]" />
                        <h2 className="text-xl font-bold text-[#1a1a2e]">
                            Order History
                        </h2>
                    </div>

                    {!orders || orders.length === 0 ? (
                        <div className="bg-white border border-gray-100 rounded-2xl p-12 text-center flex flex-col items-center justify-center shadow-sm">
                            <div className="bg-[#f0f0f0] p-4 rounded-full mb-4">
                                <ShoppingBag className="w-8 h-8 text-gray-400" />
                            </div>
                            <h3 className="text-xl font-bold text-[#1a1a2e] mb-2">No orders yet</h3>
                            <p className="text-gray-400 mb-6 max-w-sm text-sm">
                                You haven&apos;t placed any orders yet. Start building your collection today.
                            </p>
                            <Link
                                href="/catalog"
                                className="bg-[#1a7a4c] hover:bg-[#15633e] text-white px-6 py-3 rounded-xl font-semibold transition-colors text-sm"
                            >
                                Browse Catalog
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {orders.map((order) => (
                                <div
                                    key={order.id}
                                    className="bg-white border border-gray-100 rounded-2xl overflow-hidden transition-all hover:border-gray-200 hover:shadow-sm"
                                >
                                    {/* Order Header */}
                                    <div className="bg-[#fafafa] p-4 sm:p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-8 flex-1">
                                            <div>
                                                <p className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold mb-1">
                                                    Order Placed
                                                </p>
                                                <p className="text-sm font-medium text-[#1a1a2e]">
                                                    {format(new Date(order.created_at), "MMM d, yyyy")}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold mb-1">
                                                    Total
                                                </p>
                                                <p className="text-sm font-bold text-[#1a1a2e]">
                                                    ₱
                                                    {order.total_amount.toLocaleString(undefined, {
                                                        minimumFractionDigits: 2,
                                                    })}
                                                </p>
                                            </div>
                                            <div className="col-span-2 sm:col-span-1">
                                                <p className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold mb-1">
                                                    Status
                                                </p>
                                                <span
                                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${order.status === "Paid"
                                                        ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                                                        : order.status === "Shipped"
                                                            ? "bg-blue-50 text-blue-600 border border-blue-200"
                                                            : order.status === "Cancelled"
                                                                ? "bg-red-50 text-red-500 border border-red-200"
                                                                : "bg-amber-50 text-amber-600 border border-amber-200"
                                                        }`}
                                                >
                                                    {order.status}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 border-gray-100 pt-4 sm:pt-0">
                                            <div>
                                                <p className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold sm:mb-1">
                                                    Order #
                                                </p>
                                                <p className="text-xs font-mono text-gray-500">
                                                    {order.id.split("-")[0].toUpperCase()}
                                                </p>
                                            </div>
                                            <Link
                                                href={`/dashboard`}
                                                className="mt-2 text-xs font-bold text-[#1a7a4c] hover:text-[#15633e] uppercase tracking-wider transition-colors flex items-center gap-1"
                                            >
                                                View Details <ArrowRight className="w-3 h-3" />
                                            </Link>
                                        </div>
                                    </div>

                                    {/* Order Items */}
                                    <div className="p-4 sm:p-6">
                                        <div className="space-y-4">
                                            {order.order_items.map((item: { id: string; product_id: string; quantity: number; price_at_time: number; product?: { name?: string; image_url?: string; condition?: string } }) => (
                                                <div
                                                    key={item.id}
                                                    className="flex items-center gap-4 py-2"
                                                >
                                                    <div className="relative w-16 h-24 sm:w-20 sm:h-28 flex-shrink-0 bg-[#f5f5f5] rounded-lg border border-gray-100 overflow-hidden">
                                                        {item.product?.image_url ? (
                                                            <Image
                                                                src={item.product.image_url}
                                                                alt={item.product?.name || "Product image"}
                                                                fill
                                                                sizes="80px"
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
                                                            <span>Qty: {item.quantity}</span>
                                                        </div>
                                                        <p className="mt-2 text-sm font-medium text-[#1a1a2e]">
                                                            ₱
                                                            {item.price_at_time.toLocaleString(undefined, {
                                                                minimumFractionDigits: 2,
                                                            })}
                                                        </p>
                                                    </div>
                                                    <div className="hidden sm:block">
                                                        <Link
                                                            href={`/product/${item.product_id}`}
                                                            className="text-xs text-[#1a7a4c] hover:text-[#15633e] transition-colors flex items-center gap-1 uppercase tracking-wider font-bold"
                                                        >
                                                            View Item <ArrowRight className="w-3 h-3" />
                                                        </Link>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
