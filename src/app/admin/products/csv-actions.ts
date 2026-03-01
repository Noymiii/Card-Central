"use server";

import { supabaseAdmin } from "@/utils/supabase/admin";
import { verifyAdmin } from "@/utils/admin-auth";
import { revalidatePath } from "next/cache";

interface CsvProductRow {
    name: string;
    description?: string;
    price: number;
    stock: number;
    category?: string;
    rarity?: string;
    condition?: string;
    language?: string;
    image_url?: string;
}

export interface ImportResult {
    success: number;
    failed: number;
    errors: string[];
    total: number;
}

function parseCsvLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
            if (inQuotes && i + 1 < line.length && line[i + 1] === '"') {
                current += '"';
                i++; // skip escaped quote
            } else {
                inQuotes = !inQuotes;
            }
        } else if (char === ',' && !inQuotes) {
            result.push(current.trim());
            current = '';
        } else {
            current += char;
        }
    }
    result.push(current.trim());
    return result;
}

function validateRow(row: Record<string, string>, index: number): { data: CsvProductRow; errors: string[] } {
    const errors: string[] = [];

    const name = row['name']?.trim();
    if (!name) errors.push(`Row ${index}: "name" is required`);

    const priceStr = row['price']?.trim();
    const price = parseFloat(priceStr || '');
    if (isNaN(price) || price < 0) errors.push(`Row ${index}: "price" must be a valid non-negative number (got "${priceStr}")`);

    const stockStr = row['stock']?.trim();
    const stock = parseInt(stockStr || '0', 10);
    if (isNaN(stock) || stock < 0) errors.push(`Row ${index}: "stock" must be a valid non-negative integer (got "${stockStr}")`);

    return {
        data: {
            name: name || '',
            description: row['description']?.trim() || undefined,
            price: isNaN(price) ? 0 : price,
            stock: isNaN(stock) ? 0 : stock,
            category: row['category']?.trim() || undefined,
            rarity: row['rarity']?.trim() || undefined,
            condition: row['condition']?.trim() || undefined,
            language: row['language']?.trim() || undefined,
            image_url: row['image_url']?.trim() || undefined,
        },
        errors,
    };
}

export async function importProductsCsv(csvText: string): Promise<ImportResult> {
    const isAdmin = await verifyAdmin();
    if (!isAdmin) {
        throw new Error("Unauthorized to perform this action.");
    }

    const lines = csvText.split(/\r?\n/).filter(line => line.trim());
    if (lines.length < 2) {
        return { success: 0, failed: 0, errors: ["CSV file must have a header row and at least one data row."], total: 0 };
    }

    // Parse header
    const headers = parseCsvLine(lines[0]).map(h => h.toLowerCase().replace(/[^a-z0-9_]/g, ''));
    const requiredHeaders = ['name', 'price', 'stock'];
    const missingHeaders = requiredHeaders.filter(h => !headers.includes(h));
    if (missingHeaders.length > 0) {
        return { success: 0, failed: 0, errors: [`Missing required columns: ${missingHeaders.join(', ')}. Required: name, price, stock`], total: 0 };
    }

    let success = 0;
    let failed = 0;
    const errors: string[] = [];

    // Parse and validate rows
    const validRows: CsvProductRow[] = [];
    for (let i = 1; i < lines.length; i++) {
        const values = parseCsvLine(lines[i]);
        const row: Record<string, string> = {};
        headers.forEach((header, idx) => {
            row[header] = values[idx] || '';
        });

        const { data, errors: rowErrors } = validateRow(row, i + 1);
        if (rowErrors.length > 0) {
            errors.push(...rowErrors);
            failed++;
        } else {
            validRows.push(data);
        }
    }

    // Batch insert valid rows
    if (validRows.length > 0) {
        const insertData = validRows.map(row => ({
            name: row.name,
            description: row.description || null,
            price: row.price,
            stock: row.stock,
            category: row.category || null,
            rarity: row.rarity || null,
            condition: row.condition || null,
            language: row.language || null,
            image_url: row.image_url || null,
        }));

        const { error } = await supabaseAdmin.from("products").insert(insertData);

        if (error) {
            console.error("Bulk insert error:", error);
            errors.push(`Database error: ${error.message}`);
            failed += validRows.length;
        } else {
            success = validRows.length;
        }
    }

    revalidatePath("/admin/products");
    revalidatePath("/admin");
    revalidatePath("/catalog");

    return {
        success,
        failed,
        errors: errors.slice(0, 20), // Cap at 20 errors to avoid huge payloads
        total: lines.length - 1,
    };
}
