
import { useState } from 'react'
import {
  Building2,
  ShieldCheck,
  Search,
  FileCheck2,
  Upload,
  Trash2,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Info,
  ChevronDown,
  Download,
} from 'lucide-react'

import { validateCIN } from './utils/validateCIN.js'
import { validateLLPIN } from './utils/validateLLPIN.js'

const SAMPLE_INPUT = `L17110MH1973PLC019786
U72900KA2020PTC134567
AAA-1234
ABC1234
INVALID123`

function checkIdentifier(value) {
  const normalized = value.trim().toUpperCase()

  if (/^[A-Z]{3}-?\d{4}$/.test(normalized)) {
    const result = validateLLPIN(value)

    return {
      ...result,
      valid: result.isValid,
      kind: 'LLPIN',
      details: result.details,
      warnings: [],
    }
  }

  if (normalized.length === 21 || /^[LU]/.test(normalized)) {
    const result = validateCIN(value)

    return {
      ...result,
      kind: 'CIN',
      details: {
        listingStatus: result.status,
        state: result.state,
        incorporationYear: result.incorporationYear,
        companyType: result.companyType,
        industryCode: result.industryCode,
        rocCode: result.rocCode,
      },
    }
  }

  return {
    normalized,
    valid: false,
    kind: 'Unknown',
    errors: [
      'Unable to identify this entry. Enter a 21-character CIN or an LLPIN with 3 letters followed by 4 digits.',
    ],
    warnings: [],
    details: null,
  }
}

