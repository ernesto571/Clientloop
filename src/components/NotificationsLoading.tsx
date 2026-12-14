// NotificationsEmpty.tsx
import { Bell } from "lucide-react"

type NotificationsEmptyProps = {
    category?: string // omit for "no notifications at all"
}

const MESSAGES: Record<string, string> = {
    Unread: "You're all caught up. Nothing unread.",
    Billing: "No billing notifications yet.",
    Files: "No file notifications yet.",
    Comments: "No comment notifications yet.",
}

const NotificationsEmpty = ({ category }: NotificationsEmptyProps) => {
    const filtered = category && category !== "All"

    return (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-neutral-50/70 px-5 py-14 text-center dark:border-white/15 dark:bg-white/[0.02]">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-[#00ed64]/10 dark:text-[#00ed64]">
                <Bell className="size-6" />
            </span>

            <p className="mt-3 font-bold">
                {filtered ? "Nothing here" : "No notifications yet"}
            </p>

            <p className="mx-auto mt-1 max-w-xs text-sm text-neutral-500 dark:text-neutral-400">
                {filtered
                    ? MESSAGES[category!]
                    : "When there's activity on your projects or invoices, it will show up here."}
            </p>
        </div>
    )
}

export default NotificationsEmpty