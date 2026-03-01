import { verifyAdmin } from "@/utils/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { supabaseAdmin } from "@/utils/supabase/admin";
import { redirect } from "next/navigation";
import AdminClientLayout from "./AdminClientLayout";
export const metadata = {
    title: "Admin Console | Card Central",
};

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const isAdmin = await verifyAdmin();

    if (!isAdmin) {
        redirect("/");
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // Fetch badge counts for sidebar
    const [pendingRes, outOfStockRes] = await Promise.all([
        supabaseAdmin
            .from("orders")
            .select("id", { count: "exact", head: true })
            .eq("status", "Pending Gateway"),
        supabaseAdmin
            .from("products")
            .select("id", { count: "exact", head: true })
            .eq("stock", 0),
    ]);

    return (
        <AdminClientLayout
            user={user}
            pendingOrders={pendingRes.count || 0}
            outOfStock={outOfStockRes.count || 0}
        >
            {children}
        </AdminClientLayout>
    );
}
