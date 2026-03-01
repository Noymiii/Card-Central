import { supabaseAdmin } from "@/utils/supabase/admin";
import { format } from "date-fns";
import { ChevronLeft, Package, User, CreditCard, Truck, ExternalLink } from "lucide-react";
import Link from "next/link";
import OrderStatusSelect from "../OrderStatusSelect";
import TrackingInput from "../TrackingInput";
import Image from "next/image";

export default async function OrderDetailsPage({
    params
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params;

    // Fetch order with user and items
    const { data: order, error } = await supabaseAdmin
        .from("orders")
        .select(`
            *,
            users:user_id ( email ),
            order_items (
                *,
                products ( name, image_url, category, language ),
                product_variants ( condition )
            )
        `)
        .eq("id", id)
        .single();

    if (error) {
        console.error("Order fetching error:", error);
    }

    if (!order) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] text-gray-500">
                <p>Order not found or error loading details.</p>
                <Link href="/admin/orders" className="mt-4 text-[#143a24] hover:underline">
                    Back to Orders
                </Link>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-8 font-sans pb-12">
            {/* Header */}
            <div className="flex flex-col gap-4 border-b border-[#1c1c1c] pb-6">
                <Link
                    href="/admin/orders"
                    className="flex items-center gap-2 text-xs text-gray-400 hover:text-white transition-colors w-max"
                >
                    <ChevronLeft className="w-3 h-3" />
                    Back to Orders
                </Link>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-black uppercase tracking-tighter mb-1 text-white flex items-center gap-3">
                            Order {order.id.split("-")[0].toUpperCase()}
                        </h1>
                        <p className="text-gray-400 text-sm">
                            Placed on {format(new Date(order.created_at), "MMMM d, yyyy 'at' h:mm a")}
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <OrderStatusSelect orderId={order.id} currentStatus={order.status} />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Line Items */}
                <div className="lg:col-span-2 flex flex-col gap-6">
                    <div className="bg-[#111] border border-[#1c1c1c] rounded-lg overflow-hidden">
                        <div className="px-6 py-4 border-b border-[#1c1c1c] bg-[#161616] flex items-center gap-2">
                            <Package className="w-4 h-4 text-gray-400" />
                            <h2 className="text-sm font-bold uppercase tracking-wider text-gray-300">Order Items</h2>
                        </div>
                        <div className="divide-y divide-[#1c1c1c]">
                            {order.order_items.map((item: any) => (
                                <div key={item.id} className="px-6 py-4 flex items-center gap-4 hover:bg-[#1a1a1a] transition-colors">
                                    <div className="relative w-12 h-16 bg-[#0a0a0a] rounded overflow-hidden border border-[#1c1c1c] flex-shrink-0">
                                        {item.products?.image_url ? (
                                            <Image
                                                src={item.products.image_url}
                                                alt={item.products.name}
                                                fill
                                                className="object-cover"
                                            />
                                        ) : (
                                            <Package className="w-5 h-5 m-auto mt-5 text-gray-700" />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-0.5">
                                            <span className="font-bold text-gray-200 truncate">
                                                {item.products?.name || 'Unknown Product'}
                                            </span>
                                            {item.product_variants && (
                                                <span className="bg-purple-900/20 text-purple-400 text-[10px] font-bold px-1.5 py-0.5 rounded border border-purple-900/30 uppercase">
                                                    {item.product_variants.condition}
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-xs text-gray-500 uppercase tracking-widest flex items-center gap-2">
                                            <span>{item.products?.category || 'TCG'}</span>
                                            {item.products?.language && (
                                                <>
                                                    <span className="w-1 h-1 rounded-full bg-gray-700" />
                                                    <span>{item.products.language}</span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-sm font-bold text-white">
                                            ₱{item.price_at_time.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </div>
                                        <div className="text-xs text-gray-500">
                                            Qty: {item.quantity}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="px-6 py-4 bg-[#161616] border-t border-[#1c1c1c]">
                            <div className="flex justify-between items-center text-lg font-black text-white uppercase tracking-tighter">
                                <span>Total Amount</span>
                                <span className="text-emerald-400">
                                    ₱{order.total_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-[#111] border border-[#1c1c1c] rounded-lg p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <Truck className="w-4 h-4 text-gray-400" />
                            <h2 className="text-sm font-bold uppercase tracking-wider text-gray-300">Shipping & Logistics</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-2">Tracking Number</p>
                                <TrackingInput orderId={order.id} currentTracking={order.tracking_number} />
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-2">Shipping Address</p>
                                <div className="text-sm text-gray-300 bg-[#0a0a0a] border border-[#1c1c1c] rounded p-3 leading-relaxed">
                                    {order.shipping_address ? (
                                        <pre className="font-sans whitespace-pre-wrap">{order.shipping_address}</pre>
                                    ) : (
                                        <span className="text-gray-600 italic">No address provided.</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Customer & Payment */}
                <div className="flex flex-col gap-6">
                    <div className="bg-[#111] border border-[#1c1c1c] rounded-lg p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <User className="w-4 h-4 text-gray-400" />
                            <h2 className="text-sm font-bold uppercase tracking-wider text-gray-300">Customer Info</h2>
                        </div>
                        <div className="flex flex-col gap-4">
                            <div>
                                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-1">Email Address</p>
                                <div className="text-sm text-gray-200 mt-1">{order.users?.email || 'N/A'}</div>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-1">User ID</p>
                                <div className="text-[10px] font-mono text-gray-500 truncate">{order.user_id}</div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-[#111] border border-[#1c1c1c] rounded-lg p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <CreditCard className="w-4 h-4 text-gray-400" />
                            <h2 className="text-sm font-bold uppercase tracking-wider text-gray-300">Payment Details</h2>
                        </div>
                        <div className="flex flex-col gap-4 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-500">Subtotal</span>
                                <span className="text-gray-300">₱{order.total_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Shipping</span>
                                <span className="text-gray-300">₱0.00</span>
                            </div>
                            <div className="pt-3 border-t border-[#1c1c1c] flex justify-between font-bold">
                                <span className="text-gray-200">Total Paid</span>
                                <span className="text-emerald-400">₱{order.total_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                            </div>
                        </div>
                        {order.paymongo_session_id && (
                            <div className="mt-6 pt-6 border-t border-[#1c1c1c]">
                                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-2">PayMongo Session</p>
                                <div className="text-[10px] font-mono text-gray-500 mb-3 truncate">{order.paymongo_session_id}</div>
                                <button className="w-full bg-[#111] border border-[#1c1c1c] hover:border-blue-900/50 hover:bg-blue-900/10 text-blue-400 py-2 rounded text-xs font-bold transition-all flex items-center justify-center gap-2">
                                    View in PayMongo <ExternalLink className="w-3 h-3" />
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
