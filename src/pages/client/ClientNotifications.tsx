import { CheckCheck } from "lucide-react"
import { useNotificationStore, type Notification } from "../../store/NotificationsStore"
import { useEffect, useState } from "react"
import { formatTime, groupNotifications } from "../../lib/NotificationsGrouper"
import {
    AlarmClock, Ban, CircleAlert, CircleCheck, CircleDollarSign,
    FileUp, MessageSquare, Receipt, FileText, type LucideIcon,
} from "lucide-react"
import { useNavigate } from "react-router-dom"
import NotificationsLoading from "../../components/NotificationsLoading"
import NotificationsEmpty from "../../components/NotificationsEmpty"
import ClientTopbar from "../../components/client/ClientTopbar"
import ClientSidebar from "../../components/client/CliientSidebar"

type NotificationCategory = {
    id: string
    label: string
    icon: LucideIcon
    iconClassName: string
    length: number
}

type NotificationType =
    | "comment" | "upload" | "approve" | "changes"
    | "invoice" | "paid" | "overdue" | "cancelled"

const NOTIFICATION_STYLES: Record<NotificationType, { icon: LucideIcon; className: string }> = {
    // comments
    comment: {
        icon: MessageSquare,
        className: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
    },
    // files
    upload: {
        icon: FileUp,
        className: "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300",
    },
    approve: {
        icon: CircleCheck,
        className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
    },
    changes: {
        icon: CircleAlert,
        className: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
    },
    // billing
    invoice: {
        icon: Receipt,
        className: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
    },
    paid: {
        icon: CircleDollarSign,
        className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
    },
    overdue: {
        icon: AlarmClock,
        className: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300",
    },
    cancelled: {
        icon: Ban,
        className: "bg-neutral-100 text-neutral-500 dark:bg-white/5 dark:text-neutral-400",
    },
}