function App() {
  const [input, setInput] = useState('')
  const [notice, setNotice] = useState('')
  const [results, setResults] = useState(null)

  const entries = input.split(/\r?\n/).filter(line => line.trim())
  const count = entries.length

  const loadSample = () => {
    setInput(SAMPLE_INPUT)
    setNotice('')
    setResults(null)
  }

  const clearInput = () => {
    setInput('')
    setNotice('')
    setResults(null)
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!count) return

    const checkedResults = entries.map(value => ({
      input: value.trim(),
      ...checkIdentifier(value),
    }))

    setResults(checkedResults)
    setNotice('')
  }


  const validCount = results?.filter(item => item.valid && !item.warnings?.length).length ?? 0
  const reviewCount = results?.filter(item => item.valid && item.warnings?.length).length ?? 0
  const invalidCount = results?.filter(item => !item.valid).length ?? 0
    const handleExportCSV = () => {
    if (!results?.length) return

    const headers = [
      'Input',
      'Type',
      'Valid',
      'Normalized',
      'Listing Status',
      'State',
      'Incorporation Year',
      'Company Type',
      'Industry Code',
      'ROC Code',
      'Errors',
      'Warnings',
    ]

    const escapeCSV = (value) => {
      const text = String(value ?? '')
      return `"${text.replace(/"/g, '""')}"`
    }

    const rows = results.map(item => [
      item.input,
      item.kind,
      item.valid ? 'Yes' : 'No',
      item.normalized,
      item.details?.listingStatus,
      item.details?.state,
      item.details?.incorporationYear,
      item.details?.companyType,
      item.details?.industryCode,
      item.details?.rocCode,
      item.errors?.join('; '),
      item.warnings?.join('; '),
    ])

    const csvContent = [
      headers,
      ...rows,
    ].map(row => row.map(escapeCSV).join(',')).join('\r\n')

    const blob = new Blob(['\uFEFF' + csvContent], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'filesure-validation-results.csv'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    URL.revokeObjectURL(url)
  }
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <a href="#" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-950 text-white">
              <Building2 size={22} />
            </div>
            <div>
              <div className="text-lg font-bold tracking-tight text-slate-900">
                FileSure
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                Corporate intelligence
              </div>
            </div>
          </a>

          <div className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#checker" className="transition hover:text-blue-700">CIN Checker</a>
            <a href="#how-it-works" className="transition hover:text-blue-700">How it works</a>
            <a href="#about" className="transition hover:text-blue-700">About</a>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5">
            <ShieldCheck size={15} className="text-emerald-700" />
            <span className="text-xs font-semibold text-emerald-800">Free tool</span>
          </div>
        </nav>
      </header>

      <main>
        <section className="relative overflow-hidden bg-white">
          <div className="pointer-events-none absolute -right-32 -top-40 h-96 w-96 rounded-full bg-blue-50 blur-3xl" />

          <div className="relative mx-auto max-w-7xl px-5 pb-12 pt-14 sm:px-8 sm:pb-16 sm:pt-20">
            <div className="mx-auto max-w-3xl text-center">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-800">
                <FileCheck2 size={15} />
                INDIAN CORPORATE IDENTIFICATION
              </div>

              <h1 className="text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
                CIN & LLPIN
                <span className="block text-blue-700">Checker</span>
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
                Validate and decode Indian company and LLP identification
                numbers. Understand corporate identifiers in seconds.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-slate-500">
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-emerald-600" />
                  Bulk validation
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-emerald-600" />
                  Detailed breakdown
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-emerald-600" />
                  Free to use
                </span>
              </div>
            </div>
          </div>
        </section>

        <section id="checker" className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
          <div className="mx-auto max-w-4xl">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Check your identifiers</h2>
                <p className="mt-1 text-sm text-slate-500">Enter one CIN or LLPIN per line.</p>
              </div>

              <button
                type="button"
                onClick={loadSample}
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
              >
                <Upload size={16} />
                Load sample data
              </button>
            </div>

            <form onSubmit={handleSubmit} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 p-5 sm:p-7">
                <div className="mb-3 flex items-center justify-between">
                  <label htmlFor="identifiers" className="text-sm font-semibold text-slate-800">
                    Identification numbers
                  </label>
                  <span className="text-xs text-slate-400">Bulk input</span>
                </div>

                <textarea
                  id="identifiers"
                  value={input}
                  onChange={(event) => {
                    setInput(event.target.value)
                    setNotice('')
                    setResults(null)
                  }}
                  placeholder={`Paste your CINs and LLPINs here...\n\nExample:\nL17110MH1973PLC019786\nAAA-1234`}
                  rows={8}
                  className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-sm leading-7 text-slate-800 outline-none transition placeholder:font-sans placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-500">
                    {count} {count === 1 ? 'entry' : 'entries'} detected
                  </span>

                  <button
                    type="button"
                    onClick={clearInput}
                    disabled={!input}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Trash2 size={14} />
                    Clear all
                  </button>
                </div>
              </div>

              <div className="flex flex-col items-start justify-between gap-4 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:px-7">
                <div className="flex items-start gap-2 text-xs leading-5 text-slate-500">
                  <Info size={16} className="mt-0.5 shrink-0 text-blue-600" />
                  <span>
                    Each identifier will be checked separately.
                    <br />
                    Blank lines are ignored.
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={!count}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-800 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
                >
                  <Search size={17} />
                  Validate identifiers
                  <ArrowRight size={16} />
                </button>
              </div>
            </form>

            {notice && (
              <div role="status" className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800">
                {notice}
              </div>
            )}

            {!results && (
              <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
                  <FileCheck2 size={26} className="text-slate-400" />
                </div>
                <h3 className="mt-4 font-semibold text-slate-800">Your results will appear here</h3>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                  Enter your company CINs or LLPINs above and select Validate identifiers to see detailed results.
                </p>
              </div>
            )}

            {results && (
              <div className="mt-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
    <h3 className="text-xl font-bold text-slate-900">
      Validation results
    </h3>
    <p className="mt-1 text-sm text-slate-500">
      {results.length} identifiers checked.
    </p>
  </div>

  <button
    type="button"
    onClick={handleExportCSV}
    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-blue-800 shadow-sm transition hover:bg-blue-50"
  >
    <Download size={16} />
    Export CSV
  </button>
</div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3">
                    <div className="text-2xl font-bold text-emerald-700">{validCount}</div>
                    <div className="text-xs font-medium text-emerald-800">Valid format</div>
                  </div>
                  <div className="rounded-xl border border-amber-100 bg-amber-50 p-3">
                    <div className="text-2xl font-bold text-amber-700">{reviewCount}</div>
                    <div className="text-xs font-medium text-amber-800">Needs review</div>
                  </div>
                  <div className="rounded-xl border border-red-100 bg-red-50 p-3">
                    <div className="text-2xl font-bold text-red-700">{invalidCount}</div>
                    <div className="text-xs font-medium text-red-800">Invalid format</div>
                  </div>
                </div>

                {results.map((item, index) => {
                  const needsReview = item.valid && item.warnings?.length > 0
                  const isValid = item.valid && !needsReview

                  return (
                    <article key={`${item.input}-${index}`} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4 sm:px-5">
                        <div className="min-w-0">
                          <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                            {item.kind}
                          </div>
                          <div className="mt-1 break-all font-mono text-sm font-bold text-slate-900">
                            {item.normalized}
                          </div>
                        </div>

                        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                          isValid
                            ? 'bg-emerald-50 text-emerald-700'
                            : needsReview
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-red-50 text-red-700'
                        }`}>
                          {isValid ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                          {isValid ? 'Valid format' : needsReview ? 'Needs review' : 'Invalid format'}
                        </span>
                      </div>

                      <div className="p-4 sm:p-5">
                        {item.details && (
                          <div className="grid gap-4 sm:grid-cols-2">
                            {Object.entries(item.details).map(([key, value]) => (
                              <div key={key} className="min-w-0">
                                <div className="text-xs capitalize text-slate-400">
                                  {key.replace(/([A-Z])/g, ' $1').replace(/Code$/, ' code')}
                                </div>
                                <div className="mt-1 break-words text-sm font-semibold text-slate-800">
                                  {value || 'Not available'}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {item.errors?.length > 0 && (
                          <div className="mt-3 rounded-lg border border-red-100 bg-red-50 p-3">
                            <div className="mb-1 text-xs font-bold text-red-800">Validation errors</div>
                            {item.errors.map((error, i) => (
                              <p key={i} className="text-sm leading-6 text-red-700">{error}</p>
                            ))}
                          </div>
                        )}

                        {item.warnings?.length > 0 && (
                          <div className="mt-3 rounded-lg border border-amber-100 bg-amber-50 p-3">
                            <div className="mb-1 text-xs font-bold text-amber-800">Please review</div>
                            {item.warnings.map((warning, i) => (
                              <p key={i} className="text-sm leading-6 text-amber-700">{warning}</p>
                            ))}
                          </div>
                        )}
                      </div>
                    </article>
                  )
                })}

                <p className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-xs leading-5 text-blue-800">
                  <strong>Important:</strong> FileSure checks identifier format and decodes available fields. It does not verify registration, existence, active status, or official records with the Ministry of Corporate Affairs (MCA).
                </p>
              </div>
            )}
          </div>
        </section>

        <section id="how-it-works" className="border-y border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-slate-900">Corporate identifiers, made simpler</h2>
              <p className="mt-2 text-sm text-slate-500">Understand the two types of Indian business identifiers.</p>
            </div>

            <div className="mt-9 grid gap-5 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <Building2 size={22} />
                </div>
                <h3 className="mt-4 font-bold text-slate-900">Corporate Identity Number</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  A CIN is a 21-character identifier assigned to companies registered in India. Its structure contains information such as listing category, industry, state, year and company type.
                </p>
              </article>

              <article className="rounded-2xl border border-slate-200 p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                  <FileCheck2 size={22} />
                </div>
                <h3 className="mt-4 font-bold text-slate-900">Limited Liability Partnership Number</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  An LLPIN identifies a Limited Liability Partnership. Its identifier follows a different structure and does not encode the same company details as a CIN.
                </p>
              </article>
            </div>
          </div>
        </section>

        <footer id="about" className="bg-slate-950 text-white">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div className="flex items-center gap-2">
              <Building2 size={20} />
              <span className="font-bold">FileSure</span>
            </div>
            <p className="text-xs leading-5 text-slate-400">
              Format validation does not confirm official MCA registration or current company status.
            </p>
            <span className="text-xs text-slate-500">CIN & LLPIN Checker</span>
          </div>
        </footer>
      </main>
    </div>
  )
}

export default App
