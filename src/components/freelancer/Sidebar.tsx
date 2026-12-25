import { Bell, FolderKanban, LayoutDashboard, LogOut, Receipt, Settings, Users } from "lucide-react"
import { NavLink, useNavigate } from "react-router-dom"
import { useAuthStore } from "../../store/AuthStore"
import { supabase } from "../../lib/supabase-client"

const sideLinks = [
    { label:"Overview", to:"/overview", icon: LayoutDashboard , end: true},
    { label:"Clients", to:"/clients", icon: Users },
    { label:"Projects", to:"/projects", icon: FolderKanban },
    { label:"Invoices", to:"/invoices", icon: Receipt },
    { label:"Notifications", to:"/notifications", icon: Bell },
    // { label:"Billing", to:"/billing", icon: CreditCard },
    { label:"Settings", to:"/settings", icon: Settings },

]

export default function Sidebar () {
    const session = useAuthStore((s) => s.session)
    const name = session?.user.user_metadata?.business_name?.trim() || session?.user.user_metadata?.full_name?.trim() || "User"
    const ini = name.charAt(0).toUpperCase()
    const navigate = useNavigate()
    const handleLogout = async () => {
        const { error } = await supabase.auth.signOut();

        if (error) {
            console.error("Logout failed:", error.message);
            return;
        }
        navigate("/")
        console.log("Logged out successfully");
    };
    return (
        <aside className="hidden md:flex flex-col gap-1 bg-neutral-950 dark:bg-neutral-900 text-white p-4 sticky top-0 h-screen" >
            <b className="flex items-center gap-2 text-lg tracking-tight mb-1"><span className="h-4 w-4 rounded bg-emerald-500"></span>Clientloop</b>

            <p className="text-xs text-neutral-400 mb-5 truncate">{name}</p>

            <div className="flex flex-col gap-1" >
                { sideLinks.map((s) => {
                    const Icon = s.icon
                    return (
                        <NavLink key={s.to} to={s.to} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold w-full text-left  ${isActive ? "bg-emerald-600 text-white dark:bg-[#00ed64] dark:text-[#001e2b]" : "text-neutral-400 hover:text-white hover:bg-white/5" } ` } > <Icon className="h-4 w-4" /> {s.label} </NavLink>
                    )
                }) }
            </div>

            <div className="mt-auto flex items-center gap-3 rounded-lg bg-white/5 p-2.5 text-sm">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-emerald-600 text-sm font-extrabold text-white dark:bg-[#00ed64] dark:text-[#001e2b]">
                        {ini}
                    </span>

                    <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{name} </p>
                        <p className="text-xs text-neutral-400">Free Plan</p>
                    </div>

                    <button onClick={handleLogout}
                        type="button"
                        title="Sign Out"
                        aria-label="Sign Out"
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-neutral-400 hover:bg-white/10 hover:text-white"
                    >
                        <LogOut className="size-4" />
                    </button>
                </div>
        </aside>
    )
}