const ClientNotifications = () => {

    const navigate = useNavigate()
    const { notifications, notificationLoading, fetchNotifications, markRead, markAllRead } = useNotificationStore()
    const [activeCategory, setActiveCategory] = useState("All")

    const BILLING = ["invoice", "paid", "overdue", "cancelled"]
    const FILES = ["upload", "approve", "changes"]
    const COMMENTS = ["comment"]

    const matches = (n: Notification, category: string) => {
        if (category === "Unread") return !n.is_read
        if (category === "Billing") return BILLING.includes(n.type)
        if (category === "Files") return FILES.includes(n.type)
        if (category === "Comments") return COMMENTS.includes(n.type)
        return true // "All"
    }

    const filteredNotifications = notifications.filter((n) => matches(n, activeCategory))
    const unread = notifications.filter( (n) => n.is_read === false)
    const new_billing = notifications.filter( (n) => n.is_read === false && BILLING.includes(n.type))
    const new_files = notifications.filter( (n) => n.is_read === false && FILES.includes(n.type))
    const new_comments = notifications.filter( (n) => n.is_read === false && COMMENTS.includes(n.type))

    const count = (category: string) => notifications.filter((n) => matches(n, category)).length

    const categories = [
        { id: "All",      label: "All",      length: notifications.length },
        { id: "Unread",   label: "Unread",   length: count("Unread") },
        { id: "Billing",  label: "Billing",  length: count("Billing") },
        { id: "Files",    label: "Files",    length: count("Files") },
        { id: "Comments", label: "Comments", length: count("Comments") },
    ]

    const notificationCategories: NotificationCategory[] = [
        {
            id: "Billing",
            label: "Billing",
            icon: Receipt,
            iconClassName: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
            length: new_billing.length, 
        },
        {
            id: "Files",
            label: "Files",
            icon: FileText,
            iconClassName: "bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300",
            length: new_files.length, 
        },
        {
            id: "Comments",
            label: "Comments",
            icon: MessageSquare,
            iconClassName: "bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300",
            length: new_comments.length, 
        },
    ]

    const groups = groupNotifications(filteredNotifications)

    useEffect(() => {
        fetchNotifications()
    }, [])
    return (
        <main>
            <div className="md:grid md:grid-cols-[232px_1fr] min-h-screen bg-neutral-50 dark:bg-neutral-950" >
                <ClientSidebar />

                <div className="min-w-0" >
                    <ClientTopbar label={"Notifications"} />

                    <main className="mx-auto max-w-5xl px-4 py-6 pb-28 md:pb-10" >
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                            <h2 className="text-2xl font-extrabold tracking-tight">Notifications</h2>
                            <div className="flex gap-2"><button disabled={notifications.length === 0} onClick={() => markAllRead()} className="inline-flex items-center justify-center gap-2 rounded-lg border border-neutral-200 dark:border-white/10 px-3.5 py-2 text-sm font-semibold hover:bg-neutral-50 dark:hover:bg-white/5 transition disabled:opacity-40 disabled:pointer-events-none" ><CheckCheck className="w-4 h-4" /> Mark All as Read</button></div>
                        </div>
                        {notificationLoading && notifications.length === 0 && <NotificationsLoading />}

                        {/* nothing at all */}
                        {!notificationLoading && notifications.length === 0 && <NotificationsEmpty />}

                        { notifications.length > 0  && (
                            <div>
                                <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0 mb-3" >
                            { categories.map((c) => (
                                <button key={c.label} onClick={() => { setActiveCategory(c.id) }} className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold  ${ activeCategory === c.label ? "bg-emerald-600 text-white dark:bg-[#00ed64] dark:text-[#001e2b]" : "border border-neutral-200 dark:border-white/10 text-neutral-500 dark:text-neutral-400" } `} >
                                    { c.label }
                                    <span className="opacity-70 pl-2">{c.length} </span>
                                </button>
                            )) }

                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-4 items-start" >
                                    <div className="min-w-0 space-y-4" >
                                    {groups.map(([label, items]) => {

                                        return (
                                            <section className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-neutral-900 shadow-sm  !p-0 overflow-hidden" key={label}>
                                                <h3 className="flex items-center justify-between px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 border-b border-neutral-200 dark:border-white/10"><span>{label}</span><span>{items.length}</span></h3>

                                                {items.map((n) => {
                                                    const { icon: Icon, className } = NOTIFICATION_STYLES[n.type as NotificationType]

                                                    return (
                                                        <button key={n.id}
                                                        type="button"
                                                        onClick={() => {markRead(n.id); n.project_id ? navigate(`/client/projects/${n.project_id}`) : navigate("/client/invoices")}}
                                                        className={`flex w-full items-start gap-3 border-b border-neutral-200 px-5 py-3.5 text-left transition hover:bg-neutral-50 dark:border-white/10 dark:hover:bg-white/[0.03] ${
                                                            !n.is_read ? "bg-emerald-50/40 dark:bg-[#00ed64]/[0.04]" : ""
                                                        }`}
                                                        >
                                                            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${className}`}>
                                                                <Icon className="size-4" />
                                                            </span>

                                                            <div className="min-w-0 flex-1">
                                                                <p className={`text-sm ${!n.is_read ? "font-semibold" : "text-neutral-600 dark:text-neutral-300"}`}>
                                                                    {n.title}
                                                                </p>
                                                                <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-neutral-500 dark:text-neutral-400" >
                                                                    <span>{BILLING.includes(n.type) ? "Billing" : FILES.includes(n.type) ? "Files" : "Comment"} </span>
                                                                    <span aria-hidden="true">·</span>
                                                                    <span>{formatTime(n.created_at)}</span>
                                                                </div>
                                                            
                                                            </div>

                                                            {!n.is_read && (
                                                                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-emerald-600 dark:bg-[#00ed64]" aria-label="Unread" />
                                                            )}
                                                        </button>
                                                    )
                                                    
                                                })}
                                            </section>
                                        )

                                        })}
                                    </div>

                                    <div className="space-y-4 lg:sticky lg:top-20" >
                                        <aside className="space-y-4 lg:sticky lg:top-20" >
                                            <div className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-neutral-900 shadow-sm p-5" >
                                                <div className="flex items-end justify-between"><div><p className="text-sm text-neutral-500 dark:text-neutral-400">Unread</p><p className="text-3xl font-extrabold tabular-nums leading-tight">{unread.length} </p></div><p className="text-xs text-neutral-500 dark:text-neutral-400 pb-1">{notifications.length} total</p></div>
                                                <div className="-mx-2 mt-3">
                                                    {notificationCategories.map(({ id, label, icon: Icon, iconClassName, length }) => (
                                                        <button
                                                            key={id}
                                                            type="button"
                                                            onClick={() => setActiveCategory(id)}
                                                            className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-neutral-50 dark:hover:bg-white/5"
                                                        >
                                                            <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${iconClassName}`}>
                                                                <Icon className="size-4" />
                                                            </span>

                                                            <span className="flex-1 text-sm font-semibold">{label}</span>

                                                            {length > 0 && (
                                                                <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white dark:bg-[#00ed64] dark:text-[#001e2b]">
                                                                    {length} new
                                                                </span>
                                                            )}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </aside>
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

export default ClientNotifications