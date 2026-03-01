export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            products: {
                Row: {
                    id: string
                    name: string
                    description: string | null
                    price: number
                    stock: number
                    category: string | null
                    condition: string | null
                    rarity: string | null
                    language: string | null
                    image_url: string | null
                    created_at: string
                    updated_at: string
                }
                Insert: Omit<Database['public']['Tables']['products']['Row'], 'id' | 'created_at' | 'updated_at'>
                Update: Partial<Database['public']['Tables']['products']['Insert']>
            }
            product_variants: {
                Row: {
                    id: string
                    product_id: string
                    condition: string
                    price: number
                    stock: number
                    created_at: string
                    updated_at: string
                }
                Insert: Omit<Database['public']['Tables']['product_variants']['Row'], 'id' | 'created_at' | 'updated_at'>
                Update: Partial<Database['public']['Tables']['product_variants']['Insert']>
            }
            checkout_locks: {
                Row: {
                    id: string
                    product_id: string
                    user_id: string
                    quantity: number
                    variant_id: string | null
                    locked_at: string
                    expires_at: string
                }
                Insert: Omit<Database['public']['Tables']['checkout_locks']['Row'], 'id' | 'locked_at'>
                Update: Partial<Database['public']['Tables']['checkout_locks']['Insert']>
            }
            orders: {
                Row: {
                    id: string
                    user_id: string
                    status: string
                    payment_method: string | null
                    total_amount: number
                    payment_reference: string | null
                    tracking_number: string | null
                    shipping_address: string | null
                    created_at: string
                    updated_at: string
                }
                Insert: Omit<Database['public']['Tables']['orders']['Row'], 'id' | 'created_at' | 'updated_at'>
                Update: Partial<Database['public']['Tables']['orders']['Insert']>
            }
            order_items: {
                Row: {
                    id: string
                    order_id: string
                    product_id: string
                    variant_id: string | null
                    quantity: number
                    price_at_time: number
                    created_at: string
                }
                Insert: Omit<Database['public']['Tables']['order_items']['Row'], 'id' | 'created_at'>
                Update: Partial<Database['public']['Tables']['order_items']['Insert']>
            }
        }
    }
}
