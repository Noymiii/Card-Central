import { supabaseAdmin } from "@/utils/supabase/admin";
import { NextResponse } from "next/server";

export async function GET() {
    // Fetch all products
    const { data: products, error } = await supabaseAdmin
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
    }

    if (!products || products.length === 0) {
        return NextResponse.json({ error: "No products to export" }, { status: 404 });
    }

    // Build CSV
    const headers = ['name', 'description', 'price', 'stock', 'category', 'rarity', 'condition', 'language', 'image_url'];
    const csvRows: string[] = [headers.join(',')];

    for (const product of products) {
        const row = headers.map(header => {
            const value = product[header as keyof typeof product];
            if (value === null || value === undefined) return '';
            const str = String(value);
            // Escape quotes and wrap in quotes if contains comma, quote, or newline
            if (str.includes(',') || str.includes('"') || str.includes('\n')) {
                return `"${str.replace(/"/g, '""')}"`;
            }
            return str;
        });
        csvRows.push(row.join(','));
    }

    const csvContent = csvRows.join('\n');

    return new NextResponse(csvContent, {
        status: 200,
        headers: {
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': `attachment; filename="card-central-products-${new Date().toISOString().split('T')[0]}.csv"`,
        },
    });
}
