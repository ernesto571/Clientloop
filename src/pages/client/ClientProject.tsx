import { useEffect, useState } from "react";
import ClientTopbar from "../../components/client/ClientTopbar"
import ClientSidebar from "../../components/client/CliientSidebar"
import { useClientStore } from "../../store/ClientStore"
import { useProjectStore } from "../../store/ProjectStore";
import { useNavigate } from "react-router-dom";
import { CircleCheck, FileCheck2, Flag, ListTodo } from "lucide-react";
import { useInvoiceStore } from "../../store/InvoiceStore";

const ClientProject = () => {

  const navigate = useNavigate()
  const [ activeCategory, setActiveCategory ] = useState("All");
  const [ activeStatuses, setActiveStatuses ] = useState<string[]>([]);
  const { clientProjects, fetchClientProjects, isLoading } = useClientStore()
  const { milestones, deliverables, fetchMilestones, fetchDeliverables } = useProjectStore()
  const { clientInvoices, fetchClientInvoices } = useInvoiceStore()
  const outstanding_invoices = clientInvoices.filter((i) => i.status === "Sent" || i.status === "Overdue")
  const list = clientInvoices ?? []

  const sum = (items: typeof list) => items.reduce((n, i) => n + i.total, 0)
  const outstanding = sum(outstanding_invoices)

  const ACTIVE_STATUSES = ["Draft", "In Progress", "In Review"]

  const active_projects = clientProjects?.filter(
    (p) => ACTIVE_STATUSES.includes(p.status)
  )
  const completed_projects= clientProjects?.filter(
    (p) => p.status === "Completed" 
  )
  const categories = [
    {label:"All", statuses: [] as string[], length: clientProjects.length },
    {label:"Active", statuses: ACTIVE_STATUSES, length:active_projects.length },
    {label:"Completed", statuses: ["Completed"], length: completed_projects.length },
    
  ] 
  const filteredProjects = clientProjects?.filter(
    (i) => activeStatuses.length === 0 || activeStatuses.includes(i.status)
  )

  const completedMilestones = milestones.filter((m) => m.is_completed).length;
  const milestoneProgress = milestones.length > 0 ? Math.round((completedMilestones / milestones.length) * 100) : 0;

  const pendingDeliverables = deliverables.filter((d) => d.status === "Pending").length

  const handleClick = ( projectId: string ) => {
    navigate(`/client/projects/${projectId}`);
  } ;
  useEffect(() => {
    const loadProjects = async () => {
      await fetchClientProjects()

      const clientProjects = useClientStore.getState().clientProjects

      await Promise.all(
          clientProjects.map((p) => fetchMilestones(p.id))
      )

      await Promise.all(
          clientProjects.map((p) => fetchDeliverables(p.id) )
      )
      fetchClientInvoices()
    }

    loadProjects()
  }, [])

  return (
    <main>
        <div className="md:grid md:grid-cols-[232px_1fr] min-h-screen bg-neutral-50 dark:bg-neutral-950" >
            <ClientSidebar />

            <div className="min-w-0" >
                <ClientTopbar label={"Projects"} />

                <main className="mx-auto max-w-5xl px-4 py-6 pb-28 md:pb-10" >
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                        <h2 className="text-2xl font-extrabold tracking-tight">Your Projects</h2>
                        
                    </div>

                    <div className="grid lg:grid-cols-12 gap-4 items-start" >
                      <div className="lg:col-span-8 min-w-0" >
                        { (isLoading && clientProjects.length === 0) && (
                          <div className="grid sm:grid-cols-2 gap-4 items-start" aria-busy="true" aria-label="Loading projects" >
                            { [1, 2, 3, 4].map((n) => (
                              <div key={n} className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-neutral-900 shadow-sm p-5 animate-pulse">
                                <div className="flex items-start justify-between gap-3">
                                  <div className="flex-1 space-y-2">
                                    <div className="h-4 w-2/3 rounded bg-neutral-200 dark:bg-white/10"></div>
                                    <div className="h-3 w-1/3 rounded bg-neutral-200 dark:bg-white/10"></div>
                                  </div>
                                  <div className="h-5 w-16 rounded-md bg-neutral-200 dark:bg-white/10"></div>
                                </div>
                                <div className="mt-5 h-1.5 rounded-full bg-neutral-200 dark:bg-white/10"></div>
                                <div className="mt-4 pt-3 border-t border-neutral-200 dark:border-white/10">
                                  <div className="h-3 w-1/2 rounded bg-neutral-200 dark:bg-white/10"></div>
                                </div>
                              </div>
                            )) }
                          </div>
                        ) }
                        { !isLoading && (
                          <div className="flex flex-wrap items-center justify-between gap-3 mb-3" >
                          <h3 className="font-bold">Projects</h3>
                          <div className="flex gap-1.5 " >
                            { categories.map((c) => (
                                <button key={c.label} onClick={() => { setActiveCategory(c.label); setActiveStatuses(c.statuses) }} className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold  ${ activeCategory === c.label ? "bg-emerald-600 text-white dark:bg-[#00ed64] dark:text-[#001e2b]" : "border border-neutral-200 dark:border-white/10 text-neutral-500 dark:text-neutral-400" } `} >
                                    { c.label }
                                    <span className="opacity-70 pl-2">{c.length} </span>
                                </button>
                            )) }

                          </div>
                          
                          
                          { clientProjects.length > 0 && (
                            <div className="grid sm:grid-cols-2 gap-4 items-start" >
                              {
                                filteredProjects.map((p) => {
                                  const nextMilestone = milestones?.find((m) => !m.is_completed)

                                  return (
                                  <div onClick={() => handleClick(p.id)}  key={p.id}  className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-neutral-900 shadow-sm p-5 w-full text-left block hover:-translate-y-0.5 hover:border-emerald-400 dark:hover:border-[#00ed64]/50 transition duration-200 hover:cursor-pointer ">
                                      <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                          <p className="font-bold truncate">{p.name} </p>
                                          { milestones.length > 0 && (
                                            <p className=" text-xs text-neutral-500 dark:text-neutral-400">{completedMilestones} of {milestones.length} milestones</p>
                                          ) }
                                        </div>
                                        <span className={`rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${ p.status === "Draft" ? "bg-neutral-100 text-neutral-700 dark:bg-white/10 dark:text-neutral-300" : ( p.status === "In Review" ? "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300" : "bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300" ) } `}> {p.status}</span>
                                      </div>
                                      { milestones.length == 0 && (
                                          <div className="flex items-center gap-2 rounded-lg border border-dashed border-neutral-200 dark:border-white/10 px-3 py-2.5 mt-2">
                                              <span className="h-7 w-7 rounded-md bg-emerald-50 dark:bg-[#00ed64]/10 text-emerald-700 dark:text-[#00ed64] grid place-items-center">
                                                  <FileCheck2 className="h-4 w-4" />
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
                                          <div className="mt-4 flex items-center gap-3" >
                                            <div className="flex-1" >
                                              <div className="h-1.5 rounded-full bg-neutral-200 dark:bg-white/10 overflow-hidden mt-3 mb-2"><div className="h-full bg-emerald-600 dark:bg-[#00ed64]" style={{width: `${milestoneProgress}%`}}></div></div>
                                            </div>
                                            <span className="text-sm font-bold tabular-nums">{milestoneProgress}%</span>
                                          </div>
                                      ) }

                                      { pendingDeliverables > 0 && (
                                          <div className="mt-3"><span className="rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">Pending</span> <span className="text-xs text-neutral-500 dark:text-neutral-400">{pendingDeliverables} deliverable awaiting review</span></div>
                                      ) }
                                      
                                      { milestones.length > 0 && (
                                        <div className="mt-3 pt-3 border-t border-neutral-200 dark:border-white/10 space-y-1.5 text-xs" >
                                          {  nextMilestone && (
                                            <p className="flex items-center gap-1.5 text-neutral-500 dark:text-neutral-400">
                                              <Flag className="h-3.5 w-3.5 shrink-0" />
                                              Next: <span className="font-semibold text-neutral-900 dark:text-neutral-100 truncate">{nextMilestone.title}</span>
                                            </p>
                                          )  }

                                          { completedMilestones === milestones.length && (
                                            <div className=" pt-2 space-y-1.5 text-xs"><p className="flex items-center gap-1.5 text-emerald-700 dark:text-[#00ed64] font-semibold"><CircleCheck className="w-3.5 h-3.5" /> All milestones done</p>

                                            </div>
                                          ) }
                                        </div>
                                      ) }

                                      { milestones.length == 0 && (
                                        <p className="flex items-center gap-1.5 font-semibold text-neutral-500 dark:text-neutral-400">
                                            <ListTodo className="h-3.5 w-3.5" />
                                            No milestones yet
                                        </p>
                                      )} 
                                      
                                    </div>
                                  )
                                })
                              }
                            </div>
                          ) }
                          
                        </div>
                        ) }
                        
                        
                      </div>
                      
                      <div className="lg:col-span-4 space-y-4 lg:pt-12" >
                        <div className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-neutral-900 shadow-sm !p-0 grid grid-cols-2 divide-x divide-neutral-200 dark:divide-white/10">
                          <div className="p-4 min-w-0">
                            <p className="text-sm text-neutral-500 dark:text-neutral-400">Active</p>
                            <p className="text-xl font-extrabold tabular-nums truncate">{active_projects.length} </p>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400">project</p>
                          </div>
                          <div className="p-4 min-w-0">
                            <p className="text-sm text-neutral-500 dark:text-neutral-400">Amount Due</p>
                            <p className="text-xl font-extrabold tabular-nums truncate">${outstanding.toFixed(2)}</p>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400">{outstanding_invoices.length} unpaid</p>
                          </div>
                          
                        </div>  
                      </div>
                    </div>

                </main>
            </div>
        </div>
        
    </main>
  )
}

export default ClientProject