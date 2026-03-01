"use client";

import { useState, useRef, useEffect } from "react";
import { Loader2, Check } from "lucide-react";

interface InlineEditCellProps {
    value: number;
    type: "price" | "stock";
    onSave: (newValue: number) => Promise<void>;
    disabled?: boolean;
    align?: "left" | "center" | "right";
}

export default function InlineEditCell({
    value,
    type,
    onSave,
    disabled = false,
    align = "right",
}: InlineEditCellProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [inputValue, setInputValue] = useState(value.toString());
    const [isSaving, setIsSaving] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    // Update internal state if external value changes (and we're not editing)
    useEffect(() => {
        if (!isEditing && !isSaving) {
            setInputValue(value.toString());
        }
    }, [value, isEditing, isSaving]);

    // Auto-focus when entering edit mode, and select all text
    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus();
            inputRef.current.select();
        }
    }, [isEditing]);

    const handleSave = async () => {
        const numValue = type === "price" ? parseFloat(inputValue) : parseInt(inputValue, 10);

        // Validation
        if (isNaN(numValue) || numValue < 0) {
            setInputValue(value.toString());
            setIsEditing(false);
            return;
        }

        // If unchanged, just exit edit mode
        if (numValue === value) {
            setIsEditing(false);
            return;
        }

        setIsSaving(true);
        setIsEditing(false);

        try {
            await onSave(numValue);
            // Show brief success checkmark
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 2000);
        } catch (error) {
            console.error("Save failed", error);
            // Revert on error
            setInputValue(value.toString());
        } finally {
            setIsSaving(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleSave();
        } else if (e.key === "Escape") {
            setInputValue(value.toString());
            setIsEditing(false);
        }
    };

    const alignmentClasses = {
        left: "text-left",
        center: "text-center",
        right: "text-right",
    };

    if (isEditing) {
        return (
            <div className={`relative flex items-center ${align === 'right' ? 'justify-end' : align === 'center' ? 'justify-center' : 'justify-start'}`}>
                {type === "price" && <span className="absolute left-2 text-gray-500 text-xs">₱</span>}
                <input
                    ref={inputRef}
                    type="number"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onBlur={handleSave}
                    onKeyDown={handleKeyDown}
                    disabled={disabled || isSaving}
                    min="0"
                    step={type === "price" ? "0.01" : "1"}
                    className={`w-20 bg-[#0a0a0a] border border-emerald-600 rounded px-2 py-1 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 ${type === "price" ? "pl-5" : ""} ${alignmentClasses[align]}`}
                />
            </div>
        );
    }

    return (
        <div
            className={`group relative flex items-center gap-1.5 cursor-pointer rounded px-1.5 py-1 -mx-1.5 transition-colors ${disabled ? '' : 'hover:bg-[#1c1c1c] hover:border hover:border-[#333]'} ${align === 'right' ? 'justify-end' : align === 'center' ? 'justify-center' : 'justify-start'}`}
            onClick={() => !disabled && setIsEditing(true)}
            title={disabled ? "" : "Click to edit"}
        >
            {isSaving ? (
                <Loader2 className="w-3 h-3 text-emerald-500 animate-spin" />
            ) : showSuccess ? (
                <Check className="w-3 h-3 text-emerald-500" />
            ) : null}

            <span className={`font-bold ${type === 'price' ? 'text-emerald-400 text-sm' : 'text-white text-xs'}`}>
                {type === "price"
                    ? `₱${value.toLocaleString(undefined, { minimumFractionDigits: 2 })}`
                    : value
                }
            </span>

            {/* Hover pencil indicator (only visible on hover when not disabled) */}
            {!disabled && !isSaving && !showSuccess && (
                <svg className="w-3 h-3 text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
            )}
        </div>
    );
}
