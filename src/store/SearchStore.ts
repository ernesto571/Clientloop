// store/SearchStore.ts
import { create } from "zustand"
import { useMemo } from "react"
import { useAuthStore } from "./AuthStore"
import { useInvoiceStore } from "./InvoiceStore"
import { useProjectStore } from "./ProjectStore"
import { useClientStore } from "./ClientStore"

export type SearchResultType = "invoice" | "project" | "client"

export interface SearchResult {
    id: string
    type: SearchResultType
    title: string           // INV-0001 / project name / client name
    subtitle: string        // e.g. "Acme Solar · Website Redesign"
    badge?: string          // status as the user sees it ("Due" for Sent on the client side)
    amount?: number         // invoices only
    path: string            // where a click navigates
    searchText: string      // lowercase text the query is matched against
}

interface SearchStore {
    query: string
    isOpen: boolean
    setQuery: (query: string) => void
    open: () => void
    close: () => void
}

export const useSearchStore = create<SearchStore>((set) => ({
    query: "",
    isOpen: false,
    setQuery: (query) => set({ query }),
    open: () => set({ isOpen: true }),
    close: () => set({ isOpen: false, query: "" }),
}))

const MAX_PER_SECTION = 5

const textOf = (parts: (string | number | null | undefined)[]) =>
    parts.filter((p) => p !== null && p !== undefined && p !== "").join(" ").toLowerCase()

export function useSearchResults() {
    const query = useSearchStore((s) => s.query)
    const isFreelancer = useAuthStore((s) => s.session?.user.user_metadata?.role === "freelancer")

    const invoices = useInvoiceStore((s) => s.invoices)
    const clientInvoices = useInvoiceStore((s) => s.clientInvoices)
    const projects = useProjectStore((s) => s.projects)
    const clientProjects = useClientStore((s) => s.clientProjects)
    const clients = useClientStore((s) => s.clients)

    return useMemo(() => {
        const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
        const empty = { invoices: [] as SearchResult[], projects: [] as SearchResult[], clients: [] as SearchResult[], total: 0 }
        if (terms.length === 0) return empty

        let all: SearchResult[] = []

        if (isFreelancer) {
            all = [
                ...invoices.map((i): SearchResult => ({
                    id: i.id,
                    type: "invoice",
                    title: i.invoice_number,
                    subtitle: [i.client?.name, i.project?.name].filter(Boolean).join(" · "),
                    badge: i.status,
                    amount: i.total,
                    path: "/invoices",
                    searchText: textOf([
                        i.invoice_number, i.status, i.total,
                        i.client?.name, i.client?.email, i.project?.name,
                        ...(i.items ?? []).map((x) => x.description),
                    ]),
                })),
                ...projects.map((p): SearchResult => ({
                    id: p.id,
                    type: "project",
                    title: p.name,
                    subtitle: p.client?.name ?? "No client",
                    badge: p.status,
                    path: `/projects/${p.id}`,
                    searchText: textOf([p.name, p.status, p.client?.name, p.client?.email]),
                })),
                ...clients.map((c): SearchResult => ({
                    id: c.id,
                    type: "client",
                    title: c.name,
                    subtitle: c.email,
                    badge: c.status,
                    path: "/clients",
                    searchText: textOf([c.name, c.email, c.status]),
                })),
            ]
        } else {
            const ownerName = (f?: { business_name?: string | null; full_name?: string | null }) =>
                f?.business_name?.trim() || f?.full_name?.trim() || ""

            all = [
                ...clientInvoices.map((i): SearchResult => {
                    const label = i.status === "Sent" ? "Due" : i.status
                    return {
                        id: i.id,
                        type: "invoice",
                        title: i.invoice_number,
                        subtitle: [ownerName(i.freelancer), i.project?.name].filter(Boolean).join(" · "),
                        badge: label,
                        amount: i.total,
                        path: "/client/invoices",   // adjust to your client invoices route
                        searchText: textOf([
                            i.invoice_number, label, i.status, i.total,
                            i.freelancer?.business_name, i.freelancer?.full_name, i.freelancer?.email,
                            i.project?.name,
                            ...(i.items ?? []).map((x) => x.description),
                        ]),
                    }
                }),
                ...clientProjects.map((p): SearchResult => ({
                    id: p.id,
                    type: "project",
                    title: p.name,
                    subtitle: ownerName(p.freelancer),
                    badge: p.status,
                    path: `/client/projects/${p.id}`,
                    searchText: textOf([
                        p.name, p.status,
                        p.freelancer?.business_name, p.freelancer?.full_name, p.freelancer?.email,
                    ]),
                })),
            ]
        }

        // every word typed must appear somewhere in the row's text
        const matched = all
            .filter((r) => terms.every((t) => r.searchText.includes(t)))
            // rows whose title matches come first
            .sort((a, b) => {
                const aTitle = terms.every((t) => a.title.toLowerCase().includes(t)) ? 0 : 1
                const bTitle = terms.every((t) => b.title.toLowerCase().includes(t)) ? 0 : 1
                return aTitle - bTitle
            })

        const pick = (type: SearchResultType) =>
            matched.filter((r) => r.type === type).slice(0, MAX_PER_SECTION)

        const result = { invoices: pick("invoice"), projects: pick("project"), clients: pick("client") }
        return { ...result, total: result.invoices.length + result.projects.length + result.clients.length }
    }, [query, isFreelancer, invoices, clientInvoices, projects, clientProjects, clients])
}