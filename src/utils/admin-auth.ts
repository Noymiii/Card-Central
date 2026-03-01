import { createClient } from "@/utils/supabase/server";

/**
 * Checks if the currently authenticated Supabase user has admin privileges.
 * Uses `app_metadata.role` which can ONLY be set server-side via the service role key,
 * making it immune to client-side tampering (unlike user_metadata).
 *
 * To grant admin access, run in Supabase SQL Editor:
 *   SELECT auth.update_user_by_id('<USER_UUID>', '{"app_metadata": {"role": "admin"}}');
 */
export async function verifyAdmin() {
    const supabase = await createClient();
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error || !user) {
        return false;
    }

    // app_metadata is read-only from the client — only the service role can modify it
    return user.app_metadata?.role === 'admin';
}
