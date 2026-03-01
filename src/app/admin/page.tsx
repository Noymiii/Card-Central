import { supabaseAdmin } from "@/utils/supabase/admin";
import { format } from "date-fns";
import {
    DollarSign,
    ShoppingBag,
    Package,
    AlertTriangle,
    TrendingUp,
    Clock,
    ArrowUpRight,
} from "lucide-react";
import Link from "next/link";

export default async function AdminOverviewPage() {
    // Fetch all orders
    const { data: orders } = await supabaseAdmin
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

    // Fetch all products
    const { data: products } = await supabaseAdmin
        .from("products")
        .select("*");

    // ── Compute Metrics ──
    const totalOrders = orders?.length || 0;

    const paidOrders = orders?.filter(
        (o) => o.status === "Paid" || o.status === "Shipped"
    ) || [];
    const totalRevenue = paidOrders.reduce(
        (sum, o) => sum + (o.total_amount || 0),
        0
    );

    const pendingOrders = orders?.filter(
        (o) => o.status === "Pending Gateway"
    ).length || 0;

    const totalProducts = products?.length || 0;
    const lowStockProducts = products?.filter((p) => p.stock <= 5) || [];
    const outOfStock = products?.filter((p) => p.stock === 0).length || 0;

    const recentOrders = orders?.slice(0, 5) || [];

    return (
        <div className="flex flex-col gap-8 font-sans">
            {/* Page Header */}
            <div>
                <h1 className="text-3xl font-black uppercase tracking-tighter text-white">
                    Dashboard Overview
                </h1>
                <p className="text-gray-400 text-sm mt-1">
                    Welcome back. Here is a snapshot of your store's performance.
                </p>
            </div>

            {/* ── Stat Cards ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Revenue */}
                <div className="bg-[#111] border border-[#1c1c1c] rounded-xl p-5 flex flex-col gap-3 group hover:border-emerald-900/50 transition-colors">
                    <div className="flex items-center justify-between">
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">
                            Total Revenue
                        </p>
                        <div className="bg-emerald-900/20 p-2 rounded-lg">
                            <DollarSign className="w-4 h-4 text-emerald-400" />
                        </div>
                    </div>
                    <p className="text-2xl font-black tracking-tight text-white">
                        ₱{totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                        <TrendingUp className="w-3 h-3 text-emerald-400" />
                        From {paidOrders.length} paid order{paidOrders.length !== 1 ? "s" : ""}
                    </p>
                </div>

                {/* Total Orders */}
                <div className="bg-[#111] border border-[#1c1c1c] rounded-xl p-5 flex flex-col gap-3 group hover:border-blue-900/50 transition-colors">
                    <div className="flex items-center justify-between">
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">
                            Total Orders
                        </p>
                        <div className="bg-blue-900/20 p-2 rounded-lg">
                            <ShoppingBag className="w-4 h-4 text-blue-400" />
                        </div>
                    </div>
                    <p className="text-2xl font-black tracking-tight text-white">
                        {totalOrders}
                    </p>
                    <p className="text-xs text-gray-500">
                        {pendingOrders} pending fulfillment
                    </p>
                </div>

                {/* Products */}
                <div className="bg-[#111] border border-[#1c1c1c] rounded-xl p-5 flex flex-col gap-3 group hover:border-purple-900/50 transition-colors">
                    <div className="flex items-center justify-between">
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">
                            Products Listed
                        </p>
                        <div className="bg-purple-900/20 p-2 rounded-lg">
                            <Package className="w-4 h-4 text-purple-400" />
                        </div>
                    </div>
                    <p className="text-2xl font-black tracking-tight text-white">
                        {totalProducts}
                    </p>
                    <p className="text-xs text-gray-500">
                        {outOfStock} out of stock
                    </p>
                </div>

                {/* Low Stock */}
                <div className="bg-[#111] border border-[#1c1c1c] rounded-xl p-5 flex flex-col gap-3 group hover:border-amber-900/50 transition-colors">
                    <div className="flex items-center justify-between">
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">
                            Low Stock Alerts
                        </p>
                        <div className="bg-amber-900/20 p-2 rounded-lg">
                            <AlertTriangle className="w-4 h-4 text-amber-400" />
                        </div>
                    </div>
                    <p className="text-2xl font-black tracking-tight text-white">
                        {lowStockProducts.length}
                    </p>
                    <p className="text-xs text-gray-500">
                        Items with 5 or fewer in stock
                    </p>
                </div>
            </div>

            {/* ── Content Grid ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Orders */}
                <div className="lg:col-span-2 bg-[#111] border border-[#1c1c1c] rounded-xl overflow-hidden">
                    <div className="p-5 border-b border-[#1c1c1c] flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-gray-500" />
                            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
                                Recent Orders
                            </h2>
                        </div>
                        <Link
                            href="/admin/orders"
                            className="text-xs text-emerald-400 hover:text-emerald-300 font-bold uppercase tracking-wider flex items-center gap-1 transition-colors"
                        >
                            View All <ArrowUpRight className="w-3 h-3" />
                        </Link>
                    </div>
                    <div className="divide-y divide-[#1c1c1c]">
                        {recentOrders.length === 0 ? (
                            <div className="p-8 text-center text-gray-500 text-sm">
                                No orders yet.
                            </div>
                        ) : (
                            recentOrders.map((order) => (
                                <div
                                    key={order.id}
                                    className="px-5 py-4 flex items-center justify-between hover:bg-[#1a1a1a] transition-colors"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-9 h-9 rounded-lg bg-[#1c1c1c] flex items-center justify-center">
                                            <ShoppingBag className="w-4 h-4 text-gray-500" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-white">
                                                Order #{order.id.split("-")[0].toUpperCase()}
                                            </p>
                                            <p className="text-[11px] text-gray-500 mt-0.5">
                                                {format(new Date(order.created_at), "MMM d, yyyy 'at' h:mm a")}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right flex items-center gap-4">
                                        <span
                                            className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md border ${order.status === "Paid"
                                                ? "text-emerald-400 border-emerald-900/50 bg-emerald-900/10"
                                                : order.status === "Shipped"
                                                    ? "text-blue-400 border-blue-900/50 bg-blue-900/10"
                                                    : order.status === "Cancelled"
                                                        ? "text-red-400 border-red-900/50 bg-red-900/10"
                                                        : "text-amber-400 border-amber-900/50 bg-amber-900/10"
                                                }`}
                                        >
                                            {order.status}
                                        </span>
                                        <span className="text-sm font-bold text-white min-w-[90px] text-right">
                                            ₱{order.total_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Low Stock Items */}
                <div className="bg-[#111] border border-[#1c1c1c] rounded-xl overflow-hidden">
                    <div className="p-5 border-b border-[#1c1c1c] flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 text-amber-400" />
                            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
                                Low Stock
                            </h2>
                        </div>
                        <Link
                            href="/admin/products"
                            className="text-xs text-emerald-400 hover:text-emerald-300 font-bold uppercase tracking-wider flex items-center gap-1 transition-colors"
                        >
                            Manage <ArrowUpRight className="w-3 h-3" />
                        </Link>
                    </div>
                    <div className="divide-y divide-[#1c1c1c]">
                        {lowStockProducts.length === 0 ? (
                            <div className="p-8 text-center text-gray-500 text-sm">
                                All products are well stocked.
                            </div>
                        ) : (
                            lowStockProducts.slice(0, 8).map((product) => (
                                <div
                                    key={product.id}
                                    className="px-5 py-3.5 flex items-center justify-between hover:bg-[#1a1a1a] transition-colors"
                                >
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-bold text-white truncate">
                                            {product.name}
                                        </p>
                                        <p className="text-[10px] text-gray-500 uppercase tracking-wider mt-0.5">
                                            {product.category || "Uncategorized"}
                                        </p>
                                    </div>
                                    <span
                                        className={`text-xs font-bold px-2.5 py-1 rounded-md border ${product.stock === 0
                                            ? "text-red-400 border-red-900/50 bg-red-900/10"
                                            : "text-amber-400 border-amber-900/50 bg-amber-900/10"
                                            }`}
                                    >
                                        {product.stock === 0 ? "OUT" : product.stock + " left"}
                                    </span>
                                </div>
                            ))
                        )}
                        {lowStockProducts.length > 8 && (
                            <Link
                                href="/admin/products?stockFilter=low"
                                className="block px-5 py-3 text-center text-xs text-amber-400 hover:text-amber-300 font-bold uppercase tracking-wider border-t border-[#1c1c1c] hover:bg-[#1a1a1a] transition-colors"
                            >
                                View all {lowStockProducts.length} low stock items →
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
