import { ListTodo, Plus, Receipt, UserPlus, Users } from "lucide-react";
import Sidebar from "../../components/freelancer/Sidebar";
import Topbar from "../../components/freelancer/Topbar";
import { NavLink, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import InviteClientModal from "../../components/freelancer/InviteClientModal";
import NewProjectModal from "../../components/freelancer/NewProjectModal";
import { useProjectStore } from "../../store/ProjectStore";
import { useClientStore } from "../../store/ClientStore";
import CreateInvoiceModal from "../../components/freelancer/CreateInvoiceModal";
import { useInvoiceStore } from "../../store/InvoiceStore";

const formatMoney = (n: number) =>
    n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 2 })

export default function Overview () {
    
    const navigate = useNavigate()
    const [ modal, setModal] = useState("")
    const { projects, milestones, fetchMilestones, fetchProjects } = useProjectStore()
    const { fetchClients, clients } = useClientStore();
    const { invoices, fetchInvoices } = useInvoiceStore()
    const completedMilestones = milestones.filter((m) => m.is_completed).length;
    const milestoneProgress = milestones.length > 0 ? Math.round((completedMilestones / milestones.length) * 100) : 0;

    const actions = [
        { icon: UserPlus, label: "Invite Client", onclick: () => {setModal("invite")} },
        { icon: Receipt, label: "New Invoice" , onclick: () => {setModal("new-inv")}},
        { icon: Users, label: "View Clients", onclick: () => {navigate("/clients")} },
    ]
    const active_projects = projects?.filter(
        (p) => p.status !== "Completed"
    )

    const active_clients = clients?.filter(
        (c) => c.status === "Active"
    )

    const review_projects = projects?.filter(
        (p) => p.status === "In Review"
    )

    // invoice totals (cancelled invoices are ignored everywhere)
    const totalFor = (status: string) =>
        invoices
            .filter((i) => i.status === status)
            .reduce((sum, i) => sum + Number(i.total), 0)

    const paidTotal = totalFor("Paid")
    const sentTotal = totalFor("Sent")
    const overdueTotal = totalFor("Overdue")
    const draftTotal = totalFor("Draft")

    const awaitingTotal = sentTotal + overdueTotal
    const unpaidCount = invoices.filter((i) => i.status === "Sent" || i.status === "Overdue").length
    const overdueCount = invoices.filter((i) => i.status === "Overdue").length
    const barTotal = paidTotal + sentTotal + overdueTotal + draftTotal

    const invoiceSegments = [
        { label: "Paid",    amount: paidTotal,    bar: "bg-emerald-600 dark:bg-[#00ed64]", dot: "bg-emerald-600 dark:bg-[#00ed64]" },
        { label: "Sent",    amount: sentTotal,    bar: "bg-amber-400",                     dot: "bg-amber-400" },
        { label: "Overdue", amount: overdueTotal, bar: "bg-red-500",                       dot: "bg-red-500" },
        { label: "Draft",   amount: draftTotal,   bar: "bg-neutral-400 dark:bg-neutral-500", dot: "bg-neutral-400 dark:bg-neutral-500" },
    ]

    useEffect(() => {
        const load = async() => {
            await fetchProjects();
            fetchClients()
            fetchInvoices()
            await Promise.all(
                projects.map((p) => fetchMilestones(p.id))
            )
        }
        load()
        
    }, [])

    return (
        <main>
            <div className="md:grid md:grid-cols-[232px_1fr] min-h-screen bg-neutral-50 dark:bg-neutral-950" >
                <Sidebar />

                <div className="min-w-0" >
                    <Topbar label={"Overview"} />

                    <main className="mx-auto max-w-5xl px-4 py-6 pb-28 md:pb-10" >
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                            <h2 className="text-2xl font-extrabold tracking-tight">Overview</h2>
                            <div className="flex gap-2">
                                <button  onClick={ () => setModal("new-proj")} className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 text-white dark:bg-[#00ed64] dark:text-[#001e2b] px-3.5 py-2 text-sm font-semibold shadow-sm hover:bg-emerald-500 transition" ><Plus className="w-4 h-4" /> New Project</button>
                            </div>
                        </div>

                        <div className="grid lg:grid-cols-12 gap-4" >
                            <div className="rounded-xl border h-fit border-neutral-200 dark:border-white/10 bg-white dark:bg-neutral-900 shadow-sm px-5 py-8 lg:col-span-8" >
                                <div className="flex flex-wrap items-end justify-between gap-4">
                                    <div>
                                        <p className="text-sm font-semibold text-neutral-500 dark:text-neutral-400">Awaiting Payment</p>
                                        <p className="text-5xl font-extrabold tracking-tight leading-none mt-2">{formatMoney(awaitingTotal)}</p>
                                        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-2">
                                            {unpaidCount} unpaid {unpaidCount === 1 ? "invoice" : "invoices"}
                                            {overdueCount > 0 && (
                                                <span className="font-semibold text-red-600 dark:text-red-400"> · {overdueCount} overdue</span>
                                            )}
                                        </p>
                                    </div>
                                    <button onClick={() => navigate("/invoices")} className="inline-flex items-center justify-center gap-2 rounded-lg border border-neutral-200 dark:border-white/10 px-3.5 py-2 text-sm font-semibold hover:bg-neutral-50 dark:hover:bg-white/5 transition" ><Receipt className="w-4 h-4" /> View Invoices</button>
                                </div>

                                <div className="mt-6 h-3 rounded-full overflow-hidden flex bg-neutral-200 dark:bg-white/10">
                                    {barTotal > 0 && invoiceSegments.filter((s) => s.amount > 0).map((s) => (
                                        <div
                                            key={s.label}
                                            className={`${s.bar} h-full`}
                                            style={{ width: `${(s.amount / barTotal) * 100}%` }}
                                        ></div>
                                    ))}
                                </div>

                                <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-2">
                                    {invoiceSegments.map((s) => (
                                        <div key={s.label} className="flex items-center gap-2 text-sm">
                                            <span className={`h-2.5 w-2.5 rounded-sm ${s.dot}`}></span>
                                            <span className="text-neutral-500 dark:text-neutral-400">{s.label}</span>
                                            <b className="ml-auto">{formatMoney(s.amount)}</b>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-neutral-900 shadow-sm p-5 lg:col-span-8" >
                                <div className="flex items-center justify-between gap-2 mb-2">
                                    <h3 className="font-bold">Active Projects</h3>
                                    <div className="flex items-center gap-3">
                                        <span className="rounded-md px-2 py-0.5 text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">{review_projects.length} awaiting review</span>
                                        <NavLink to="/projects" className="text-sm font-semibold underline">View All</NavLink>
                                    </div>
                                </div>

                                { active_projects.map((p) => (
                                    <button onClick={() => navigate(`/projects/${p.id}`)} key={p.id} className="w-full text-left py-3 border-b last:border-0 border-neutral-200 dark:border-white/10" >
                                        <div className="flex justify-between gap-2">
                                            <b className="text-sm"> {p.name} </b>
                                            <span className={`rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${ p.status === "Draft" ? "bg-neutral-100 text-neutral-700 dark:bg-white/10 dark:text-neutral-300" : ( p.status === "In Review" ? "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300" : "bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300" ) } `}> {p.status}</span>

                                        </div>
                                        { milestones.length == 0 && (
                                            <div className="flex items-center gap-2 rounded-lg border border-dashed border-neutral-200 dark:border-white/10 px-3 py-2.5 mt-2">
                                                <span className="h-7 w-7 rounded-md bg-emerald-50 dark:bg-[#00ed64]/10 text-emerald-700 dark:text-[#00ed64] grid place-items-center">
                                                    <ListTodo className="h-4 w-4" />
                                                </span>

                                                <div>
                                                    <p className="text-xs font-semibold">Milestones not started</p>
                                                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                                                    Add steps from project details
                                                    </p>
                                                </div>
                                            </div>
                                        ) }
                                        { milestones.length > 0 && (
                                            <div className="h-1.5 rounded-full bg-neutral-200 dark:bg-white/10 overflow-hidden mt-3 mb-2"><div className="h-full bg-emerald-600 dark:bg-[#00ed64]" style={{width: `${milestoneProgress}%`}}></div></div>

                                        ) }
                                        
                                        <p className="text-xs text-neutral-500 dark:text-neutral-400">{p.client?.name} </p>

                                    </button>
                                )) }

                            </div>

                            <div className="lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:row-span-2 space-y-4" >
                                <div className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-neutral-900 shadow-sm !p-0 grid grid-cols-2 divide-x divide-neutral-200 dark:divide-white/10">
                                    <div className="p-4">
                                        <p className="text-sm text-neutral-500 dark:text-neutral-400">Projects</p>
                                        <p className="text-3xl font-extrabold leading-tight">{active_projects.length} </p>
                                        <p className="text-xs text-neutral-500 dark:text-neutral-400">in progress</p>
                                    </div>
                                    <div className="p-4">
                                        <p className="text-sm text-neutral-500 dark:text-neutral-400">Clients</p>
                                        <p className="text-3xl font-extrabold leading-tight">{clients.length} </p>
                                        <p className="text-xs text-neutral-500 dark:text-neutral-400">{active_clients.length} active</p>
                                    </div>
                                </div>

                                <div className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-neutral-900 shadow-sm p-5">
                                    <h3 className="font-bold mb-3">Quick Actions</h3>
                                    <div className="grid gap-2">
                                        {actions.map(a => (
                                            <button onClick={a.onclick} key={a.label} className="inline-flex items-center justify-start gap-2 rounded-lg border border-neutral-200 dark:border-white/10 px-3.5 py-2 text-sm font-semibold hover:bg-neutral-50 dark:hover:bg-white/5 transition ">
                                                <a.icon className="h-4 w-4" />{a.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                
                            </div>
                        </div>
                        
                    </main>
                </div>
            </div>
            { modal === "invite" && (
                <InviteClientModal 
                    onClose={() => setModal("")}
                />
            ) }
            { modal === "new-proj" && (
                <NewProjectModal 
                    onClose={() => setModal("")}
                />
            ) }

            { modal === "new-inv" && (
                <CreateInvoiceModal 
                    onClose={() => setModal("")}
                />
            ) }
        </main>
    )
}