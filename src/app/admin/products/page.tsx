import { supabaseAdmin } from "@/utils/supabase/admin";
import { Package } from "lucide-react";
import AdminProductTable from "./AdminProductTable";
import AddProductModal from "./AddProductModal";
import CsvBulkActions from "./CsvBulkActions";

export const metadata = {
    title: "Manage Products | Admin Dashboard",
};

export default async function AdminProductsPage({
    searchParams
}: {
    searchParams: Promise<{ page?: string; limit?: string; query?: string }>
}) {
    const params = await searchParams
    const page = Number(params.page) || 1
    const limit = Number(params.limit) || 10
    const query = params.query || ''
    const from = (page - 1) * limit
    const to = from + limit - 1

    let queryBuilder = supabaseAdmin
        .from("products")
        .select("*, product_variants(*)", { count: 'exact' });

    if (query) {
        queryBuilder = queryBuilder.or(`name.ilike.%${query}%,category.ilike.%${query}%,rarity.ilike.%${query}%`);
    }

    const { data: products, error, count } = await queryBuilder
        .order("created_at", { ascending: false })
        .range(from, to);

    if (error) {
        console.error("Error fetching products:", error);
    }

    return (
        <div className="flex flex-col gap-6 font-sans">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-[#1c1c1c] pb-6">
                <div>
                    <h1 className="text-3xl font-black uppercase tracking-tighter mb-1 text-white">
                        Product Catalog
                    </h1>
                    <p className="text-gray-400 text-sm">
                        Manage inventory levels, adjust pricing, and add new cards to the store.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <CsvBulkActions />
                    <div className="bg-[#111] border border-[#1c1c1c] rounded-md px-4 py-2 flex items-center gap-3">
                        <Package className="w-5 h-5 text-[#143a24]" />
                        <div>
                            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-0.5">Total Products</p>
                            <p className="text-lg font-bold leading-none">{count || 0}</p>
                        </div>
                    </div>
                    <AddProductModal />
                </div>
            </div>

            <div className="bg-[#111] border border-[#1c1c1c] rounded-lg overflow-hidden">
                <AdminProductTable
                    products={products || []}
                    totalCount={count || 0}
                    pageSize={limit}
                    currentPage={page}
                />
            </div>
        </div>
    );
}

