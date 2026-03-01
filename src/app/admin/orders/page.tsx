import { supabaseAdmin } from "@/utils/supabase/admin";
import { format } from "date-fns";
import { PackageSearch, Mail } from "lucide-react";
import OrderStatusSelect from "./OrderStatusSelect";
import TrackingInput from "./TrackingInput";
import Pagination from "@/components/admin/Pagination";
import OrderFilters from "./OrderFilters";
import Link from "next/link";

export const metadata = {
    title: "Manage Orders | Admin Dashboard",
};

export default async function AdminOrdersPage({
    searchParams
}: {
    searchParams: Promise<{ page?: string; limit?: string; status?: string; q?: string }>
}) {
    const params = await searchParams;
    const page = Number(params.page) || 1;
    const limit = Number(params.limit) || 10;
    const status = params.status || 'all';
    const query = params.q || '';

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let supabaseQuery = supabaseAdmin
        .from("orders")
        .select(`
            *,
            users:user_id ( email )
        `, { count: 'exact' });

    // Apply Filters
    if (status !== 'all') {
        supabaseQuery = supabaseQuery.eq('status', status);
    }

    if (query) {
        // Search by complete ID if it's a UUID
        if (query.length === 36) {
            supabaseQuery = supabaseQuery.eq('id', query);
        } else if (query.length === 8) {
            // Note: In a real app, you'd use a server-side function to search partial UUIDs.
            // For this MVP, we'll try to match by exact ID if provided.
        }
    }

    const { data: orders, error, count } = await supabaseQuery
        .order("created_at", { ascending: false })
        .range(from, to);

    if (error) {
        console.error("Error fetching orders for admin:", error);
    }

    return (
        <div className="flex flex-col gap-6 font-sans">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-[#1c1c1c] pb-6">
                <div>
                    <h1 className="text-3xl font-black uppercase tracking-tighter mb-1 text-white">
                        Order Management
                    </h1>
                    <p className="text-gray-400 text-sm">
                        View, track, and update fulfillment statuses for all customer orders.
                    </p>
                </div>
                <div className="bg-[#111] border border-[#1c1c1c] rounded-md px-4 py-2 flex items-center gap-3">
                    <PackageSearch className="w-5 h-5 text-[#143a24]" />
                    <div>
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-0.5">Total Orders</p>
                        <p className="text-lg font-bold leading-none">{count || 0}</p>
                    </div>
                </div>
            </div>

            {/* Filters Bar */}
            <OrderFilters currentStatus={status} currentQuery={query} />

            <div className="bg-[#111] border border-[#1c1c1c] rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-[#161616] text-[#888] text-xs uppercase tracking-wider font-bold border-b border-[#1c1c1c]">
                            <tr>
                                <th className="px-6 py-4">Order ID</th>
                                <th className="px-6 py-4">Customer</th>
                                <th className="px-6 py-4">Date Submitted</th>
                                <th className="px-6 py-4">Total</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Tracking</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1c1c1c]">
                            {!orders || orders.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                                        No orders found matching your criteria.
                                    </td>
                                </tr>
                            ) : (
                                orders.map((order) => (
                                    <tr key={order.id} className="hover:bg-[#1a1a1a] transition-colors group">
                                        <td className="px-6 py-4 font-mono text-xs text-gray-300">
                                            {order.id.split("-")[0].toUpperCase()}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <Mail className="w-3.5 h-3.5 text-gray-500" />
                                                <span className="truncate max-w-[150px] inline-block">
                                                    {order.users?.email || 'Unknown User'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-gray-400">
                                            {format(new Date(order.created_at), "MMM d, yyyy h:mm a")}
                                        </td>
                                        <td className="px-6 py-4 font-bold">
                                            ₱{order.total_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="px-6 py-4">
                                            <OrderStatusSelect orderId={order.id} currentStatus={order.status} />
                                        </td>
                                        <td className="px-6 py-4">
                                            <TrackingInput orderId={order.id} currentTracking={order.tracking_number} />
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Link
                                                href={`/admin/orders/${order.id}`}
                                                className="text-xs text-[#143a24] hover:text-emerald-400 font-bold uppercase tracking-wider transition-colors pt-1"
                                            >
                                                View Details
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <Pagination
                    totalCount={count || 0}
                    pageSize={limit}
                    currentPage={page}
                />
            </div>
        </div>
    );
}
