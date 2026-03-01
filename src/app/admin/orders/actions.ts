"use server";

import { supabaseAdmin } from "@/utils/supabase/admin";
import { verifyAdmin } from "@/utils/admin-auth";
import { revalidatePath } from "next/cache";

export async function updateOrderStatus(orderId: string, newStatus: string) {
    // 1. Verify caller is an admin
    const isAdmin = await verifyAdmin();
    if (!isAdmin) {
        throw new Error("Unauthorized to perform this action.");
    }

    // 2. Perform the update reliably utilizing the service role
    const { error } = await supabaseAdmin
        .from("orders")
        .update({
            status: newStatus,
            updated_at: new Date().toISOString()
        })
        .eq("id", orderId);

    if (error) {
        console.error("Failed to update order status:", error);
        throw new Error("Database transaction failed.");
    }

    // 3. Revalidate the orders page to show fresh data
    revalidatePath("/admin/orders");
    // Also optionally revalidate the user's dashboard
    revalidatePath("/dashboard");
}

export async function updateTrackingNumber(orderId: string, trackingNumber: string) {
    const isAdmin = await verifyAdmin();
    if (!isAdmin) {
        throw new Error("Unauthorized to perform this action.");
    }

    const { error } = await supabaseAdmin
        .from("orders")
        .update({
            tracking_number: trackingNumber,
            updated_at: new Date().toISOString(),
        })
        .eq("id", orderId);

    if (error) {
        console.error("Failed to update tracking number:", error);
        throw new Error("Database transaction failed.");
    }

    revalidatePath("/admin/orders");
    revalidatePath("/dashboard");
}
