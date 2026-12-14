export interface Notification {
    id: string
    user_id: string
    type: string;
    title: string
    project_id: string | null
    invoice_id: string | null
    is_read: boolean
    created_at: string
}

export type NotificationGroup = "Today" | "Yesterday" | "This Week" | "Earlier"

const GROUP_ORDER: NotificationGroup[] = ["Today", "Yesterday", "This Week", "Earlier"]

// whole calendar days between today (midnight) and the date (midnight)
function daysAgo(iso: string): number {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const date = new Date(iso)
    date.setHours(0, 0, 0, 0)

    return Math.round((today.getTime() - date.getTime()) / 86_400_000)
}

export function getGroup(iso: string): NotificationGroup {
    const n = daysAgo(iso)
    if (n <= 0) return "Today"
    if (n === 1) return "Yesterday"
    if (n < 7) return "This Week"
    return "Earlier"
}

export function groupNotifications(list: Notification[]): [NotificationGroup, Notification[]][] {
    const sorted = [...list].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )

    return GROUP_ORDER
        .map((group) => [group, sorted.filter((n) => getGroup(n.created_at) === group)] as [NotificationGroup, Notification[]])
        .filter(([, items]) => items.length > 0)
}

// the small time label on each notification
export function formatTime(iso: string): string {
    const date = new Date(iso)
    const n = daysAgo(iso)

    if (n <= 0) return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    if (n === 1) return "Yesterday"
    if (n < 7) return date.toLocaleDateString("en-US", { weekday: "long" })
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}