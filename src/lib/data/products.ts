import { createClient } from '@/utils/supabase/server'
import { Database } from '@/types/supabase'

export type Product = Database['public']['Tables']['products']['Row']
export type ProductVariant = Database['public']['Tables']['product_variants']['Row']
export type ProductWithVariants = Product & { product_variants: ProductVariant[] }

export async function getTrendingProducts(limit = 4): Promise<Product[]> {
    const supabase = await createClient()

    // We fetch recently updated active products as "trending" for the MVP
    const { data, error } = await supabase
        .from('products')
        .select('*')
        .gt('stock', 0)
        .order('updated_at', { ascending: false })
        .limit(limit)

    if (error) {
        console.error('Error fetching trending products:', error)
        return []
    }

    return data as Product[]
}

export async function getProductById(id: string): Promise<ProductWithVariants | null> {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('products')
        .select('*, product_variants(*)')
        .eq('id', id)
        .single()

    if (error) {
        console.error('Error fetching product:', error)
        return null
    }

    return data as ProductWithVariants
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
    const supabase = await createClient()

    let query = supabase
        .from('products')
        .select('*')
        .neq('id', product.id)
        .limit(limit)

    if (product.category) {
        query = query.eq('category', product.category)
    }

    const { data, error } = await query

    if (error) {
        console.error('Error fetching related products:', error)
        return []
    }

    return data as Product[]
}

export async function getProducts(options?: {
    category?: string
    condition?: string
    rarity?: string
    search?: string
    sort?: string
    page?: number
    limit?: number
}): Promise<{ products: Product[], count: number }> {
    const supabase = await createClient()

    let query = supabase.from('products').select('*', { count: 'exact' })

    if (options?.category) {
        query = query.eq('category', options.category)
    }
    if (options?.condition) {
        query = query.eq('condition', options.condition)
    }
    if (options?.rarity) {
        query = query.eq('rarity', options.rarity)
    }
    if (options?.search) {
        query = query.ilike('name', `%${options.search}%`)
    }

    // Apply sorting
    switch (options?.sort) {
        case 'price-asc':
            query = query.order('price', { ascending: true })
            break
        case 'price-desc':
            query = query.order('price', { ascending: false })
            break
        case 'newest':
            query = query.order('created_at', { ascending: false })
            break
        default:
            query = query.order('created_at', { ascending: false })
    }

    if (options?.page && options?.limit) {
        const from = (options.page - 1) * options.limit
        const to = from + options.limit - 1
        query = query.range(from, to)
    }

    const { data, count, error } = await query

    if (error) {
        console.error('Error fetching products:', error)
        return { products: [], count: 0 }
    }

    return { products: data as Product[], count: count || 0 }
}
