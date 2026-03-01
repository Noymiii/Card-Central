'use client'

import { useState, Suspense } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { login, signup } from './actions'
import { AlertCircle, User, Mail, Lock, ArrowRight, ShieldCheck } from 'lucide-react'
import { useFormStatus } from 'react-dom'

function SubmitButton({ isLogin }: { isLogin: boolean }) {
    const { pending } = useFormStatus()

    return (
        <button
            formAction={isLogin ? login : signup}
            disabled={pending}
            className="group relative mt-8 flex w-full items-center justify-center rounded-md bg-black px-4 py-4 text-sm font-bold uppercase tracking-widest text-white transition-all hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 disabled:opacity-70 disabled:cursor-not-allowed"
        >
            {pending ? (
                <span className="flex items-center gap-2">
                    <svg className="h-5 w-5 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing...
                </span>
            ) : (
                <span className="flex items-center gap-2">
                    {isLogin ? 'Sign In' : 'Create Account'}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
            )}
        </button>
    )
}

function LoginContent() {
    const searchParams = useSearchParams()
    const message = searchParams.get('message')

    const [isLogin, setIsLogin] = useState(true)

    return (
        <div className="flex min-h-screen w-full flex-col bg-[#f5f5f5]">
            {/* Simple Top Nav */}
            <div className="border-b border-gray-200 bg-white">
                <div className="mx-auto flex h-16 max-w-7xl items-center px-4 sm:px-6 lg:px-8">
                    <Link href="/" className="font-black tracking-tighter text-2xl uppercase">
                        Card Central
                    </Link>
                </div>
            </div>

            <div className="flex flex-1 items-center justify-center p-4">
                <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-xl shadow-black/5 ring-1 ring-gray-100">
                    <div className="flex">
                        <button
                            onClick={() => setIsLogin(true)}
                            className={`flex-1 flex justify-center pb-4 pt-6 text-sm font-bold uppercase tracking-widest transition-colors ${isLogin ? 'box-border border-b-2 border-black text-black' : 'border-b border-gray-200 text-gray-400 hover:text-gray-600'
                                }`}
                        >
                            Log In
                        </button>
                        <button
                            onClick={() => setIsLogin(false)}
                            className={`flex-1 flex justify-center pb-4 pt-6 text-sm font-bold uppercase tracking-widest transition-colors ${!isLogin ? 'box-border border-b-2 border-black text-black' : 'border-b border-gray-200 text-gray-400 hover:text-gray-600'
                                }`}
                        >
                            Sign Up
                        </button>
                    </div>

                    <div className="p-8">
                        <div className="mb-8 text-center">
                            <h2 className="text-2xl font-black uppercase tracking-widest text-black">
                                {isLogin ? 'Welcome Back' : 'Create Account'}
                            </h2>
                            <p className="mt-2 text-sm text-gray-500">
                                {isLogin ? 'Sign in to track your orders and checkout faster.' : 'Join the hub for premium card collectors.'}
                            </p>
                        </div>

                        {message && (
                            <div className="mb-6 rounded-md bg-red-50 p-4 border border-red-200 flex gap-3 text-red-700">
                                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                                <div className="text-sm">
                                    {message}
                                    {message.includes('sign up') && isLogin && (
                                        <button
                                            onClick={(e) => { e.preventDefault(); setIsLogin(false); }}
                                            className="ml-1 font-bold underline hover:text-red-900"
                                        >
                                            Switch to Sign Up
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        <form className="space-y-5">
                            {/* Sign Up Fields */}
                            <AnimatePresence mode="wait">
                                {!isLogin && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        <label className="mb-1.5 block text-xs font-bold uppercase tracking-widest text-gray-500">Full Name</label>
                                        <div className="relative">
                                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                                                <User className="h-5 w-5" />
                                            </div>
                                            <input
                                                type="text"
                                                name="name"
                                                required={!isLogin}
                                                className="block w-full rounded-md border-0 py-3 pl-10 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-black sm:text-sm sm:leading-6"
                                                placeholder="John Doe"
                                            />
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Common Fields */}
                            <div>
                                <label className="mb-1.5 block text-xs font-bold uppercase tracking-widest text-gray-500">Email Address</label>
                                <div className="relative">
                                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                                        <Mail className="h-5 w-5" />
                                    </div>
                                    <input
                                        type="email"
                                        name="email"
                                        required
                                        className="block w-full rounded-md border-0 py-3 pl-10 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-black sm:text-sm sm:leading-6 transition-all"
                                        placeholder="you@example.com"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-bold uppercase tracking-widest text-gray-500">Password</label>
                                <div className="relative">
                                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                                        <Lock className="h-5 w-5" />
                                    </div>
                                    <input
                                        type="password"
                                        name="password"
                                        required
                                        className="block w-full rounded-md border-0 py-3 pl-10 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-black sm:text-sm sm:leading-6 transition-all"
                                        placeholder="••••••••"
                                    />
                                </div>
                            </div>

                            <SubmitButton isLogin={isLogin} />
                        </form>

                        {isLogin && (
                            <div className="mt-6 pt-5 border-t border-gray-100 flex items-center justify-center gap-2 text-xs text-gray-400">
                                <ShieldCheck className="w-4 h-4 text-[#1a7a4c]" />
                                <span>Admin accounts are automatically redirected to the dashboard after login.</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default function LoginPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#f5f5f5] flex items-center justify-center">Loading...</div>}>
            <LoginContent />
        </Suspense>
    )
}
