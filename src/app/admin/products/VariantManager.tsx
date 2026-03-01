"use client";

import { useState } from "react";
import { Plus, Trash2, Save, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { createVariant, updateVariant, deleteVariant } from "./actions";
import InlineEditCell from "./InlineEditCell";

const CONDITIONS = [
    "Near Mint (NM)",
    "Lightly Played (LP)",
    "Moderately Played (MP)",
    "Heavily Played (HP)",
    "Damaged (DMG)",
];

interface Variant {
    id: string;
    product_id: string;
    condition: string;
    price: number;
    stock: number;
    created_at: string;
    updated_at: string;
}

interface VariantManagerProps {
    productId: string;
    productName: string;
    variants: Variant[];
}

export default function VariantManager({
    productId,
    productName,
    variants: initialVariants,
}: VariantManagerProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [variants, setVariants] = useState(initialVariants);
    const [isAdding, setIsAdding] = useState(false);
    const [savingId, setSavingId] = useState<string | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    // New variant form
    const [newCondition, setNewCondition] = useState("");
    const [newPrice, setNewPrice] = useState("");
    const [newStock, setNewStock] = useState("");

    const usedConditions = variants.map((v) => v.condition);
    const availableConditions = CONDITIONS.filter(
        (c) => !usedConditions.includes(c)
    );

    const handleAddVariant = async () => {
        if (!newCondition || !newPrice) {
            setError("Condition and price are required.");
            return;
        }
        setError(null);
        setIsAdding(true);
        try {
            await createVariant({
                product_id: productId,
                condition: newCondition,
                price: parseFloat(newPrice),
                stock: parseInt(newStock) || 0,
            });
            // Optimistically add to local state
            setVariants((prev) => [
                ...prev,
                {
                    id: crypto.randomUUID(),
                    product_id: productId,
                    condition: newCondition,
                    price: parseFloat(newPrice),
                    stock: parseInt(newStock) || 0,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString(),
                },
            ]);
            setNewCondition("");
            setNewPrice("");
            setNewStock("");
        } catch {
            setError("Failed to add variant.");
        } finally {
            setIsAdding(false);
        }
    };

    const handleQuickEdit = async (variantId: string, field: 'price' | 'stock', newValue: number) => {
        const variant = variants.find(v => v.id === variantId);
        if (!variant) return;

        try {
            await updateVariant(variantId, {
                price: field === 'price' ? newValue : variant.price,
                stock: field === 'stock' ? newValue : variant.stock,
            });
            setVariants((prev) =>
                prev.map((v) =>
                    v.id === variantId
                        ? { ...v, [field]: newValue }
                        : v
                )
            );
            setError(null);
        } catch {
            setError("Failed to update variant.");
            throw new Error("Update failed"); // Rethrow for InlineEditCell
        }
    };

    const handleDelete = async (variantId: string) => {
        if (!confirm("Remove this condition variant?")) return;
        setDeletingId(variantId);
        try {
            await deleteVariant(variantId);
            setVariants((prev) => prev.filter((v) => v.id !== variantId));
        } catch {
            setError("Failed to delete variant.");
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="border-t border-[#1c1c1c]">
            {/* Toggle Header */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full px-6 py-3 flex items-center justify-between text-left hover:bg-[#161616] transition-colors"
            >
                <div className="flex items-center gap-2">
                    <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">
                        Condition Variants
                    </span>
                    {variants.length > 0 && (
                        <span className="bg-emerald-900/20 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-900/30">
                            {variants.length}
                        </span>
                    )}
                </div>
                {isOpen ? (
                    <ChevronUp className="w-3.5 h-3.5 text-gray-500" />
                ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
                )}
            </button>

            {isOpen && (
                <div className="px-6 pb-4 space-y-3">
                    {error && (
                        <div className="bg-red-900/20 border border-red-900/50 text-red-400 text-xs font-semibold px-3 py-2 rounded-md">
                            {error}
                        </div>
                    )}

                    {/* Existing Variants */}
                    {variants.length > 0 ? (
                        <div className="rounded-lg border border-[#1c1c1c] overflow-hidden">
                            <table className="w-full text-xs">
                                <thead className="bg-[#161616] text-gray-500 uppercase tracking-wider font-bold">
                                    <tr>
                                        <th className="px-4 py-2.5 text-left">Condition</th>
                                        <th className="px-4 py-2.5 text-right">Price</th>
                                        <th className="px-4 py-2.5 text-center">Stock</th>
                                        <th className="px-4 py-2.5 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#1c1c1c]">
                                    {variants.map((variant) => (
                                        <tr
                                            key={variant.id}
                                            className="hover:bg-[#1a1a1a] transition-colors"
                                        >
                                            <td className="px-4 py-2.5">
                                                <span className="text-white font-semibold">
                                                    {variant.condition}
                                                </span>
                                            </td>
                                            <td className="px-4 py-2.5 text-right w-36">
                                                <InlineEditCell
                                                    type="price"
                                                    value={variant.price}
                                                    onSave={(newVal) => handleQuickEdit(variant.id, 'price', newVal)}
                                                    align="right"
                                                />
                                            </td>
                                            <td className="px-4 py-2.5 text-center w-28">
                                                <InlineEditCell
                                                    type="stock"
                                                    value={variant.stock}
                                                    onSave={(newVal) => handleQuickEdit(variant.id, 'stock', newVal)}
                                                    align="center"
                                                />
                                            </td>
                                            <td className="px-4 py-2.5 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => handleDelete(variant.id)}
                                                        disabled={deletingId === variant.id}
                                                        className="text-gray-500 hover:text-red-400 transition-colors disabled:opacity-50 p-1"
                                                        title="Delete variant"
                                                    >
                                                        {deletingId === variant.id ? (
                                                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                        ) : (
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                        )}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="text-xs text-gray-600 italic py-2">
                            No variants yet. This product uses its base price & stock. Add
                            condition variants below to enable multi-condition pricing.
                        </p>
                    )}

                    {/* Add New Variant */}
                    {availableConditions.length > 0 && (
                        <div className="flex items-end gap-2 pt-1">
                            <div className="flex-1">
                                <label className="block text-[9px] text-gray-600 uppercase tracking-widest font-bold mb-1">
                                    Condition
                                </label>
                                <select
                                    value={newCondition}
                                    onChange={(e) => setNewCondition(e.target.value)}
                                    className="w-full bg-[#0a0a0a] border border-[#333] rounded px-2.5 py-1.5 text-xs text-white focus:border-[#143a24] focus:outline-none appearance-none cursor-pointer"
                                >
                                    <option value="">Select...</option>
                                    {availableConditions.map((c) => (
                                        <option key={c} value={c} className="bg-[#111]">
                                            {c}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="w-28">
                                <label className="block text-[9px] text-gray-600 uppercase tracking-widest font-bold mb-1">
                                    Price (₱)
                                </label>
                                <input
                                    type="number"
                                    value={newPrice}
                                    onChange={(e) => setNewPrice(e.target.value)}
                                    min="0"
                                    step="0.01"
                                    placeholder="0.00"
                                    className="w-full bg-[#0a0a0a] border border-[#333] rounded px-2.5 py-1.5 text-xs text-white focus:border-[#143a24] focus:outline-none placeholder-gray-600"
                                />
                            </div>
                            <div className="w-20">
                                <label className="block text-[9px] text-gray-600 uppercase tracking-widest font-bold mb-1">
                                    Stock
                                </label>
                                <input
                                    type="number"
                                    value={newStock}
                                    onChange={(e) => setNewStock(e.target.value)}
                                    min="0"
                                    step="1"
                                    placeholder="0"
                                    className="w-full bg-[#0a0a0a] border border-[#333] rounded px-2.5 py-1.5 text-xs text-white focus:border-[#143a24] focus:outline-none placeholder-gray-600"
                                />
                            </div>
                            <button
                                onClick={handleAddVariant}
                                disabled={isAdding || !newCondition}
                                className="bg-[#143a24] hover:bg-[#1a4a2e] text-white px-3 py-1.5 rounded text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                            >
                                {isAdding ? (
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                    <Plus className="w-3 h-3" />
                                )}
                                Add
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
