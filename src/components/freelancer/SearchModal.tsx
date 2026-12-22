
import {
    FolderKanban,
    PencilLine,
    Send,
    AlarmClock,
    CircleCheck,
    Ban,
    Users,
    X,
    FileText,
    Search,
    type LucideIcon
} from "lucide-react"

import { useProjectStore } from "../../store/ProjectStore"
import { useInvoiceStore } from "../../store/InvoiceStore"
import { useClientStore } from "../../store/ClientStore"

import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"

interface ModalProps {
    onClose: () => void
}

type InvoiceStatus = "Draft" | "Sent" | "Overdue" | "Paid" | "Cancelled"

const STATUS_STYLES: Record<InvoiceStatus, { icon: LucideIcon; className: string }> = {
    Draft: {
        icon: PencilLine,
        className: "bg-neutral-100 text-neutral-700 dark:bg-white/10 dark:text-neutral-300",
    },
    Sent: {
        icon: Send,
        className: "bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300",
    },
    Overdue: {
        icon: AlarmClock,
        className: "bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300",
    },
    Paid: {
        icon: CircleCheck,
        className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
    },
    Cancelled: {
        icon: Ban,
        className: "bg-neutral-100 text-neutral-500 dark:bg-white/5 dark:text-neutral-400",
    },
}

const MAX_PER_SECTION = 5

const textOf = (parts: (string | number | null | undefined)[]) =>
    parts
        .filter((p) => p !== null && p !== undefined && p !== "")
        .join(" ")
        .toLowerCase()

