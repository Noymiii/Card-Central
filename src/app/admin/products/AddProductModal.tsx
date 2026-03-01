"use client";

import { useState } from "react";
import { X, Save, Plus } from "lucide-react";
import { createProduct } from "./actions";

const CATEGORIES = [
    "Pokémon TCG",
    "One Piece TCG",
    "NBA Cards",
    "Sealed Products",
    "Accessories",
];

const CONDITIONS = [
    "Near Mint (NM)",
    "Lightly Played (LP)",
    "Moderately Played (MP)",
    "Heavily Played (HP)",
    "Damaged (DMG)",
];

const RARITIES = [
    "Common",
    "Uncommon",
    "Rare",
    "Holo Rare",
    "Ultra Rare",
    "Secret Rare",
    "Illustration Rare",
    "Special Art Rare",
    "Hyper Rare",
];

const LANGUAGES = ["English", "Japanese", "Korean", "Chinese", "Thai"];

const INITIAL_FORM = {
    name: "",
    description: "",
    price: 0,
    stock: 0,
    category: "",
    rarity: "",
    condition: "",
    language: "",
    image_url: "",
};

export default function AddProductModal() {
    const [isOpen, setIsOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [error, setError] = useState<string | null>(null);

    const handleOpen = () => {
        setFormData(INITIAL_FORM);
        setError(null);
        setIsOpen(true);
    };

    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]:
                name === "price" || name === "stock" ? Number(value) : value,
        }));
    };

    const handleSave = async () => {
        // Basic validation
        if (!formData.name.trim()) {
            setError("Product name is required.");
            return;
        }
        if (formData.price <= 0) {
            setError("Price must be greater than 0.");
            return;
        }

        setError(null);
        setIsSaving(true);
        try {
            await createProduct(formData);
            setIsOpen(false);
        } catch (err) {
            console.error("Failed to create product", err);
            setError("Failed to create product. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <>
            <button
                onClick={handleOpen}
                className="bg-[#143a24] hover:bg-[#1a4a2e] text-white px-4 py-3 rounded-md font-bold uppercase tracking-wider transition-colors text-xs flex items-center gap-2"
            >
                <Plus className="w-4 h-4" /> Add Product
            </button>

            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                    <div className="bg-[#111] border border-[#1c1c1c] rounded-lg shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
                        {/* Header */}
                        <div className="p-4 border-b border-[#1c1c1c] flex justify-between items-center bg-[#161616]">
                            <h2 className="text-lg font-bold uppercase tracking-tight text-white">
                                Add New Product
                            </h2>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="text-gray-500 hover:text-white transition-colors"
                                disabled={isSaving}
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Form Body */}
                        <div className="p-6 overflow-y-auto flex-1 space-y-4 text-left">
                            {error && (
                                <div className="bg-red-900/20 border border-red-900/50 text-red-400 text-xs font-semibold px-3 py-2 rounded-md">
                                    {error}
                                </div>
                            )}

                            {/* Product Name */}
                            <div>
                                <label className="block text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-1">
                                    Product Name{" "}
                                    <span className="text-red-400">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder='e.g. Charizard ex — Obsidian Flames #215'
                                    className="w-full bg-[#0a0a0a] border border-[#333] rounded px-3 py-2 text-sm text-white focus:border-[#143a24] focus:outline-none transition-colors placeholder-gray-600"
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-1">
                                    Description
                                </label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows={3}
                                    placeholder="Card details, set info, special notes..."
                                    className="w-full bg-[#0a0a0a] border border-[#333] rounded px-3 py-2 text-sm text-white focus:border-[#143a24] focus:outline-none transition-colors resize-none placeholder-gray-600"
                                />
                            </div>

                            {/* Price & Stock */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-1">
                                        Price (₱){" "}
                                        <span className="text-red-400">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        name="price"
                                        value={formData.price || ""}
                                        onChange={handleChange}
                                        min="0"
                                        step="0.01"
                                        placeholder="0.00"
                                        className="w-full bg-[#0a0a0a] border border-[#333] rounded px-3 py-2 text-sm text-white focus:border-[#143a24] focus:outline-none transition-colors placeholder-gray-600"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-1">
                                        Stock
                                    </label>
                                    <input
                                        type="number"
                                        name="stock"
                                        value={formData.stock || ""}
                                        onChange={handleChange}
                                        min="0"
                                        step="1"
                                        placeholder="0"
                                        className="w-full bg-[#0a0a0a] border border-[#333] rounded px-3 py-2 text-sm text-white focus:border-[#143a24] focus:outline-none transition-colors placeholder-gray-600"
                                    />
                                </div>
                            </div>

                            {/* Category & Language */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-1">
                                        Category
                                    </label>
                                    <select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleChange}
                                        className="w-full bg-[#0a0a0a] border border-[#333] rounded px-3 py-2 text-sm text-white focus:border-[#143a24] focus:outline-none transition-colors appearance-none cursor-pointer"
                                    >
                                        <option value="" className="text-gray-500">
                                            Select category...
                                        </option>
                                        {CATEGORIES.map((c) => (
                                            <option key={c} value={c} className="bg-[#111]">
                                                {c}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-1">
                                        Language
                                    </label>
                                    <select
                                        name="language"
                                        value={formData.language}
                                        onChange={handleChange}
                                        className="w-full bg-[#0a0a0a] border border-[#333] rounded px-3 py-2 text-sm text-white focus:border-[#143a24] focus:outline-none transition-colors appearance-none cursor-pointer"
                                    >
                                        <option value="" className="text-gray-500">
                                            Select language...
                                        </option>
                                        {LANGUAGES.map((l) => (
                                            <option key={l} value={l} className="bg-[#111]">
                                                {l}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Rarity & Condition */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-1">
                                        Rarity
                                    </label>
                                    <select
                                        name="rarity"
                                        value={formData.rarity}
                                        onChange={handleChange}
                                        className="w-full bg-[#0a0a0a] border border-[#333] rounded px-3 py-2 text-sm text-white focus:border-[#143a24] focus:outline-none transition-colors appearance-none cursor-pointer"
                                    >
                                        <option value="" className="text-gray-500">
                                            Select rarity...
                                        </option>
                                        {RARITIES.map((r) => (
                                            <option key={r} value={r} className="bg-[#111]">
                                                {r}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-1">
                                        Condition
                                    </label>
                                    <select
                                        name="condition"
                                        value={formData.condition}
                                        onChange={handleChange}
                                        className="w-full bg-[#0a0a0a] border border-[#333] rounded px-3 py-2 text-sm text-white focus:border-[#143a24] focus:outline-none transition-colors appearance-none cursor-pointer"
                                    >
                                        <option value="" className="text-gray-500">
                                            Select condition...
                                        </option>
                                        {CONDITIONS.map((c) => (
                                            <option key={c} value={c} className="bg-[#111]">
                                                {c}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Image URL */}
                            <div>
                                <label className="block text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-1">
                                    Image URL
                                </label>
                                <input
                                    type="text"
                                    name="image_url"
                                    value={formData.image_url}
                                    onChange={handleChange}
                                    placeholder="https://..."
                                    className="w-full bg-[#0a0a0a] border border-[#333] rounded px-3 py-2 text-sm text-white focus:border-[#143a24] focus:outline-none transition-colors placeholder-gray-600"
                                />
                                {formData.image_url && (
                                    <div className="mt-2 text-xs text-gray-400 truncate flex items-center gap-2">
                                        <div className="w-8 h-8 rounded border border-[#333] overflow-hidden bg-black shrink-0">
                                            <img
                                                src={formData.image_url}
                                                alt="Preview"
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        Preview
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="p-4 border-t border-[#1c1c1c] bg-[#161616] flex justify-end gap-3">
                            <button
                                onClick={() => setIsOpen(false)}
                                className="px-4 py-2 rounded text-sm font-bold uppercase tracking-wider text-gray-400 hover:text-white transition-colors"
                                disabled={isSaving}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={isSaving}
                                className="bg-[#143a24] hover:bg-[#1a4a2e] text-white px-6 py-2 rounded font-bold uppercase tracking-wider transition-colors text-sm flex items-center gap-2 disabled:opacity-50"
                            >
                                {isSaving ? (
                                    <svg
                                        className="animate-spin h-4 w-4 text-white"
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                    >
                                        <circle
                                            className="opacity-25"
                                            cx="12"
                                            cy="12"
                                            r="10"
                                            stroke="currentColor"
                                            strokeWidth="4"
                                        ></circle>
                                        <path
                                            className="opacity-75"
                                            fill="currentColor"
                                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                        ></path>
                                    </svg>
                                ) : (
                                    <Save className="w-4 h-4" />
                                )}
                                Add Product
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
