import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { type Product } from '@/lib/data/products';

interface VariantInfo {
    id: string;
    condition: string;
    price: number;
    stock: number;
}

export interface CartItem extends Product {
    cartQuantity: number;
    variantId?: string;
    variantCondition?: string;
    variantPrice?: number;
    variantStock?: number;
}

interface CartState {
    items: CartItem[];
    isOpen: boolean;
    addItem: (product: Product, quantity?: number, variant?: VariantInfo) => void;
    removeItem: (productId: string, variantId?: string) => void;
    updateQuantity: (productId: string, quantity: number, variantId?: string) => void;
    clearCart: () => void;
    toggleCart: () => void;
    openCart: () => void;
    closeCart: () => void;
}

// Composite key for deduplication: product-only items vs variant-specific items
function getCartKey(productId: string, variantId?: string): string {
    return variantId ? `${productId}::${variantId}` : productId;
}

function matchesItem(item: CartItem, productId: string, variantId?: string): boolean {
    if (variantId) {
        return item.id === productId && item.variantId === variantId;
    }
    return item.id === productId && !item.variantId;
}

export const useCartStore = create<CartState>()(
    persist(
        (set, get) => ({
            items: [],
            isOpen: false,

            addItem: (product, quantity = 1, variant) => set((state) => {
                const existingItem = state.items.find(item =>
                    matchesItem(item, product.id, variant?.id)
                );

                const maxStock = variant ? variant.stock : product.stock;

                if (existingItem) {
                    const newQuantity = Math.min(existingItem.cartQuantity + quantity, maxStock);
                    return {
                        items: state.items.map(item =>
                            matchesItem(item, product.id, variant?.id)
                                ? { ...item, cartQuantity: newQuantity }
                                : item
                        ),
                        isOpen: true,
                    };
                }

                // New cart item
                const cartItem: CartItem = {
                    ...product,
                    cartQuantity: Math.min(quantity, maxStock),
                    ...(variant ? {
                        variantId: variant.id,
                        variantCondition: variant.condition,
                        variantPrice: variant.price,
                        variantStock: variant.stock,
                    } : {}),
                };

                return {
                    items: [...state.items, cartItem],
                    isOpen: true,
                };
            }),

            removeItem: (productId, variantId) => set((state) => ({
                items: state.items.filter(item => !matchesItem(item, productId, variantId))
            })),

            updateQuantity: (productId, quantity, variantId) => set((state) => {
                const item = state.items.find(i => matchesItem(i, productId, variantId));
                if (!item) return state;

                const maxStock = item.variantStock ?? item.stock;
                const validQuantity = Math.max(1, Math.min(quantity, maxStock));

                return {
                    items: state.items.map(item =>
                        matchesItem(item, productId, variantId)
                            ? { ...item, cartQuantity: validQuantity }
                            : item
                    )
                };
            }),

            clearCart: () => set({ items: [] }),

            toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),
            openCart: () => set({ isOpen: true }),
            closeCart: () => set({ isOpen: false })
        }),
        {
            name: 'card-central-cart',
            partialize: (state) => ({ items: state.items }),
        }
    )
);
