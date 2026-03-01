'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { useCartStore } from '@/lib/stores/cart'
import { Loader2, AlertCircle, Clock, ShoppingBag, AlertTriangle } from 'lucide-react'
import Link from 'next/link'

interface FieldErrors {
    email?: string
    firstName?: string
    lastName?: string
    shippingAddress?: string
}

function validateEmail(email: string): string | undefined {
    if (!email.trim()) return 'Email address is required.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Please enter a valid email address.'
    return undefined
}

function validateName(value: string, fieldName: string): string | undefined {
    if (!value.trim()) return `${fieldName} is required.`
    if (value.trim().length < 2) return `${fieldName} must be at least 2 characters.`
    if (!/^[a-zA-ZÀ-ÿ\s'-]+$/.test(value.trim())) return `${fieldName} contains invalid characters.`
    return undefined
}

function validateAddress(address: string): string | undefined {
    if (!address.trim()) return 'Shipping address is required.'
    if (address.trim().length < 10) return 'Please enter a complete shipping address (at least 10 characters).'
    return undefined
}

export default function CheckoutPage() {
    const router = useRouter()
    const { items, clearCart } = useCartStore()
    const cartTotal = items.reduce((total, item) => total + (item.price * item.cartQuantity), 0)

    const [isLocking, setIsLocking] = useState(true)
    const [lockError, setLockError] = useState<string | null>(null)
    const [expiresAt, setExpiresAt] = useState<Date | null>(null)
    const [timeLeft, setTimeLeft] = useState<string>('15:00')
    const [isExpired, setIsExpired] = useState(false)
    const [isProcessingPayment, setIsProcessingPayment] = useState(false)
    const [apiError, setApiError] = useState<string | null>(null)

    // Form State
    const [contact, setContact] = useState({ firstName: '', lastName: '', email: '' })
    const [shippingAddress, setShippingAddress] = useState('')

    // Validation State
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
    const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set())
    const [submitAttempted, setSubmitAttempted] = useState(false)

    // We use a ref to prevent double-firing in StrictMode
    const hasAttemptedLock = useRef(false)

    // Mark a field as touched on blur
    const handleBlur = (field: string) => {
        setTouchedFields(prev => new Set(prev).add(field))
        validateField(field)
    }

    // Validate a single field
    const validateField = (field: string) => {
        let error: string | undefined

        switch (field) {
            case 'email':
                error = validateEmail(contact.email)
                break
            case 'firstName':
                error = validateName(contact.firstName, 'First name')
                break
            case 'lastName':
                error = validateName(contact.lastName, 'Last name')
                break
            case 'shippingAddress':
                error = validateAddress(shippingAddress)
                break
        }

        setFieldErrors(prev => ({ ...prev, [field]: error }))
        return error
    }

    // Validate all fields
    const validateAll = (): boolean => {
        const errors: FieldErrors = {
            email: validateEmail(contact.email),
            firstName: validateName(contact.firstName, 'First name'),
            lastName: validateName(contact.lastName, 'Last name'),
            shippingAddress: validateAddress(shippingAddress),
        }

        setFieldErrors(errors)
        setTouchedFields(new Set(['email', 'firstName', 'lastName', 'shippingAddress']))

        return !Object.values(errors).some(e => e !== undefined)
    }

    // Show error only after blur or form submit attempt
    const showError = (field: string): boolean => {
        return (touchedFields.has(field) || submitAttempted) && !!fieldErrors[field as keyof FieldErrors]
    }

    const inputClass = (field: string) => {
        const hasError = showError(field)
        return `w-full border px-4 py-3 rounded-lg text-sm focus:outline-none transition-all ${hasError
            ? 'border-red-300 bg-red-50/50 focus:border-red-400 focus:ring-2 focus:ring-red-100'
            : 'border-gray-200 bg-white focus:border-[#1a7a4c] focus:ring-2 focus:ring-[#1a7a4c]/10'
            }`
    }

    const handleCheckout = async (e: React.FormEvent) => {
        e.preventDefault()
        setSubmitAttempted(true)
        setApiError(null)

        if (!validateAll()) return

        setIsProcessingPayment(true)

        try {
            const response = await fetch('/api/checkout/paymongo', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    items,
                    contactDetails: contact,
                    shippingAddress
                })
            })

            const data = await response.json()

            if (!response.ok) {
                setApiError(data.error || 'Failed to initiate checkout. Please try again.')
                setIsProcessingPayment(false)
                return
            }

            // Redirect to PayMongo Checkout URL
            clearCart()
            window.location.href = data.checkoutUrl

        } catch (error) {
            console.error("Checkout submission error", error)
            setApiError("An error occurred connecting to the payment gateway. Please check your connection and try again.")
            setIsProcessingPayment(false)
        }
    }

    useEffect(() => {
        if (items.length === 0) {
            router.push('/catalog')
            return
        }

        const lockInventory = async () => {
            if (hasAttemptedLock.current) return
            hasAttemptedLock.current = true

            try {
                const response = await fetch('/api/checkout/lock', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ items })
                })

                const data = await response.json()

                if (!response.ok) {
                    setLockError(data.error || 'An error occurred during checkout.')
                    setIsLocking(false)
                    return
                }

                setExpiresAt(new Date(data.expiresAt))
                setIsLocking(false)

            } catch (err) {
                console.error("Lock error", err)
                setLockError("Failed to connect to the server.")
                setIsLocking(false)
            }
        }

        lockInventory()
    }, [items, router])

    // Countdown Timer Logic
    useEffect(() => {
        if (!expiresAt || isExpired) return

        const interval = setInterval(() => {
            const now = new Date().getTime()
            const distance = expiresAt.getTime() - now

            if (distance <= 0) {
                clearInterval(interval)
                setTimeLeft('00:00')
                setIsExpired(true)
                return
            }

            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60))
            const seconds = Math.floor((distance % (1000 * 60)) / 1000)

            setTimeLeft(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`)
        }, 1000)

        return () => clearInterval(interval)
    }, [expiresAt, isExpired])

    if (isLocking) {
        return (
            <div className="min-h-[70vh] flex flex-col items-center justify-center bg-background">
                <Loader2 className="w-12 h-12 animate-spin text-[#1a7a4c] mb-4" />
                <h1 className="text-xl font-bold uppercase tracking-widest text-black">Securing Inventory...</h1>
                <p className="text-gray-500 mt-2 text-sm">Validating stock availability for your items.</p>
            </div>
        )
    }

    if (lockError) {
        return (
            <div className="min-h-[70vh] flex flex-col items-center justify-center bg-background px-4 text-center">
                <AlertCircle className="w-16 h-16 text-red-500 mb-6" />
                <h1 className="text-2xl font-black uppercase tracking-widest text-black max-w-md">Item Reservation Failed</h1>
                <p className="text-gray-600 mt-4 mb-8 max-w-sm">{lockError}</p>
                <div className="flex gap-4">
                    <Link href="/cart" className="px-6 py-3 border-2 border-black text-black font-bold uppercase tracking-widest text-xs hover:bg-gray-100 transition-colors rounded-lg">
                        Review Cart
                    </Link>
                    <Link href="/catalog" className="px-6 py-3 bg-black text-white font-bold uppercase tracking-widest text-xs hover:bg-[#1a7a4c] transition-colors rounded-lg">
                        Continue Shopping
                    </Link>
                </div>
            </div>
        )
    }

    if (isExpired) {
        return (
            <div className="min-h-[70vh] flex flex-col items-center justify-center bg-background px-4 text-center">
                <Clock className="w-16 h-16 text-orange-500 mb-6" />
                <h1 className="text-2xl font-black uppercase tracking-widest text-black max-w-md">Session Expired</h1>
                <p className="text-gray-600 mt-4 mb-8 max-w-sm">
                    Your 15-minute reservation window has ended and your items have been returned to the public inventory.
                </p>
                <Link href="/catalog" className="px-6 py-3 bg-black text-white font-bold uppercase tracking-widest text-xs hover:bg-[#1a7a4c] transition-colors rounded-lg">
                    Return to Catalog
                </Link>
            </div>
        )
    }

    const errorCount = Object.values(fieldErrors).filter(e => e !== undefined).length

    // Main Checkout UI (Once Locked)
    return (
        <div className="min-h-screen bg-[#f8f9fa] py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-8">

                {/* Left Column: Form & Payment */}
                <div className="flex-1 space-y-6">
                    {/* Timer Alert */}
                    <div className="bg-[#1a7a4c] text-white p-4 rounded-xl flex items-center justify-between shadow-md">
                        <div className="flex items-center gap-3">
                            <Clock className="w-5 h-5 animate-pulse" />
                            <div>
                                <h3 className="font-bold text-sm tracking-widest uppercase">Inventory Locked</h3>
                                <p className="text-xs text-emerald-100">Complete your order before time runs out.</p>
                            </div>
                        </div>
                        <div className="text-2xl font-black tracking-tighter tabular-nums">
                            {timeLeft}
                        </div>
                    </div>

                    {/* API Error Banner */}
                    {apiError && (
                        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
                            <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                            <div>
                                <p className="text-sm font-semibold text-red-700">Payment Error</p>
                                <p className="text-sm text-red-600 mt-0.5">{apiError}</p>
                            </div>
                            <button onClick={() => setApiError(null)} className="ml-auto text-red-300 hover:text-red-500 transition-colors text-lg leading-none">&times;</button>
                        </div>
                    )}

                    <form onSubmit={handleCheckout} noValidate className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-lg font-bold text-[#1a1a2e] border-b border-gray-100 pb-4 mb-6">Contact Information</h2>

                        <div className="space-y-5">
                            {/* Email */}
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">
                                    Email Address <span className="text-red-400">*</span>
                                </label>
                                <input
                                    type="email"
                                    value={contact.email}
                                    onChange={e => {
                                        setContact({ ...contact, email: e.target.value })
                                        if (touchedFields.has('email')) validateField('email')
                                    }}
                                    onBlur={() => handleBlur('email')}
                                    className={inputClass('email')}
                                    placeholder="you@example.com"
                                />
                                {showError('email') && (
                                    <p className="mt-1.5 text-xs text-red-500 font-medium flex items-center gap-1">
                                        <AlertCircle className="w-3 h-3" />
                                        {fieldErrors.email}
                                    </p>
                                )}
                            </div>

                            {/* Names */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">
                                        First Name <span className="text-red-400">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={contact.firstName}
                                        onChange={e => {
                                            setContact({ ...contact, firstName: e.target.value })
                                            if (touchedFields.has('firstName')) validateField('firstName')
                                        }}
                                        onBlur={() => handleBlur('firstName')}
                                        className={inputClass('firstName')}
                                        placeholder="Juan"
                                    />
                                    {showError('firstName') && (
                                        <p className="mt-1.5 text-xs text-red-500 font-medium flex items-center gap-1">
                                            <AlertCircle className="w-3 h-3" />
                                            {fieldErrors.firstName}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">
                                        Last Name <span className="text-red-400">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={contact.lastName}
                                        onChange={e => {
                                            setContact({ ...contact, lastName: e.target.value })
                                            if (touchedFields.has('lastName')) validateField('lastName')
                                        }}
                                        onBlur={() => handleBlur('lastName')}
                                        className={inputClass('lastName')}
                                        placeholder="Dela Cruz"
                                    />
                                    {showError('lastName') && (
                                        <p className="mt-1.5 text-xs text-red-500 font-medium flex items-center gap-1">
                                            <AlertCircle className="w-3 h-3" />
                                            {fieldErrors.lastName}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Shipping Address */}
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">
                                    Shipping Address <span className="text-red-400">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={shippingAddress}
                                    onChange={e => {
                                        setShippingAddress(e.target.value)
                                        if (touchedFields.has('shippingAddress')) validateField('shippingAddress')
                                    }}
                                    onBlur={() => handleBlur('shippingAddress')}
                                    className={inputClass('shippingAddress')}
                                    placeholder="123 Main St, Barangay, City, Province"
                                />
                                {showError('shippingAddress') && (
                                    <p className="mt-1.5 text-xs text-red-500 font-medium flex items-center gap-1">
                                        <AlertCircle className="w-3 h-3" />
                                        {fieldErrors.shippingAddress}
                                    </p>
                                )}
                                <p className="mt-1 text-[11px] text-gray-400">Include street, barangay, city, and province for accurate delivery.</p>
                            </div>
                        </div>

                        <h2 className="text-lg font-bold text-[#1a1a2e] border-b border-gray-100 pb-4 mt-10 mb-6">Payment Method</h2>

                        {/* Validation summary on submit attempt */}
                        {submitAttempted && errorCount > 0 && (
                            <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 flex items-center gap-2">
                                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                                <p className="text-xs text-red-600 font-medium">
                                    Please fix {errorCount} {errorCount === 1 ? 'error' : 'errors'} above before proceeding.
                                </p>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isProcessingPayment}
                            className="w-full flex justify-center items-center py-4 bg-[#0157ef] text-white font-bold tracking-widest uppercase hover:bg-blue-700 transition-colors rounded-xl shadow-md mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isProcessingPayment ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                                    Redirecting...
                                </>
                            ) : (
                                "Pay securely with PayMongo"
                            )}
                        </button>
                    </form>
                </div>

                {/* Right Column: Order Summary */}
                <div className="w-full md:w-[350px]">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 sticky top-6">
                        <h2 className="text-sm font-bold uppercase tracking-widest border-b border-gray-100 pb-4 mb-4 flex items-center justify-between text-[#1a1a2e]">
                            Order Summary
                            <span className="bg-[#1a7a4c] text-white w-5 h-5 flex items-center justify-center rounded-full text-[10px]">{items.length}</span>
                        </h2>

                        <div className="space-y-4 mb-6 max-h-[40vh] overflow-y-auto pr-2">
                            {items.map((item) => (
                                <div key={item.id} className="flex gap-4">
                                    <div className="w-16 h-16 bg-[#f5f5f5] rounded-lg border border-gray-100 flex items-center justify-center flex-shrink-0 relative overflow-hidden">
                                        {item.image_url ? (
                                            <Image src={item.image_url} alt={item.name} fill sizes="64px" className="object-contain p-1 rounded-lg" />
                                        ) : (
                                            <span className="text-[8px] font-black rotate-[-45deg] opacity-30">CARD</span>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="text-sm font-bold text-[#1a1a2e] line-clamp-2 leading-tight">{item.name}</h4>
                                        <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-1">Qty: {item.cartQuantity}</p>
                                    </div>
                                    <div className="text-sm font-bold text-right shrink-0 text-[#1a1a2e]">
                                        ₱{(item.price * item.cartQuantity).toLocaleString()}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="border-t border-gray-100 pt-4 space-y-3">
                            <div className="flex justify-between text-sm text-gray-500">
                                <span>Subtotal</span>
                                <span className="font-semibold text-[#1a1a2e]">₱{cartTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                            </div>
                            <div className="flex justify-between text-sm text-gray-500">
                                <span>Shipping</span>
                                <span>Calculated next</span>
                            </div>
                            <div className="flex justify-between text-lg font-bold pt-3 border-t border-gray-100 text-[#1a1a2e]">
                                <span>Total</span>
                                <span>₱{cartTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    )
}
