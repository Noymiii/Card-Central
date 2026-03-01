'use client'

import { useState, useRef } from 'react'
import { Upload, Download, X, FileSpreadsheet, CheckCircle, AlertTriangle, Loader2 } from 'lucide-react'
import { importProductsCsv, type ImportResult } from './csv-actions'

export default function CsvBulkActions() {
    const [showImportModal, setShowImportModal] = useState(false)
    const [importing, setImporting] = useState(false)
    const [result, setResult] = useState<ImportResult | null>(null)
    const [fileName, setFileName] = useState<string | null>(null)
    const [csvText, setCsvText] = useState<string | null>(null)
    const [dragOver, setDragOver] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleExport = () => {
        window.open('/api/admin/products/export', '_blank')
    }

    const handleFileSelect = (file: File) => {
        if (!file.name.endsWith('.csv')) {
            alert('Please select a .csv file')
            return
        }
        setFileName(file.name)
        const reader = new FileReader()
        reader.onload = (e) => {
            setCsvText(e.target?.result as string)
        }
        reader.readAsText(file)
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) handleFileSelect(file)
    }

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault()
        setDragOver(false)
        const file = e.dataTransfer.files?.[0]
        if (file) handleFileSelect(file)
    }

    const handleImport = async () => {
        if (!csvText) return
        setImporting(true)
        setResult(null)
        try {
            const res = await importProductsCsv(csvText)
            setResult(res)
        } catch (error) {
            setResult({
                success: 0,
                failed: 0,
                errors: [(error as Error).message || 'An unexpected error occurred'],
                total: 0,
            })
        } finally {
            setImporting(false)
        }
    }

    const resetModal = () => {
        setShowImportModal(false)
        setResult(null)
        setFileName(null)
        setCsvText(null)
        setDragOver(false)
        if (fileInputRef.current) fileInputRef.current.value = ''
    }

    return (
        <>
            {/* Buttons */}
            <div className="flex items-center gap-2">
                <button
                    onClick={handleExport}
                    className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-gray-400 hover:text-emerald-400 bg-[#111] border border-[#1c1c1c] hover:border-emerald-900/50 px-3.5 py-2.5 rounded-lg transition-all"
                >
                    <Download className="w-3.5 h-3.5" />
                    Export CSV
                </button>
                <button
                    onClick={() => setShowImportModal(true)}
                    className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-gray-400 hover:text-blue-400 bg-[#111] border border-[#1c1c1c] hover:border-blue-900/50 px-3.5 py-2.5 rounded-lg transition-all"
                >
                    <Upload className="w-3.5 h-3.5" />
                    Import CSV
                </button>
            </div>

            {/* Import Modal */}
            {showImportModal && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-[#111] border border-[#1c1c1c] rounded-2xl max-w-lg w-full shadow-2xl">
                        {/* Header */}
                        <div className="flex items-center justify-between p-5 border-b border-[#1c1c1c]">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-blue-900/20 border border-blue-900/30 flex items-center justify-center">
                                    <FileSpreadsheet className="w-4 h-4 text-blue-400" />
                                </div>
                                <div>
                                    <h2 className="text-white font-bold text-sm">Import Products</h2>
                                    <p className="text-gray-600 text-[10px]">Upload a CSV file to bulk-add products</p>
                                </div>
                            </div>
                            <button onClick={resetModal} className="text-gray-600 hover:text-white transition-colors p-1">
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Body */}
                        <div className="p-5">
                            {!result ? (
                                <>
                                    {/* Drop Zone */}
                                    <div
                                        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
                                        onDragLeave={() => setDragOver(false)}
                                        onDrop={handleDrop}
                                        onClick={() => fileInputRef.current?.click()}
                                        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${dragOver
                                                ? 'border-blue-500 bg-blue-900/10'
                                                : fileName
                                                    ? 'border-emerald-900/40 bg-emerald-900/5'
                                                    : 'border-[#2a2a2a] hover:border-[#3a3a3a] hover:bg-white/[0.01]'
                                            }`}
                                    >
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept=".csv"
                                            onChange={handleInputChange}
                                            className="hidden"
                                        />
                                        {fileName ? (
                                            <div className="flex flex-col items-center gap-2">
                                                <FileSpreadsheet className="w-8 h-8 text-emerald-400" />
                                                <p className="text-white font-semibold text-sm">{fileName}</p>
                                                <p className="text-gray-600 text-xs">Click to change file</p>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center gap-2">
                                                <Upload className="w-8 h-8 text-gray-600" />
                                                <p className="text-gray-400 text-sm font-medium">
                                                    Drop your CSV here or <span className="text-blue-400">browse</span>
                                                </p>
                                                <p className="text-gray-600 text-xs">Supports .csv files</p>
                                            </div>
                                        )}
                                    </div>

                                    {/* CSV Format Hint */}
                                    <div className="mt-4 bg-[#0a0a0a] border border-[#1c1c1c] rounded-lg p-3">
                                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-2">Required Columns</p>
                                        <code className="text-[11px] text-emerald-400 font-mono">name, price, stock</code>
                                        <p className="text-[10px] text-gray-600 mt-2">
                                            Optional: description, category, rarity, condition, language, image_url
                                        </p>
                                    </div>

                                    {/* Import Button */}
                                    <button
                                        onClick={handleImport}
                                        disabled={!csvText || importing}
                                        className="mt-4 w-full bg-blue-600 text-white hover:bg-blue-500 disabled:bg-[#1c1c1c] disabled:text-gray-600 disabled:cursor-not-allowed font-bold text-xs py-3 rounded-xl transition-all flex items-center justify-center gap-2"
                                    >
                                        {importing ? (
                                            <>
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                Importing...
                                            </>
                                        ) : (
                                            <>
                                                <Upload className="w-4 h-4" />
                                                Import Products
                                            </>
                                        )}
                                    </button>
                                </>
                            ) : (
                                /* Results */
                                <div className="space-y-4">
                                    {/* Summary */}
                                    <div className={`flex items-center gap-3 p-4 rounded-xl border ${result.failed === 0 && result.success > 0
                                            ? 'bg-emerald-900/10 border-emerald-900/30'
                                            : result.success === 0
                                                ? 'bg-red-900/10 border-red-900/30'
                                                : 'bg-amber-900/10 border-amber-900/30'
                                        }`}>
                                        {result.failed === 0 && result.success > 0 ? (
                                            <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                                        ) : (
                                            <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0" />
                                        )}
                                        <div>
                                            <p className="text-white font-semibold text-sm">
                                                {result.success > 0 ? `${result.success} product${result.success !== 1 ? 's' : ''} imported` : 'Import failed'}
                                            </p>
                                            {result.failed > 0 && (
                                                <p className="text-red-400 text-xs mt-0.5">{result.failed} row{result.failed !== 1 ? 's' : ''} failed</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Error List */}
                                    {result.errors.length > 0 && (
                                        <div className="bg-[#0a0a0a] border border-[#1c1c1c] rounded-lg p-3 max-h-48 overflow-y-auto">
                                            <p className="text-[10px] text-red-400 font-bold uppercase tracking-wider mb-2">Errors</p>
                                            <ul className="space-y-1">
                                                {result.errors.map((err, i) => (
                                                    <li key={i} className="text-xs text-gray-400">• {err}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {/* Close Button */}
                                    <button
                                        onClick={resetModal}
                                        className="w-full bg-[#1c1c1c] text-white hover:bg-[#2a2a2a] font-bold text-xs py-3 rounded-xl transition-all"
                                    >
                                        Done
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
