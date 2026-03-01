'use client'

import { useState } from 'react'
import { Truck, Check, Loader2 } from 'lucide-react'
import { updateTrackingNumber } from './actions'

export default function TrackingInput({
    orderId,
    currentTracking,
}: {
    orderId: string
    currentTracking: string | null
}) {
    const [tracking, setTracking] = useState(currentTracking || '')
    const [isSaving, setIsSaving] = useState(false)
    const [saved, setSaved] = useState(false)
    const [isEditing, setIsEditing] = useState(false)

    const handleSave = async () => {
        if (!tracking.trim()) return
        setIsSaving(true)
        try {
            await updateTrackingNumber(orderId, tracking.trim())
            setSaved(true)
            setIsEditing(false)
            setTimeout(() => setSaved(false), 2000)
        } catch (error) {
            console.error('Failed to save tracking number', error)
            alert('Failed to save tracking number.')
        } finally {
            setIsSaving(false)
        }
    }

    if (!isEditing && !currentTracking) {
        return (
            <button
                onClick={() => setIsEditing(true)}
                className="text-[10px] text-gray-500 hover:text-blue-400 uppercase tracking-wider font-bold flex items-center gap-1 transition-colors"
            >
                <Truck className="w-3 h-3" />
                Add Tracking
            </button>
        )
    }

    if (!isEditing && currentTracking) {
        return (
            <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] text-blue-400">{currentTracking}</span>
                <button
                    onClick={() => setIsEditing(true)}
                    className="text-[10px] text-gray-500 hover:text-white transition-colors"
                >
                    Edit
                </button>
            </div>
        )
    }

    return (
        <div className="flex items-center gap-1.5">
            <input
                type="text"
                value={tracking}
                onChange={(e) => setTracking(e.target.value)}
                placeholder="Enter tracking #"
                className="bg-[#0a0a0a] border border-[#2a2a2a] text-white text-xs px-2.5 py-1.5 rounded-md w-36 focus:outline-none focus:border-blue-500 transition-colors placeholder-gray-600"
            />
            <button
                onClick={handleSave}
                disabled={isSaving || !tracking.trim()}
                className="bg-blue-600 hover:bg-blue-500 text-white p-1.5 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isSaving ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                ) : saved ? (
                    <Check className="w-3 h-3" />
                ) : (
                    <Check className="w-3 h-3" />
                )}
            </button>
            <button
                onClick={() => setIsEditing(false)}
                className="text-[10px] text-gray-500 hover:text-gray-300 transition-colors"
            >
                Cancel
            </button>
        </div>
    )
}
