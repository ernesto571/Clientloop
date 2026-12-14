import { Receipt, Plus } from "lucide-react"

/* ---------- Loading ---------- */

const SkeletonRow = () => (
    <div className="flex items-center gap-3 border-b border-neutral-200 px-5 py-4 last:border-0 dark:border-white/10">
        <div className="h-9 w-9 shrink-0 animate-pulse rounded-lg bg-neutral-200 dark:bg-white/10" />
        <div className="min-w-0 flex-1 space-y-2">
            <div className="h-3.5 w-1/3 animate-pulse rounded bg-neutral-200 dark:bg-white/10" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-neutral-200 dark:bg-white/10" />
        </div>
        <div className="space-y-2">
            <div className="ml-auto h-3.5 w-16 animate-pulse rounded bg-neutral-200 dark:bg-white/10" />
            <div className="ml-auto h-5 w-14 animate-pulse rounded-md bg-neutral-200 dark:bg-white/10" />
        </div>
    </div>
)

export const InvoicesLoading = () => {
    return (
        <div aria-busy="true" aria-label="Loading invoices">
            {/* summary cards */}
            <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[...Array(4)].map((_, i) => (
                    <div
                        key={i}
                        className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-neutral-900"
                    >
                        <div className="h-3 w-16 animate-pulse rounded bg-neutral-200 dark:bg-white/10" />
                        <div className="mt-3 h-7 w-24 animate-pulse rounded bg-neutral-200 dark:bg-white/10" />
                    </div>
                ))}
            </div>

            {/* tabs */}
            <div className="mb-3 flex gap-1.5 overflow-hidden">
                {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-8 w-20 shrink-0 animate-pulse rounded-lg bg-neutral-200 dark:bg-white/10" />
                ))}
            </div>

            {/* list */}
            <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-white/10 dark:bg-neutral-900">
                {[...Array(5)].map((_, i) => (
                    <SkeletonRow key={i} />
                ))}
            </div>
        </div>
    )
}

/* ---------- Empty ---------- */

type InvoicesEmptyProps = {
    category?: string // tab id: "All" | "Sent" | "Overdue" | "Paid" | "Cancelled"
    onCreate?: () => void // freelancer only; leave out on the client side
}

const FILTERED_MESSAGES: Record<string, string> = {
    Sent: "Nothing is due right now.",
    Overdue: "No overdue invoices. Nice.",
    Paid: "No paid invoices yet.",
    Cancelled: "No cancelled invoices.",
}

export const InvoicesEmpty = ({ category, onCreate }: InvoicesEmptyProps) => {
    const filtered = !!category && category !== "All"

    return (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-neutral-50/70 px-5 py-14 text-center dark:border-white/15 dark:bg-white/[0.02]">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-[#00ed64]/10 dark:text-[#00ed64]">
                <Receipt className="size-6" />
            </span>

            <p className="mt-3 font-bold">
                {filtered ? "Nothing here" : "No invoices yet"}
            </p>

            <p className="mx-auto mt-1 max-w-xs text-sm text-neutral-500 dark:text-neutral-400">
                {filtered
                    ? FILTERED_MESSAGES[category!]
                    : onCreate
                        ? "Create your first invoice and send it to a client."
                        : "Invoices you receive will show up here."}
            </p>

            {!filtered && onCreate && (
                <button
                    type="button"
                    onClick={onCreate}
                    className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-500 dark:bg-[#00ed64] dark:text-[#001e2b]"
                >
                    <Plus className="size-4" />
                    New Invoice
                </button>
            )}
        </div>
    )
}