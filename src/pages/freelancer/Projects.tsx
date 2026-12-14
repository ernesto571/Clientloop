import { useEffect, useState } from "react"
import NewProjectModal from "../../components/freelancer/NewProjectModal"
import Sidebar from "../../components/freelancer/Sidebar"
import Topbar from "../../components/freelancer/Topbar"
import { FolderKanban, ListTodo, Plus } from "lucide-react"
import { useProjectStore } from "../../store/ProjectStore"
import { useNavigate } from "react-router-dom"

const Projects = () => {

    const navigate = useNavigate()
    const [ modal, setModal] = useState("")
    const [ pageLoading, setPageLoading ] = useState(true)
    const { projects, milestones, deliverables, fetchProjects, fetchMilestones, fetchDeliverables } = useProjectStore()

    const completedMilestones = milestones.filter((m) => m.is_completed).length;
    const milestoneProgress = milestones.length > 0 ? Math.round((completedMilestones / milestones.length) * 100) : 0;

    const pendingDeliverables = deliverables.filter((d) => d.status === "Pending").length

    const draft_projects = projects?.filter(
        (p) => p.status === "Draft"
    )

    const review_projects = projects?.filter(
        (p) => p.status === "In Review"
    )

    const progress_projects = projects?.filter(
        (p) => p.status === "In Progress"
    )

    const complete_projects = projects?.filter(
        (p) => p.status === "Completed"
    )

    const handleClick = ( projectId: string ) => {
        navigate(`/projects/${projectId}`);
    };

    useEffect(() => {
        const loadProjects = async () => {
            try {
                await fetchProjects()
            } finally {
                // the board (or the empty state) can show now; milestones load after
                setPageLoading(false)
            }
    
            const projects = useProjectStore.getState().projects
    
            await Promise.all(
                projects.map((p) => fetchMilestones(p.id))
            )

            await Promise.all(
                projects.map((p) => fetchDeliverables(p.id) )
            )
        }
    
        loadProjects()
    }, [])

    return (
        <main>
            <div className="md:grid md:grid-cols-[232px_1fr] min-h-screen bg-neutral-50 dark:bg-neutral-950" >
                <Sidebar />

                <div className="min-w-0" >
                    <Topbar label={"Overview"} />

                    <main className="mx-auto max-w-5xl px-4 py-6 pb-28 md:pb-10" >
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                            <h2 className="text-2xl font-extrabold tracking-tight">Projects</h2>
                            <div className="flex gap-2">
                                <button  onClick={ () => setModal("new-proj")} className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 text-white dark:bg-[#00ed64] dark:text-[#001e2b] px-3.5 py-2 text-sm font-semibold shadow-sm hover:bg-emerald-500 transition" ><Plus className="w-4 h-4" /> New Project</button>
                            </div>
                        </div>

                        {/* loading state */}
                        { pageLoading && (
                            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start" aria-busy="true" aria-label="Loading projects" >
                                { [2, 1, 2, 1].map((cards, col) => (
                                    <div key={col}>
                                        <div className="flex items-center gap-2 mb-3">
                                            <div className="h-2.5 w-2.5 animate-pulse rounded-full bg-neutral-200 dark:bg-white/10" />
                                            <div className="h-3.5 w-20 animate-pulse rounded bg-neutral-200 dark:bg-white/10" />
                                            <div className="h-3 w-4 animate-pulse rounded bg-neutral-200 dark:bg-white/10" />
                                        </div>

                                        <div className="space-y-3">
                                            { [...Array(cards)].map((_, i) => (
                                                <div key={i} className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-neutral-900 shadow-sm p-5">
                                                    <div className="h-4 w-3/4 animate-pulse rounded bg-neutral-200 dark:bg-white/10" />
                                                    <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-neutral-200 dark:bg-white/10" />
                                                    <div className="mt-4 h-1.5 w-full animate-pulse rounded-full bg-neutral-200 dark:bg-white/10" />
                                                    <div className="mt-3 flex items-center justify-between">
                                                        <div className="h-3 w-24 animate-pulse rounded bg-neutral-200 dark:bg-white/10" />
                                                        <div className="h-3 w-8 animate-pulse rounded bg-neutral-200 dark:bg-white/10" />
                                                    </div>
                                                </div>
                                            )) }
                                        </div>
                                    </div>
                                )) }
                            </div>
                        ) }

                        {/* empty state: no projects at all */}
                        { !pageLoading && projects.length === 0 && (
                            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-neutral-50/70 px-5 py-16 text-center dark:border-white/15 dark:bg-white/[0.02]">
                                <span className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-[#00ed64]/10 dark:text-[#00ed64]">
                                    <FolderKanban className="size-6" />
                                </span>

                                <p className="mt-3 font-bold">No projects yet</p>

                                <p className="mx-auto mt-1 max-w-xs text-sm text-neutral-500 dark:text-neutral-400">
                                    Create your first project to track milestones and share files with a client.
                                </p>

                                <button
                                    type="button"
                                    onClick={() => setModal("new-proj")}
                                    className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-500 dark:bg-[#00ed64] dark:text-[#001e2b]"
                                >
                                    <Plus className="size-4" />
                                    New Project
                                </button>
                            </div>
                        ) }

                        {/* board */}
                        { !pageLoading && projects.length > 0 && (
                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start" >
                            {/* draft */}
                            <div>
                                <div className="flex items-center gap-2 mb-3"><span className="h-2.5 w-2.5 rounded-full bg-neutral-400"></span><h3 className="text-sm font-bold">Draft</h3><span className="text-xs text-neutral-500 dark:text-neutral-400">{draft_projects.length}</span></div>

                                <div className="space-y-3" >
                                    { draft_projects.length == 0  &&
                                        (
                                            <div className="rounded-xl border border-dashed border-neutral-300 dark:border-white/15 p-5 text-center"><span className="mx-auto mb-2 h-8 w-8 rounded-lg bg-neutral-100 dark:bg-white/5 grid place-items-center text-neutral-500 dark:text-neutral-400"><FolderKanban className="w-4 h-4" /> </span><p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Nothing here yet</p></div>
                                        ) 
                                    }

                                    { draft_projects.length > 0 && (
                                        draft_projects.map((p) => (
                                            <div onClick={() => handleClick(p.id)}  key={p.id}  className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-neutral-900 shadow-sm p-5 w-full text-left block hover:border-neutral-400 dark:hover:border-white/30 transition hover:cursor-pointer ">
                                                <p className="font-bold text-sm">{p.name} </p>
                                                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">{p.client?.name} </p>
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

                                                { milestones.length > 0 && (
                                                    <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400"><span>{completedMilestones} of {milestones.length} milestones</span><span className="font-semibold"> {milestoneProgress}%</span></div>
                                                ) }

                                                { pendingDeliverables > 0 && (
                                                    <div className="mt-3"><span className="rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">Pending</span> <span className="text-xs text-neutral-500 dark:text-neutral-400">{pendingDeliverables} deliverable awaiting review</span></div>
                                                ) }
                                                
                                                </div>
                                        ))
                                    ) }

                                </div>
                            </div>

                            {/* InProgress */}
                            <div>
                                <div className="flex items-center gap-2 mb-3"><span className="h-2.5 w-2.5 rounded-full bg-sky-500"></span><h3 className="text-sm font-bold">In Progress</h3><span className="text-xs text-neutral-500 dark:text-neutral-400">{progress_projects.length}</span></div>

                                <div className="space-y-3" >
                                    { progress_projects.length == 0  &&
                                        (
                                            <div className="rounded-xl border border-dashed border-neutral-300 dark:border-white/15 p-5 text-center"><span className="mx-auto mb-2 h-8 w-8 rounded-lg bg-neutral-100 dark:bg-white/5 grid place-items-center text-neutral-500 dark:text-neutral-400"><FolderKanban className="w-4 h-4" /> </span><p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Nothing here yet</p></div>
                                        ) 
                                    }

                                    { progress_projects.length > 0 && (
                                        progress_projects.map((p) => (
                                            <div onClick={() => handleClick(p.id)}  key={p.id}  className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-neutral-900 shadow-sm p-5 w-full text-left block hover:border-neutral-400 dark:hover:border-white/30 transition hover:cursor-pointer ">
                                                <p className="font-bold text-sm">{p.name} </p>
                                                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">{p.client?.name} </p>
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

                                                { milestones.length > 0 && (
                                                    <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400"><span>{completedMilestones} of {milestones.length} milestones</span><span className="font-semibold"> {milestoneProgress}%</span></div>
                                                ) }

                                                { pendingDeliverables > 0 && (
                                                    <div className="mt-3"><span className="rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">Pending</span> <span className="text-xs text-neutral-500 dark:text-neutral-400">{pendingDeliverables} deliverable awaiting review</span></div>
                                                ) }
                                                
                                            </div>
                                        ))
                                    ) }

                                </div>
                            </div>

                            {/* in Review */}
                            <div>
                                <div className="flex items-center gap-2 mb-3"><span className="h-2.5 w-2.5 rounded-full bg-amber-500"></span><h3 className="text-sm font-bold">In Review</h3><span className="text-xs text-neutral-500 dark:text-neutral-400">{review_projects.length}</span></div>

                                <div className="space-y-3" >
                                    { review_projects.length == 0  &&
                                        (
                                            <div className="rounded-xl border border-dashed border-neutral-300 dark:border-white/15 p-5 text-center"><span className="mx-auto mb-2 h-8 w-8 rounded-lg bg-neutral-100 dark:bg-white/5 grid place-items-center text-neutral-500 dark:text-neutral-400"><FolderKanban className="w-4 h-4" /> </span><p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Nothing here yet</p></div>
                                        ) 
                                    }

                                    { review_projects.length > 0 && (
                                        review_projects.map((p) => (
                                            <div onClick={() => handleClick(p.id)}  key={p.id}  className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-neutral-900 shadow-sm p-5 w-full text-left block hover:border-neutral-400 dark:hover:border-white/30 transition hover:cursor-pointer ">
                                                <p className="font-bold text-sm">{p.name} </p>
                                                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">{p.client?.name} </p>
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

                                                { milestones.length > 0 && (
                                                    <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400"><span>{completedMilestones} of {milestones.length} milestones</span><span className="font-semibold"> {milestoneProgress}%</span></div>
                                                ) }

                                                { pendingDeliverables > 0 && (
                                                    <div className="mt-3"><span className="rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">Pending</span> <span className="text-xs text-neutral-500 dark:text-neutral-400">{pendingDeliverables} deliverable awaiting review</span></div>
                                                ) }
                                                
                                            </div>
                                        ))
                                    ) }

                                </div>
                            </div>

                            {/* completed */}
                            <div>
                                <div className="flex items-center gap-2 mb-3"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span><h3 className="text-sm font-bold">Completed</h3><span className="text-xs text-neutral-500 dark:text-neutral-400">{complete_projects.length}</span></div>

                                <div className="space-y-3" >
                                    { complete_projects.length == 0  &&
                                        (
                                            <div className="rounded-xl border border-dashed border-neutral-300 dark:border-white/15 p-5 text-center"><span className="mx-auto mb-2 h-8 w-8 rounded-lg bg-neutral-100 dark:bg-white/5 grid place-items-center text-neutral-500 dark:text-neutral-400"><FolderKanban className="w-4 h-4" /> </span><p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Nothing here yet</p></div>
                                        ) 
                                    }

                                    { complete_projects.length > 0 && (
                                        complete_projects.map((p) => (
                                            <div onClick={() => handleClick(p.id)}  key={p.id}  className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-neutral-900 shadow-sm p-5 w-full text-left block hover:border-neutral-400 dark:hover:border-white/30 transition hover:cursor-pointer ">
                                                <p className="font-bold text-sm">{p.name} </p>
                                                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">{p.client?.name} </p>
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

                                                { milestones.length > 0 && (
                                                    <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400"><span>{completedMilestones} of {milestones.length} milestones</span><span className="font-semibold"> {milestoneProgress}%</span></div>
                                                ) }

                                                { pendingDeliverables > 0 && (
                                                    <div className="mt-3"><span className="rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">Pending</span> <span className="text-xs text-neutral-500 dark:text-neutral-400">{pendingDeliverables} deliverable awaiting review</span></div>
                                                ) }
                                                
                                            </div>
                                        ))
                                    ) }

                                </div>
                            </div>

                        </div>
                        ) }

                    </main>
                </div>
            </div>
            
            { modal === "new-proj" && (
                <NewProjectModal 
                    onClose={() => setModal("")}
                />
            ) }
        </main>
    )
}

export default Projects