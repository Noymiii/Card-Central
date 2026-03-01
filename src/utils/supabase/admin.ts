import { createClient } from '@supabase/supabase-js'

// A dedicated server-side Supabase client with Service Role privileges
// USE WITH EXTREME CAUTION. This bypasses all Row Level Security (RLS) policies.
export const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
)
