"use client";

import { useState } from "react";
import { X, Save, Edit2, Trash2, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { updateProduct, deleteProduct } from "./actions";
import { Database } from "@/types/supabase";

type Product = Database["public"]["Tables"]["products"]["Row"];

const CATEGORIES = [
    { value: "pokemon", label: "Pokémon TCG" },
    { value: "onepiece", label: "One Piece TCG" },
    { value: "nba", label: "NBA Cards" },
    { value: "sealed", label: "Sealed Products" },
    { value: "accessories", label: "Accessories" },
];

const CONDITIONS = [
    { value: "NM", label: "Near Mint (NM)" },
    { value: "LP", label: "Lightly Played (LP)" },
    { value: "MP", label: "Moderately Played (MP)" },
    { value: "HP", label: "Heavily Played (HP)" },
    { value: "DMG", label: "Damaged (DMG)" },
    { value: "Sealed", label: "Sealed" },
];

const RARITIES = [
    { value: "Common", label: "Common" },
    { value: "Uncommon", label: "Uncommon" },
    { value: "Rare", label: "Rare" },
    { value: "Holo Rare", label: "Holo Rare" },
    { value: "Ultra Rare", label: "Ultra Rare" },
    { value: "Secret Rare", label: "Secret Rare" },
    { value: "Illustration Rare", label: "Illustration Rare" },
    { value: "Alternative Art", label: "Alternative Art" },
    { value: "Super Rare", label: "Super Rare" },
    { value: "Special Art Rare", label: "Special Art Rare" },
    { value: "Base", label: "Base" },
];

const LANGUAGES = [
    { value: "English", label: "English" },
    { value: "Japanese", label: "Japanese" },
    { value: "Korean", label: "Korean" },
    { value: "Chinese", label: "Chinese" },
    { value: "Filipino", label: "Filipino" },
];

export default function EditProductModal({ product }: { product: Product }) {
    const [isOpen, setIsOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    const [formData, setFormData] = useState({
        name: product.name,
        description: product.description || "",
        price: product.price,
        stock: product.stock,
        category: product.category || "",
        rarity: product.rarity || "",
        condition: product.condition || "",
        language: product.language || "",
        image_url: product.image_url || "",
    });

    const handleOpen = () => {
        // Reset form data to current product values (fixes stale state bug)
        setFormData({
            name: product.name,
            description: product.description || "",
            price: product.price,
            stock: product.stock,
            category: product.category || "",
            rarity: product.rarity || "",
            condition: product.condition || "",
            language: product.language || "",
            image_url: product.image_url || "",
        });
        setToast(null);
        setIsOpen(true);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: name === "price" || name === "stock" ? Number(value) : value,
        }));
    };

    const showToast = (type: 'success' | 'error', message: string) => {
        setToast({ type, message });
        if (type === 'success') {
            setTimeout(() => setToast(null), 2000);
        }
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await updateProduct(product.id, formData);
            showToast('success', 'Product updated successfully');
            setTimeout(() => setIsOpen(false), 1000);
        } catch (error) {
            console.error("Failed to save product", error);
            showToast('error', 'Failed to save product changes.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm(`Are you sure you want to delete "${product.name}"? This action cannot be undone.`)) return;
        setIsDeleting(true);
        try {
            await deleteProduct(product.id);
            setIsOpen(false);
        } catch (error) {
            console.error("Failed to delete product", error);
            showToast('error', 'Failed to delete product.');
        } finally {
            setIsDeleting(false);
        }
    };

    const selectClass = "w-full bg-[#0a0a0a] border border-[#333] rounded px-3 py-2 text-sm text-white focus:border-emerald-600 focus:outline-none transition-colors appearance-none cursor-pointer";
    const inputClass = "w-full bg-[#0a0a0a] border border-[#333] rounded px-3 py-2 text-sm text-white focus:border-emerald-600 focus:outline-none transition-colors";
    const labelClass = "block text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-1";

    return (
        <>
            <button
                onClick={handleOpen}
                className="text-xs text-[#143a24] hover:text-emerald-400 font-bold uppercase tracking-wider transition-colors pt-1 flex items-center justify-end gap-1"
            >
                <Edit2 className="w-3 h-3" /> Edit
            </button>

            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                    <div className="bg-[#111] border border-[#1c1c1c] rounded-lg shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">

                        {/* Header */}
                        <div className="p-4 border-b border-[#1c1c1c] flex justify-between items-center bg-[#161616]">
                            <h2 className="text-lg font-bold uppercase tracking-tight text-white">Edit Product</h2>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="text-gray-500 hover:text-white transition-colors"
                                disabled={isSaving}
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Toast */}
                        {toast && (
                            <div className={`mx-6 mt-4 flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold border ${toast.type === 'success'
                                    ? 'bg-emerald-900/20 text-emerald-400 border-emerald-900/30'
                                    : 'bg-red-900/20 text-red-400 border-red-900/30'
                                }`}>
                                {toast.type === 'success'
                                    ? <CheckCircle className="w-3.5 h-3.5 flex-shrink-0" />
                                    : <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />}
                                {toast.message}
                            </div>
                        )}

                        {/* Form Body */}
                        <div className="p-6 overflow-y-auto flex-1 space-y-4 text-left">
                            {/* Name */}
                            <div>
                                <label className={labelClass}>Product Name</label>
                                <input type="text" name="name" value={formData.name} onChange={handleChange} className={inputClass} />
                            </div>

                            {/* Description */}
                            <div>
                                <label className={labelClass}>Description</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows={3}
                                    placeholder="Enter product description..."
                                    className={`${inputClass} resize-none`}
                                />
                            </div>

                            {/* Price & Stock */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className={labelClass}>Price (₱)</label>
                                    <input type="number" name="price" value={formData.price} onChange={handleChange} min="0" step="0.01" className={inputClass} />
                                </div>
                                <div>
                                    <label className={labelClass}>Stock</label>
                                    <input type="number" name="stock" value={formData.stock} onChange={handleChange} min="0" step="1" className={inputClass} />
                                </div>
                            </div>

                            {/* Category & Language (dropdowns) */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className={labelClass}>Category</label>
                                    <select name="category" value={formData.category} onChange={handleChange} className={selectClass}>
                                        <option value="">Select category</option>
                                        {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className={labelClass}>Language</label>
                                    <select name="language" value={formData.language} onChange={handleChange} className={selectClass}>
                                        <option value="">Select language</option>
                                        {LANGUAGES.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
                                    </select>
                                </div>
                            </div>

                            {/* Rarity & Condition (dropdowns) */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className={labelClass}>Rarity</label>
                                    <select name="rarity" value={formData.rarity} onChange={handleChange} className={selectClass}>
                                        <option value="">Select rarity</option>
                                        {RARITIES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className={labelClass}>Condition</label>
                                    <select name="condition" value={formData.condition} onChange={handleChange} className={selectClass}>
                                        <option value="">Select condition</option>
                                        {CONDITIONS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                                    </select>
                                </div>
                            </div>

                            {/* Image URL */}
                            <div>
                                <label className={labelClass}>Image URL</label>
                                <input type="text" name="image_url" value={formData.image_url} onChange={handleChange} className={inputClass} />
                                {formData.image_url && (
                                    <div className="mt-2 text-xs text-gray-400 truncate flex items-center gap-2">
                                        <div className="w-8 h-8 rounded border border-[#333] overflow-hidden bg-black shrink-0">
                                            <img src={formData.image_url} alt="Preview" className="w-full h-full object-cover" />
                                        </div>
                                        Preview
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="p-4 border-t border-[#1c1c1c] bg-[#161616] flex justify-between items-center">
                            <button
                                onClick={handleDelete}
                                disabled={isSaving || isDeleting}
                                className="text-xs text-gray-600 hover:text-red-400 font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 px-3 py-2 rounded hover:bg-red-900/10 disabled:opacity-50"
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                                {isDeleting ? 'Deleting...' : 'Delete'}
                            </button>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="px-4 py-2 rounded text-sm font-bold uppercase tracking-wider text-gray-400 hover:text-white transition-colors"
                                    disabled={isSaving}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSave}
                                    disabled={isSaving || isDeleting}
                                    className="bg-emerald-700 hover:bg-emerald-600 text-white px-6 py-2 rounded font-bold uppercase tracking-wider transition-colors text-sm flex items-center gap-2 disabled:opacity-50"
                                >
                                    {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                    Save Changes
                                </button>
                            </div>
                        </div>

                    </div>
                </div>
            )}
        </>
    );
}
