import { Bell, FolderKanban, LayoutDashboard, LogOut, Receipt, Settings, Users, X } from "lucide-react"
import { useAuthStore } from "../../store/AuthStore";
import { NavLink, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase-client";

interface SidebarProps {
    isOpen: boolean
    onClose: () => void;
}

const sideLinks = [
    { label:"Overview", to:"/overview", icon: LayoutDashboard , end: true},
    { label:"Clients", to:"/clients", icon: Users },
    { label:"Projects", to:"/projects", icon: FolderKanban },
    { label:"Invoices", to:"/invoices", icon: Receipt },
    { label:"Notifications", to:"/notifications", icon: Bell },
    // { label:"Billing", to:"/billing", icon: CreditCard },
    { label:"Settings", to:"/settings", icon: Settings },

]

const MenuSidebar = ({isOpen, onClose }: SidebarProps) => {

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
        <div className="" >
            <div className={`fixed inset-0 bg-black/50 ${isOpen ? "opacity-100 visible" : "opacity-0 invisible"} `} onClick={onClose} />

            <aside className={`md:hidden fixed inset-0 z-[70] left-0 top-0 bottom-0 w-72 max-w-[85%] flex flex-col gap-1 bg-neutral-950 dark:bg-neutral-900 text-white px-4 shadow-2xl overflow-y-auto overscroll-contain ${isOpen ? "translate-x-0" : "-translate-x-full"}`} style={{
                paddingTop: "calc(env(safe-area-inset-top, 0px) + 1rem)",
                paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 1rem)",
            }}>
                <div className="flex items-center justify-between mb-1"><b className="flex items-center gap-2 text-lg tracking-tight"><span className="h-4 w-4 rounded bg-emerald-500"></span>Clientloop</b><button className="h-9 w-9 grid place-items-center rounded-lg text-neutral-400 hover:text-white hover:bg-white/10" aria-label="Close Menu" ><X className="w-4 h-4 " onClick={onClose}/> </button></div>

                <p className="text-xs text-neutral-400 mb-4 truncate">{name} </p>

                <div className="flex flex-col gap-1" >
                    { sideLinks.map((s) => {
                        const Icon = s.icon
                        return (
                            <NavLink key={s.to} to={s.to} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold w-full text-left  ${isActive ? "bg-emerald-600 text-white dark:bg-[#00ed64] dark:text-[#001e2b]" : "text-neutral-400 hover:text-white hover:bg-white/5" } ` } > <Icon className="h-4 w-4" /> {s.label} </NavLink>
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
        </div>
    )
}

export default MenuSidebar