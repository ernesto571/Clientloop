import { useEffect, useState } from "react"
import { useInvoiceStore } from "../../store/InvoiceStore"
import { AlarmClock, Ban, CircleCheck, Send, type LucideIcon, Receipt, Wallet } from "lucide-react";
import ClientTopbar from "../../components/client/ClientTopbar";
import ClientSidebar from "../../components/client/CliientSidebar";
import { formatDate } from "../../lib/utils";
import ClientInvoiceTab from "../../components/client/ClientInvoiceTab";
import { InvoicesEmpty, InvoicesLoading } from "../../components/InvoiceStates";

type InvoiceStatus = "Sent" | "Overdue" | "Paid" | "Cancelled"

const STATUS_STYLES: Record<InvoiceStatus, { label: string; icon: LucideIcon; className: string }> = {
    Sent: {
        label: "Due", // stored as "Sent", shown as "Due"
        icon: Send,
        className: "bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300",
    },
    Overdue: {
        label: "Overdue",
        icon: AlarmClock,
        className: "bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300",
    },
    Paid: {
        label: "Paid",
        icon: CircleCheck,
        className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
    },
    Cancelled: {
        label: "Cancelled",
        icon: Ban,
        className: "bg-neutral-100 text-neutral-500 dark:bg-white/5 dark:text-neutral-400",
    },
}
const ClientInvoices = () => {

    const { clientInvoices, invoiceLoading, fetchClientInvoices } = useInvoiceStore()
    const [ activeCategory, setActiveCategory ] = useState("All");
    const [selectedId, setSelectedId] = useState<string | null>(null)

    const filteredInvoices = clientInvoices?.filter(
        (i) => activeCategory === "All" || i.status === activeCategory
    )

    const selectedInvoice = filteredInvoices.find((i) => i.id === selectedId) ?? filteredInvoices[0] ?? null
    const isOpen = filteredInvoices.some((i) => i.id === selectedId)

    const list = clientInvoices ?? []

    const outstanding_invoices = list.filter((i) => i.status === "Sent" || i.status === "Overdue")
    const overdue_invoices     = list.filter((i) => i.status === "Overdue")
    const paid_invoices        = list.filter((i) => i.status === "Paid")
    const sent_invoices       = list.filter((i) => i.status === "Sent")
    const cancelled_invoices       = list.filter((i) => i.status === "Cancelled")

    const sum = (items: typeof list) => items.reduce((n, i) => n + i.total, 0)
    const outstanding = sum(outstanding_invoices)
    const overdue     = sum(overdue_invoices)
    const paid        = sum(paid_invoices)
    
    const total_billed = outstanding + paid
    
    const money = (n: number) =>
        `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

    const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`
    const stats = [
        {
            label: "Amount Due",
            value: money(outstanding),
            sub: `${outstanding_invoices.length} awaiting payment`,
            icon: Receipt,
            iconClass: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
        },
        {
            label: "Overdue",
            value: money(overdue),
            sub: plural(overdue_invoices.length, "invoice"),
            icon: AlarmClock,
            iconClass: overdue_invoices.length
                ? "bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300"
                : "bg-neutral-100 text-neutral-700 dark:bg-white/10 dark:text-neutral-300",
            valueClass: overdue_invoices.length ? "text-red-600 dark:text-red-400" : "",
        },
        {
            label: "Paid",
            value: money(paid),
            sub: plural(paid_invoices.length, "invoice"),
            icon: CircleCheck,
            iconClass: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
        },
        {
            label: "Total Billed",
            value: money(total_billed),
            sub:"excludes cancelled",
            icon: Wallet,
            iconClass: "bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300",
        }
    ]

    const categories = [
        {id:"All", label:"All", length: clientInvoices.length },
        {id:"Sent", label:"Due", length: sent_invoices.length },
        {id:"Overdue", label:"Overdue", length: overdue_invoices.length },
        {id:"Paid", label:"Paid", length: paid_invoices.length },
        {id:"Cancelled", label:"Cancelled", length: cancelled_invoices.length },
        
    ]

    useEffect(() => {
        fetchClientInvoices()
    }, [])

    return (
        <main>
            <div className="md:grid md:grid-cols-[232px_1fr] min-h-screen bg-neutral-50 dark:bg-neutral-950" >
                <ClientSidebar />

                <div className="min-w-0" >
                    <ClientTopbar label={"Invoices"} />

                    <main className="mx-auto max-w-5xl px-4 py-6 pb-28 md:pb-10" >
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                            <h2 className="text-2xl font-extrabold tracking-tight">Invoices</h2>
                           
                        </div>

                        { invoiceLoading && clientInvoices.length === 0 && <InvoicesLoading /> }

                        { !invoiceLoading && clientInvoices.length === 0 && <InvoicesEmpty /> }

                        { clientInvoices.length > 0 && (
                            <div>
                                <div className="grid grid-cols-2 lg:grid-cols-4 gap-px rounded-xl overflow-hidden border border-neutral-200 dark:border-white/10 bg-neutral-200 dark:bg-white/10 shadow-sm mb-4" >
                            {stats.map(({ label, value, sub, icon: Icon, iconClass, valueClass = "" }) => (
                                <div key={label} className="bg-white dark:bg-neutral-900 p-4 sm:p-5 flex items-start gap-3 min-w-0">
                                <span className={`hidden sm:grid h-9 w-9 shrink-0 rounded-lg place-items-center ${iconClass}`}>
                                    <Icon className="w-4 h-4" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-sm text-neutral-500 dark:text-neutral-400">{label}</p>
                                    <p className={`text-lg sm:text-2xl font-extrabold leading-tight tabular-nums truncate ${valueClass}`}>
                                    {value}
                                    </p>
                                    <p className="text-xs text-neutral-500 dark:text-neutral-400">{sub}</p>
                                </div>
                                </div>
                            ))}
                                </div>

                                <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0 mb-3" >
                                    { categories.map((c) => (
                                        <button key={c.label} onClick={() => { setActiveCategory(c.id); setSelectedId(null) }} className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold  ${ activeCategory === c.label ? "bg-emerald-600 text-white dark:bg-[#00ed64] dark:text-[#001e2b]" : "border border-neutral-200 dark:border-white/10 text-neutral-500 dark:text-neutral-400" } `} >
                                            { c.label }
                                            <span className="opacity-70 pl-2">{c.length} </span>
                                        </button>
                                    )) }

                                </div>
                                
                                <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-4 items-start" >
                                    <div className={`min-w-0 ${isOpen ? "hidden lg:block" : ""}`} >
                                        <div className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-neutral-900 shadow-sm !p-0 overflow-hidden" >
                                            <div className="flex justify-between px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 border-b border-neutral-200 dark:border-white/10"><span>Invoice</span><span>Total · Issued</span></div>
                                            
                                            <div>
                                                { filteredInvoices.map((i) => {
                                                    const {label, icon: Icon, className } = STATUS_STYLES[i.status as InvoiceStatus]
                                                    return (
                                                        <button onClick={() => { setSelectedId(i.id); window.scrollTo(0, 0) }} key={i.id} className={`w-full text-left flex items-center gap-3 px-4 py-3.5 border-b last:border-0 border-neutral-200 dark:border-white/10 transition dark:hover:bg-white/[0.03] ${selectedInvoice === i ? " bg-emerald-50 dark:bg-[#00ed64]/[0.06] shadow-[inset_3px_0_0_#059669] dark:shadow-[inset_3px_0_0_#00ed64]" : " hover:bg-neutral-50"}`} >
                                                            <span className={`h-10 w-10 shrink-0 rounded-lg grid place-items-center ${className}`}>
                                                                <Icon className="h-4 w-4" />
                                                            </span>
                                                            <div className="min-w-0 flex-1">
                                                                <div className="flex items-center gap-2">
                                                                    <b className="text-sm">{i.invoice_number}</b>
                                                                    <span className={`rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${STATUS_STYLES[i.status as InvoiceStatus].className}`}>
                                                                        {label}
                                                                    </span>
                                                                </div>
                                                                <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate mt-0.5">{i.project.name} · {i.items.length} items</p>
                                                            </div>

                                                            <div className="text-right shrink-0"><p className="text-sm font-bold tabular-nums ">${i.total.toFixed(2)}</p><p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">{formatDate(i.created_at)} </p></div>
                                                        </button>
                                                    )
                                                    
                                                }) }
                                            </div>

                                        </div>
                                    </div>
                                    <div className={`min-w-0 lg:sticky lg:top-20 ${isOpen ? "" : "hidden lg:block"}`} >
                                        {selectedInvoice && (
                                            <ClientInvoiceTab 
                                                invoice={selectedInvoice} 
                                                onBack={() => setSelectedId(null)}
                                            />
                                        )}
                                    </div>
                                </div>
                            </div>
                        ) }

                        
                    </main>
                </div>
            </div>
            
        </main>
    )
}

export default ClientInvoices