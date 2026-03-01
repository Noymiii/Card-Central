'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

export async function login(formData: FormData) {
    const supabase = await createClient()

    const data = {
        email: formData.get('email') as string,
        password: formData.get('password') as string,
    }

    const { data: authData, error } = await supabase.auth.signInWithPassword(data)

    if (error) {
        if (error.message.includes('Invalid login credentials')) {
            redirect('/login?message=Account not found or incorrect password. Please sign up if you do not have an account.')
        } else {
            redirect(`/login?message=${encodeURIComponent(error.message)}`)
        }
    }

    revalidatePath('/', 'layout')

    // If the user is an admin, redirect to the admin dashboard
    if (authData?.user?.app_metadata?.role === 'admin') {
        redirect('/admin/orders')
    }

    redirect('/')
}

export async function signup(formData: FormData) {
    const supabase = await createClient()

    const name = formData.get('name') as string

    const data = {
        email: formData.get('email') as string,
        password: formData.get('password') as string,
        options: {
            data: {
                full_name: name || 'User'
            }
        }
    }

    const { data: authData, error } = await supabase.auth.signUp(data)

    if (error) {
        console.error('Signup error:', error.message)
        redirect('/login?message=Could not authenticate user')
    }

    // Insert into public.users table if auth user was created
    if (authData?.user) {
        // Use the service role key to bypass RLS for this backend insertion
        const { createClient: createAdminClient } = await import('@supabase/supabase-js')
        const supabaseAdmin = createAdminClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        )

        const { error: insertError } = await supabaseAdmin
            .from('users')
            .insert({
                id: authData.user.id,
                email: authData.user.email,
                name: name || 'User',
            })

        if (insertError) {
            console.error('Failed to insert into public.users:', insertError.message)
            // We won't block the login, but we log the error
        }
    }

    revalidatePath('/', 'layout')
    redirect('/')
}

// SEC-8 Note: Currently we rely on Supabase's standard sign-out logic via Client Components.
// If implementing Server Action sign-out, note that Next.js Server Actions automatically
// implement CSRF protection (Host header checks and Origin verification), making standard
// <form action={...}> sign-outs safe against CSRF out-of-the-box.
