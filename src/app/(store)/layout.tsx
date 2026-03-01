import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import { createClient } from "@/utils/supabase/server";

export default async function StoreLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    return (
        <>
            <Navbar initialUser={user} />
            <main id="main-content" className="flex-1 flex flex-col relative">
                {children}
            </main>
            <Footer />
            <CartDrawer />
        </>
    );
}
