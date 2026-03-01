"use server";

import { supabaseAdmin } from "@/utils/supabase/admin";
import { verifyAdmin } from "@/utils/admin-auth";
import { revalidatePath } from "next/cache";

type ProductUpdateData = {
    name: string;
    description?: string;
    price: number;
    stock: number;
    category?: string;
    rarity?: string;
    condition?: string;
    language?: string;
    image_url?: string;
};

type ProductCreateData = {
    name: string;
    description?: string;
    price: number;
    stock: number;
    category: string;
    rarity: string;
    condition: string;
    language: string;
    image_url?: string;
};

export async function createProduct(data: ProductCreateData) {
    const isAdmin = await verifyAdmin();
    if (!isAdmin) {
        throw new Error("Unauthorized to perform this action.");
    }

    const { error } = await supabaseAdmin.from("products").insert({
        name: data.name,
        description: data.description || null,
        price: data.price,
        stock: data.stock,
        category: data.category || null,
        rarity: data.rarity || null,
        condition: data.condition || null,
        language: data.language || null,
        image_url: data.image_url || null,
    });

    if (error) {
        console.error("Failed to create product:", error);
        throw new Error("Database transaction failed.");
    }

    revalidatePath("/admin/products");
    revalidatePath("/admin");
    revalidatePath("/catalog");
}

export async function updateProduct(productId: string, data: ProductUpdateData) {
    // 1. Verify caller is an admin
    const isAdmin = await verifyAdmin();
    if (!isAdmin) {
        throw new Error("Unauthorized to perform this action.");
    }

    // 2. Perform the update reliably utilizing the service role
    const { error } = await supabaseAdmin
        .from("products")
        .update({
            ...data,
            updated_at: new Date().toISOString()
        })
        .eq("id", productId);

    if (error) {
        console.error("Failed to update product:", error);
        throw new Error("Database transaction failed.");
    }

    // 3. Revalidate paths to show fresh data
    revalidatePath("/admin/products");
    revalidatePath("/catalog"); // Ensure public users see new prices/stock
    revalidatePath(`/catalog/${productId}`);
}

// ── Variant Actions ──

type VariantCreateData = {
    product_id: string;
    condition: string;
    price: number;
    stock: number;
};

export async function createVariant(data: VariantCreateData) {
    const isAdmin = await verifyAdmin();
    if (!isAdmin) {
        throw new Error("Unauthorized to perform this action.");
    }

    const { error } = await supabaseAdmin.from("product_variants").insert({
        product_id: data.product_id,
        condition: data.condition,
        price: data.price,
        stock: data.stock,
    });

    if (error) {
        console.error("Failed to create variant:", error);
        throw new Error("Database transaction failed.");
    }

    revalidatePath("/admin/products");
    revalidatePath("/admin");
    revalidatePath("/catalog");
}

export async function updateVariant(
    variantId: string,
    data: { condition?: string; price?: number; stock?: number }
) {
    const isAdmin = await verifyAdmin();
    if (!isAdmin) {
        throw new Error("Unauthorized to perform this action.");
    }

    const { error } = await supabaseAdmin
        .from("product_variants")
        .update({ ...data, updated_at: new Date().toISOString() })
        .eq("id", variantId);

    if (error) {
        console.error("Failed to update variant:", error);
        throw new Error("Database transaction failed.");
    }

    revalidatePath("/admin/products");
    revalidatePath("/admin");
    revalidatePath("/catalog");
}

export async function deleteVariant(variantId: string) {
    const isAdmin = await verifyAdmin();
    if (!isAdmin) {
        throw new Error("Unauthorized to perform this action.");
    }

    const { error } = await supabaseAdmin
        .from("product_variants")
        .delete()
        .eq("id", variantId);

    if (error) {
        console.error("Failed to delete variant:", error);
        throw new Error("Database transaction failed.");
    }

    revalidatePath("/admin/products");
    revalidatePath("/admin");
    revalidatePath("/catalog");
}

export async function deleteProduct(productId: string) {
    const isAdmin = await verifyAdmin();
    if (!isAdmin) {
        throw new Error("Unauthorized to perform this action.");
    }

    // Delete all variants first
    const { error: variantError } = await supabaseAdmin
        .from("product_variants")
        .delete()
        .eq("product_id", productId);

    if (variantError) {
        console.error("Failed to delete product variants:", variantError);
        throw new Error("Failed to delete product variants.");
    }

    // Then delete the product
    const { error } = await supabaseAdmin
        .from("products")
        .delete()
        .eq("id", productId);

    if (error) {
        console.error("Failed to delete product:", error);
        throw new Error("Database transaction failed.");
    }

    revalidatePath("/admin/products");
    revalidatePath("/admin");
    revalidatePath("/catalog");
}
