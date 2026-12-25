import { Bell, Menu, Moon, Search, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useNotificationStore } from "../../store/NotificationsStore";
import { useAuthStore } from "../../store/AuthStore";
import MenuSidebar from "./MenuSidebar";
import SearchModal from "./SearchModal";

interface props {
    label: string
}
let fetchedForUser: string | null = null
export default function Topbar ({label} : props) {
    
    const navigate = useNavigate()
    const [ modal, setModal] = useState("")
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const userId = useAuthStore((s) => s.session?.user.id)
    const { notifications, fetchNotifications } = useNotificationStore()
    const session = useAuthStore((s) => s.session)
    const name = session?.user.user_metadata?.business_name?.trim() || session?.user.user_metadata?.full_name?.trim() || "User"
    const ini = name.charAt(0).toUpperCase()

    const [dark, setDark] = useState(() => localStorage.theme ? localStorage.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches)
 
    useEffect(() => {
        document.documentElement.classList.toggle("dark", dark)
        localStorage.theme = dark ? "dark" : "light"
    }, [dark])

    const handleToggle = () => setDark(d => !d)

    useEffect(() => {
        if (!userId || fetchedForUser === userId) return
        fetchedForUser = userId
        fetchNotifications()
    }, [userId])

    const unread = notifications.filter((n) => !n.is_read).length

    return (
        <main>
            <header className="fixed top-0 inset-x-0 md:left-[232px] z-30 flex items-center justify-between gap-3 px-4 h-16 bg-neutral-50 dark:bg-neutral-950 border-b border-neutral-200 dark:border-white/10" >
                <div className="flex items-center gap-2 min-w-0">
                    <button className="md:hidden h-9 w-9 grid place-items-center rounded-lg hover:bg-neutral-200/60 dark:hover:bg-white/10 -ml-1.5" aria-label="Open Menu" aria-haspopup="dialog" aria-expanded="false" onClick={() => setSidebarOpen(!sidebarOpen)}><Menu className="w-4 h-4" /> </button>
                    <h1 className="font-bold truncate">{label}</h1>
                </div>

                <div className="flex items-center gap-1.5" >
                    <button  onClick={ () => setModal("search")} className="hidden md:flex items-center gap-2 w-40 lg:w-56 rounded-lg border border-neutral-200 dark:border-white/10 bg-white dark:bg-neutral-900 px-3 py-2 text-sm text-neutral-500 dark:text-neutral-400"><Search className="h-4 w-4" /> Search…<kbd className="ml-auto text-xs">⌘K</kbd></button>

                    <button onClick={ () => setModal("search")} className="md:hidden h-9 w-9 grid place-items-center rounded-lg hover:bg-neutral-200/60 dark:hover:bg-white/10" aria-label="Search"><Search className="w-4 h-4" /> </button>

                    <button onClick={() => navigate("/notifications")}  className="relative h-9 w-9 grid place-items-center rounded-lg hover:bg-neutral-200/60 dark:hover:bg-white/10" aria-label="Notifications" > 
                        <Bell className="w-4 h-4" /> 
                        { unread > 0 && (<span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 rounded-full bg-emerald-600 dark:bg-[#00ed64] ring-2 ring-neutral-50 dark:ring-neutral-950"></span>) }
                        
                    </button>

                    <button onClick={handleToggle} aria-label="Toggle Theme" className="h-9 w-9 grid place-items-center rounded-lg hover:bg-neutral-200/60 dark:hover:bg-white/10 ">
                        <Moon className="h-4 w-4 dark:hidden" />
                        <Sun className="hidden h-4 w-4 dark:block" />
                    </button>

                    <div className="relative">
                        <button onClick={() => navigate("/settings")} className="h-9 w-9 rounded-lg bg-emerald-600 text-white dark:bg-[#00ed64] dark:text-[#001e2b] font-bold text-sm" aria-label="Account Menu" >{ini} </button>
                    </div>
                </div>
            </header>

            <div className="h-16"></div>
            <MenuSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            { modal === "search" && (
                <SearchModal 
                    onClose={() => setModal("")}
                />
            ) }
        </main>
        
    )
}