const SearchModal = ({ onClose }: ModalProps) => {
    const navigate = useNavigate()

    const [query, setQuery] = useState("")

    // Zustand stores
    const projects = useProjectStore((s) => s.projects)
    const fetchProjects = useProjectStore((s) => s.fetchProjects)
    const isLoading = useProjectStore((s) => s.isLoading)

    const invoices = useInvoiceStore((s) => s.invoices)
    const fetchInvoices = useInvoiceStore((s) => s.fetchInvoices)

    const clients = useClientStore((s) => s.clients)
    const fetchClients = useClientStore((s) => s.fetchClients)

    // Fetch data when modal opens
    useEffect(() => {
        fetchProjects()
        fetchClients()
        fetchInvoices()
    }, [fetchProjects, fetchClients, fetchInvoices])

    // Search results
    const results = useMemo(() => {
        const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean)

        if (terms.length === 0) {
            return {
                projects: [],
                clients: [],
                invoices: [],
                total: 0
            }
        }

        const projectResults = projects
            .filter((p) => {
                const searchable = textOf([
                    p.name,
                    p.status,
                    p.client?.name,
                    p.client?.email
                ])

                return terms.every((term) => searchable.includes(term))
            })
            .slice(0, MAX_PER_SECTION)

        const clientResults = clients
            .filter((c) => {
                const searchable = textOf([
                    c.name,
                    c.email,
                    c.status
                ])

                return terms.every((term) => searchable.includes(term))
            })
            .slice(0, MAX_PER_SECTION)

        const invoiceResults = invoices
            .filter((i) => {
                const searchable = textOf([
                    i.invoice_number,
                    i.status,
                    i.total,
                    i.client?.name,
                    i.client?.email,
                    i.project?.name,
                    ...(i.items ?? []).map((item) => item.description)
                ])

                return terms.every((term) => searchable.includes(term))
            })
            .slice(0, MAX_PER_SECTION)

        return {
            projects: projectResults,
            clients: clientResults,
            invoices: invoiceResults,
            total:
                projectResults.length +
                clientResults.length +
                invoiceResults.length
        }
    }, [query, projects, clients, invoices])

    const openResult = (path: string) => {
        navigate(path)
        onClose()
    }

    const formatAmount = (amount: number) =>
        new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD"
        }).format(amount)

    return (
        <div
            onClick={onClose}
            className="fixed inset-0 z-[70] grid place-items-center bg-black/50 p-4"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-neutral-900 shadow-sm p-5 w-full max-w-md max-h-[90vh] overflow-y-auto"
            >
                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-lg">Search</h3>

                    <button
                        className="inline-flex items-center justify-center rounded-lg border border-neutral-200 dark:border-white/10 p-2 text-sm font-semibold hover:bg-neutral-50 dark:hover:bg-white/5 transition"
                        aria-label="Close"
                        onClick={onClose}
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {/* Search input */}
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />

                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        autoFocus
                        placeholder="Search clients, projects, invoices..."
                        className="w-full rounded-lg border border-neutral-200 dark:border-white/10 bg-white dark:bg-neutral-950 pl-9 pr-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-500/30"
                    />
                </div>

                {/* Results */}
                <div className="mt-4 max-h-80 overflow-y-auto space-y-5">

                    {!query.trim() ? (
                        <div className="py-10 text-center">
                            <Search className="h-7 w-7 mx-auto text-neutral-400 mb-2" />

                            <p className="text-sm font-medium text-neutral-600 dark:text-neutral-300">
                                Search your workspace
                            </p>

                            <p className="text-xs text-neutral-400 mt-1">
                                Find projects, clients and invoices
                            </p>
                        </div>
                    ) : isLoading ? (
                        <p className="text-sm text-center text-neutral-500 py-8">
                            Loading search data...
                        </p>
                    ) : results.total === 0 ? (
                        <div className="py-10 text-center">
                            <Search className="h-7 w-7 mx-auto text-neutral-400 mb-2" />

                            <p className="text-sm font-medium text-neutral-600 dark:text-neutral-300">
                                No results found
                            </p>

                            <p className="text-xs text-neutral-400 mt-1">
                                Try searching with another keyword.
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Projects */}
                            {results.projects.length > 0 && (
                                <section>
                                    <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400 mb-2">
                                        Projects
                                    </p>

                                    {results.projects.map((p) => (
                                        <button
                                            key={p.id}
                                            onClick={() => openResult(`/projects/${p.id}`)}
                                            className="w-full text-left flex items-center gap-3 p-2.5 rounded-lg hover:bg-neutral-50 dark:hover:bg-white/5 transition"
                                        >
                                            <span className="h-8 w-8 shrink-0 rounded-lg grid place-items-center bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
                                                <FolderKanban className="w-4 h-4" />
                                            </span>

                                            <span className="min-w-0 flex-1">
                                                <span className="block text-sm font-semibold truncate">
                                                    {p.name}
                                                </span>

                                                <span className="block text-xs text-neutral-500 dark:text-neutral-400 truncate">
                                                    Project · {p.client?.name ?? "No client"}
                                                </span>
                                            </span>

                                            <span className="text-[10px] text-neutral-500 shrink-0">
                                                {p.status}
                                            </span>
                                        </button>
                                    ))}
                                </section>
                            )}

                            {/* Clients */}
                            {results.clients.length > 0 && (
                                <section>
                                    <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400 mb-2">
                                        Clients
                                    </p>

                                    {results.clients.map((c) => (
                                        <button
                                            key={c.id}
                                            onClick={() => openResult("/clients")}
                                            className="w-full text-left flex items-center gap-3 p-2.5 rounded-lg hover:bg-neutral-50 dark:hover:bg-white/5 transition"
                                        >
                                            <span className="h-8 w-8 shrink-0 rounded-lg grid place-items-center bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
                                                <Users className="w-4 h-4" />
                                            </span>

                                            <span className="min-w-0 flex-1">
                                                <span className="block text-sm font-semibold truncate">
                                                    {c.name}
                                                </span>

                                                <span className="block text-xs text-neutral-500 dark:text-neutral-400 truncate">
                                                    {c.email}
                                                </span>
                                            </span>

                                            {c.status && (
                                                <span className="text-[10px] text-neutral-500 shrink-0">
                                                    {c.status}
                                                </span>
                                            )}
                                        </button>
                                    ))}
                                </section>
                            )}

                            {/* Invoices */}
                            {results.invoices.length > 0 && (
                                <section>
                                    <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400 mb-2">
                                        Invoices
                                    </p>

                                    {results.invoices.map((i) => {
                                        const status =
                                            STATUS_STYLES[i.status as InvoiceStatus] ??
                                            STATUS_STYLES.Draft

                                        const Icon = status.icon

                                        return (
                                            <button
                                                key={i.id}
                                                onClick={() => openResult("/invoices")}
                                                className="w-full text-left flex items-center gap-3 p-2.5 rounded-lg hover:bg-neutral-50 dark:hover:bg-white/5 transition"
                                            >
                                                <span className={`h-8 w-8 shrink-0 rounded-lg grid place-items-center ${status.className}`}>
                                                    <Icon className="w-4 h-4" />
                                                </span>

                                                <span className="min-w-0 flex-1">
                                                    <span className="block text-sm font-semibold truncate">
                                                        {i.invoice_number} · {formatAmount(Number(i.total))}
                                                    </span>

                                                    <span className="block text-xs text-neutral-500 dark:text-neutral-400 truncate">
                                                        {i.status} · {i.client?.name ?? "Unknown client"}
                                                    </span>
                                                </span>

                                                <FileText className="w-4 h-4 text-neutral-400 shrink-0" />
                                            </button>
                                        )
                                    })}
                                </section>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}

export default SearchModal
