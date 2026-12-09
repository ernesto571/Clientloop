import { AlarmClock, ArrowLeft, ArrowUpRight, Ban, BellRing, CircleCheck, Clock, Send, Trash2 } from "lucide-react";
import { useAuthStore } from "../../store/AuthStore";
import { useNavigate } from "react-router-dom";
import { formatDate } from "../../lib/utils";
import { useInvoiceStore } from "../../store/InvoiceStore";
import toast from "react-hot-toast";
import ClientInvoiceProgress from "./ClientInvoiceProgress";

export interface ClientInvoice {
    id: string;
    freelancer_id: string;
    invoice_number: string;
    status: string;
    total: number;
    created_at: string;
    items: {
        id: string;
        description: string;
        unit_price: number;
    }[] ;
    freelancer: {
        id: string;
        full_name: string;
        email: string;
        business_name: string;
    };
    project: {
        id: string;
        name:string;
    }
}

interface props {
    invoice : ClientInvoice
    onBack: () => void
}
const BADGE_STYLES: Record<string, string> = {
    Sent:      "bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300",
    Overdue:   "bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300",
    Paid:      "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
    Cancelled: "bg-neutral-100 text-neutral-500 dark:bg-white/5 dark:text-neutral-400",
}

const AMOUNT_LABELS: Record<string, string> = {
    Sent:      "Amount due",
    Overdue:   "Overdue · amount due",
    Paid:      "Amount paid",
    Cancelled: "Cancelled amount",
}

const ClientInvoiceTab = ({invoice, onBack} : props) => {

    const navigate = useNavigate()
    const { invoiceLoading, paidNoticeIds, ivePaid} = useInvoiceStore()
    const session = useAuthStore.getState().session
    const userName = session?.user.user_metadata.full_name
    const userEmail = session?.user.email

    const handleClick = ( projectId: string ) => {
        navigate(`/client/projects/${projectId}`);
    };

    const handleIvePaid = async ( id: string ) => {
        
        try {
            await ivePaid(id)
        } catch (err) {
            console.error("Error in handleIvePaid", err);
        }
    }

    return (
        <div className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-neutral-900 shadow-sm !p-0 overflow-hidden" >
            <div className="lg:hidden px-5 pt-4">
                <button onClick={onBack} className="inline-flex items-center justify-center gap-2 rounded-lg border border-neutral-200 dark:border-white/10 px-3.5 py-1.5 text-sm font-semibold hover:bg-neutral-50 dark:hover:bg-white/5 transition" ><ArrowLeft className="w-4 h-4" /> All Invoices</button>
            </div>

            <div className="p-5 border-b border-neutral-200 dark:border-white/10" >
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">Invoice</p>
                        <p className="text-xl font-extrabold tracking-tight mt-0.5">{invoice.invoice_number}</p>
                    </div>
                    <span className={`rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${BADGE_STYLES[invoice.status]}`}>{invoice.status} </span>
                </div>

                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-5">
                    {AMOUNT_LABELS[invoice.status]}
                </p>
                <p className={`text-4xl font-extrabold tracking-tight tabular-nums leading-tight ${invoice.status == "Cancelled" ? "line-through text-neutral-500 dark:text-neutral-400" : "" } `}>${invoice.total.toFixed(2)} </p>
                <ClientInvoiceProgress status={invoice.status} />
            </div>

            <div className="p-5 grid grid-cols-2 gap-x-4 gap-y-4 text-sm border-b border-neutral-200 dark:border-white/10" >
                <div className="min-w-0"><p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1">From</p><p className="font-semibold truncate">{invoice.freelancer.business_name ?? invoice.freelancer.full_name} </p><p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">{invoice.freelancer.email} </p></div>

                <div className="min-w-0"><p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1">Bill To</p><p className="font-semibold truncate">{userName} </p><p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">{userEmail} </p></div>

                <div className="min-w-0"><p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1">Project</p><button className="font-semibold text-left hover:underline inline-flex items-center gap-1 max-w-full" onClick={() => handleClick(invoice.project.id) } ><span className="truncate">{invoice.project.name} </span><ArrowUpRight className="w-3.5 h-3.5" /> </button></div>

                <div><p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1">Issued</p><p className="font-semibold">{formatDate(invoice.created_at) } </p></div>

            </div>

            <div className="p-5">
                <div className="flex justify-between text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 pb-2 border-b border-neutral-200 dark:border-white/10" >
                    <span>Description</span><span>Unit Price</span>
                </div>

                { invoice.items.map((i) => (
                    <div key={i.id} className="flex justify-between gap-4 py-2.5 text-sm border-b border-dashed border-neutral-200 dark:border-white/10" >
                        <span className="min-w-0 break-words">{i.description}</span>
                        <span className="tabular-nums font-medium shrink-0">${i.unit_price.toFixed(2)} </span>
                    </div>
                )) }

                <div className="flex justify-between pt-3 font-extrabold"><span>Total</span><span>${invoice.total.toFixed(2)} </span></div>
            </div>

            { ["Sent", "Overdue"].includes(invoice.status) && (
                <div className="flex flex-wrap gap-2 border-t border-neutral-200 bg-neutral-50 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="w-full space-y-2.5">
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        Pay {invoice.freelancer.business_name ?? invoice.freelancer.full_name} directly, then let them know so they can confirm. Questions? {invoice.freelancer.email}
                    </p>

                    {paidNoticeIds.includes(invoice.id) ? (
                        <p className={`flex flex-1 items-center gap-2 rounded-lg bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300 `}>
                        <Clock className="size-3.5" />
                        Payment notice sent. Waiting for {invoice.freelancer.business_name ?? invoice.freelancer.full_name} to confirm.
                    </p>
                    ): (
                        <button
                            onClick={() => {handleIvePaid(invoice.id)}}
                            type="button"
                            disabled={invoiceLoading}
                            className={`inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-500 dark:bg-[#00ed64] dark:text-[#001e2b] disabled:opacity-50 `}>
                            <CircleCheck className="size-4" />
                            I’ve Paid
                        </button>
                    )}
                   
                    
                </div>
            </div>
               
            ) }
        </div>
    )
}

export default ClientInvoiceTab