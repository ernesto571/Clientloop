import { useNavigate, useParams } from "react-router-dom"
import ClientTopbar from "../../components/client/ClientTopbar"
import ClientSidebar from "../../components/client/CliientSidebar"
import { useProjectStore } from "../../store/ProjectStore"
import { useEffect, useRef, useState } from "react";
import { useClientStore } from "../../store/ClientStore";
import { FileUp, Check, Flag, MessagesSquare, Send, FileSearch, FileText, Files, MessageSquare, Download } from "lucide-react";
import { useCommentStore } from "../../store/CommentStore";
import { useAuthStore } from "../../store/AuthStore";
import CommentsLoading from "../../components/CommentLoading";
import RequestChangesModal from "../../components/client/RequestChangesModal";


export interface Project {
    id: string;
    name: string;
    status: string;
    created_at: string;
    freelancer: {
        id: string;
        full_name: string
        business_name: string
        email: string
    }
}
const RADIUS = 34
const CIRCUMFERENCE = 2 * Math.PI * RADIUS
const STAGES = ["Draft", "In Progress", "In Review", "Completed"
]
const ClientProjectDetails = () => {

    const [modal, setModal] = useState("")
    const [deliverableId, setDeliverableId] = useState("")
    const navigate = useNavigate()
    const { id } = useParams()
    const { fetchClientProjects, clientProjects } = useClientStore()
    const { milestones, deliverables, deliverableLoading, fetchMilestones, fetchDeliverables, downloadDeliverable, updateDeliverableStatus } = useProjectStore()
    const { comments, commentLoading, sendComment, fetchComments, subscribeToComments, unsubscribeFromComments } = useCommentStore()
    const session = useAuthStore.getState().session
    const userId = session?.user.id
    const [message, setMessage] = useState("")
    const listRef = useRef<HTMLDivElement>(null)
    const pendingDeliverables = deliverables.filter((d) => d.status === "Pending").length

    const [project, setProject] = useState<Project>()
    const completedMilestones = milestones.filter((m) => m.is_completed).length;
    const milestoneProgress = milestones.length > 0 ? Math.round((completedMilestones / milestones.length) * 100) : 0;
    const freelancer_name = project?.freelancer.business_name?.trim() || project?.freelancer.full_name?.trim() || ""
    const ini = freelancer_name.charAt(0).toUpperCase()
    const nextIndex = milestones.findIndex((m) => !m.is_completed)

    const handleSendComment = async () => {
        if (!message.trim()) return

         // @ts-ignore
        await sendComment(project?.id, message)
        setMessage("")
    }

    useEffect(() => {
        if (clientProjects.length === 0) {
            fetchClientProjects()
            return
        }

        const found = clientProjects.find((p) => p.id === id)
        setProject(found)

        fetchMilestones(found!.id)
        fetchDeliverables(found!.id)
        fetchComments(found!.id)
        subscribeToComments(found!.id)

        return () => unsubscribeFromComments()
    }, [clientProjects, id])

    // scroll only inside the comment box, never the whole page
    useEffect(() => {
        const box = listRef.current
        if (box) box.scrollTo({ top: box.scrollHeight, behavior: "smooth" })
    }, [comments])

    return (
        <main>
            <div className="md:grid md:grid-cols-[232px_1fr] min-h-screen bg-neutral-50 dark:bg-neutral-950" >
                <ClientSidebar />

                <div className="min-w-0" >
                    <ClientTopbar label={"Project"} />

                    <main className="mx-auto max-w-5xl px-4 py-6 pb-28 md:pb-10" >
                        <button className="inline-flex items-center justify-center gap-2 rounded-lg border border-neutral-200 dark:border-white/10 px-3.5 py-2 text-sm font-semibold hover:bg-neutral-50 dark:hover:bg-white/5 transition mb-3" onClick={() => navigate("/client/projects")} >Back to Projects</button>

                        <section className="relative overflow-hidden rounded-2xl bg-[#001e2b] text-white p-6 sm:p-8 mb-4" >
                            <div className="absolute -top-24 -right-16 h-64 w-64 rounded-full bg-[#00ed64]/15 blur-3xl" aria-hidden="true"></div>
                            <div className="relative flex flex-col sm:flex-row sm:items-center gap-6" >
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-[#00ed64]">Project</p>
                                    <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">{project?.name} </h2>
                                    <p className="mt-1 text-sm text-white/60">by {freelancer_name} · {completedMilestones} of {milestones.length} milestones done</p>
                                </div>
                                <div className="relative h-24 w-24 shrink-0" role="img" aria-label={`${milestoneProgress}% complete`}>
                                    <svg viewBox="0 0 80 80" className="h-24 w-24 -rotate-90">
                                        <circle cx="40" cy="40" r={RADIUS} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="8" />
                                        <circle
                                            cx="40" cy="40" r={RADIUS}
                                            fill="none" stroke="#00ed64" strokeWidth="8" strokeLinecap="round"
                                            style={{
                                                strokeDasharray: CIRCUMFERENCE,
                                                strokeDashoffset: CIRCUMFERENCE * (1 - milestoneProgress / 100),
                                                transition: "stroke-dashoffset 0.6s ease",
                                            }}
                                        />
                                    </svg>
                                    <div className="absolute inset-0 grid place-items-center text-center">
                                        <p className="text-xl font-extrabold leading-none">{milestones.length > 0 ? `${milestoneProgress}%` : "—"}</p>
                                    </div>
                                </div>
                            </div>

                            {(() => {
                                // @ts-ignore
                                const current = STAGES.indexOf(project?.status)

                                return (
                                    <ol className="relative mt-7 grid grid-cols-4 gap-2" aria-label="Project stages">
                                        {STAGES.map((stage, i) => {
                                            const done = i < current
                                            const isCurrent = i === current

                                            return (
                                                <li key={stage} className="min-w-0" aria-current={isCurrent ? "step" : undefined}>
                                                    <div className={`h-1.5 rounded-full ${i <= current ? "bg-[#00ed64]" : "bg-white/15"}`}></div>
                                                    <p className={`mt-2 text-[11px] sm:text-xs font-semibold truncate ${isCurrent ? "text-white" : done ? "text-white/70" : "text-white/40"}`}>
                                                        {done && "✓ "}{stage}
                                                    </p>
                                                    {isCurrent && <p className="text-[10px] text-[#00ed64] font-semibold">Current stage</p>}
                                                </li>
                                            )
                                        })}
                                    </ol>
                                )
                            })()}
                        </section>

                        <div className="grid lg:grid-cols-12 gap-4 items-start" >
                            <div className="lg:col-span-7 space-y-4 min-w-0" >
                                { !deliverableLoading && deliverables.length === 0 && (
                                    <div className="rounded-xl border border-dashed border-neutral-300 dark:border-white/15 p-6 text-center">
                                        <span className="mx-auto h-10 w-10 rounded-xl bg-neutral-100 dark:bg-white/5 grid place-items-center text-neutral-500 dark:text-neutral-400">
                                            <FileUp className="h-5 w-5" />
                                        </span>
                                        <p className="font-bold text-sm mt-3">No files yet</p>
                                        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
                                            Files from {freelancer_name} will appear here for your review.
                                        </p>
                                    </div>
                                )}

                                { deliverables.length > 0 && (
                                    <div className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-neutral-900 shadow-sm p-5" >
                                        <div className="flex items-center justify-between gap-3 mb-4">
                                            <h3 className="font-bold flex items-center gap-2" ><Files className="h-4 w-4" /> Deliverables</h3>
                                            { pendingDeliverables > 0 && (
                                                <span className="rounded-full px-2 py-0.5 text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">1 to review</span>
                                            ) }
                                            
                                        </div>
                                        <div className="gap-3" >
                                            { deliverables.map((d) => (
                                                <div className="space-y-3 border-b last:border-0 border-neutral-200 dark:border-white/10"  key={d.id}>
                                                    <div className={`${d.status === "Pending"? "rounded-xl border border-amber-200 dark:border-amber-500/25 bg-amber-50/60 dark:bg-amber-500/[0.06] p-4" : "py-3.5 border-b last:border-0 border-neutral-200 dark:border-white/10"}`} >
                                                        <div className="flex items-start gap-3" >
                                                            <span className={`h-7 w-7 shrink-0 rounded-lg grid place-items-center ${d.status === "Pending" ? "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300" : " bg-neutral-100 dark:bg-white/5 text-neutral-500 dark:text-neutral-400" } `} >
                                                                { d.status === "Pending" ? <FileSearch className="w-5 h-5" />  : <FileText className="w-5 h-5" /> }
                                                            </span>
                                                            <div className="min-w-0 flex-1" >
                                                                <div className="flex flex-wrap items-center gap-2" >
                                                                    <p className="font-semibold text-sm">{d.title} </p>
                                                                        
                                                                    <span className={`rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${d.status === "Pending" ? "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300" : d.status === "Approved" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300" : "bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300"} `} >{d.status} </span>
                                                                </div>
                                                                <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5 truncate">{d.description} </p>
                                                                { d.status == "Changes Requested" && (
                                                                    <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400"><span className="font-semibold text-neutral-900 dark:text-neutral-100">Your feedback: </span>{d.client_feedback} </p>
                                                                ) }
                                                            </div>
                                                            <button title="Download" aria-label="Download file" onClick={() => downloadDeliverable(d.file_path, d.file_name)} className="h-9 w-9 shrink-0 grid place-items-center rounded-lg text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-white/10"><Download className="w-4 h-4" /> </button>
                                                            
                                                        </div>
                                                        
                                                        { d.status === "Pending" && (
                                                            <div className="flex flex-wrap gap-2 mt-2 sm:pl-[52px]" >
                                                                <button className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 text-white dark:bg-[#00ed64] dark:text-[#001e2b] px-3.5 py-2 text-sm font-semibold shadow-sm hover:bg-emerald-500 transition disabled:opacity-50" onClick={() => updateDeliverableStatus(d.id, project!.id, "Approved")} disabled={deliverableLoading} ><Check className="w-4 h-4" /> Approve </button>
                                                                <button className="inline-flex items-center justify-center gap-2 rounded-lg border border-neutral-200 dark:border-white/10 px-3.5 py-2 text-sm font-semibold hover:bg-neutral-50 dark:hover:bg-white/5 transition" onClick={() => {setModal("feedback") ; setDeliverableId(d.id)}}>
                                                                    <MessageSquare className="w-4 h-4" /> Request Changes
                                                                </button>
                                                            </div>
                                                        ) }
                                                        
                                                    </div>
                                                </div>
                                            )) }
                                        </div>
                                    </div>
                                ) }

                                <div className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-neutral-900 shadow-sm p-5">
                                    <div className="flex items-center justify-between gap-3 mb-4">
                                        <h3 className="font-bold flex items-center gap-2"><Flag className="h-4 w-4" /> Milestones</h3>
                                        {milestones.length > 0 && (
                                            <span className="text-sm text-neutral-500 dark:text-neutral-400">{completedMilestones} of {milestones.length}</span>
                                        )}
                                    </div>

                                    {milestones.length === 0 ? (
                                        <p className="text-sm text-neutral-500 dark:text-neutral-400">{freelancer_name} hasn’t added milestones yet.</p>
                                    ) : (
                                        <ol className="relative">
                                            {milestones.map((m, i) => {
                                                const isNext = i === nextIndex
                                                const isLast = i === milestones.length - 1

                                                return (
                                                    <li key={m.id} className="relative flex gap-3 pb-5 last:pb-0">
                                                        {!isLast && (
                                                            <span className={`absolute left-[13px] top-7 bottom-0 w-0.5 ${m.is_completed ? "bg-emerald-600 dark:bg-[#00ed64]" : "bg-neutral-200 dark:bg-white/10"}`} aria-hidden="true"></span>
                                                        )}

                                                        <span className={`relative z-10 h-7 w-7 shrink-0 rounded-full grid place-items-center text-xs font-bold ${
                                                            m.is_completed
                                                                ? "bg-emerald-600 text-white dark:bg-[#00ed64] dark:text-[#001e2b]"
                                                                : isNext
                                                                    ? "ring-2 ring-emerald-600 dark:ring-[#00ed64] bg-white dark:bg-neutral-900 text-emerald-700 dark:text-[#00ed64]"
                                                                    : "border-2 border-neutral-200 dark:border-white/15 bg-white dark:bg-neutral-900 text-neutral-500 dark:text-neutral-400"
                                                        }`}>
                                                            {m.is_completed ? <Check className="h-3.5 w-3.5" /> : i + 1}
                                                        </span>

                                                        <div className="pt-0.5 min-w-0">
                                                            <p className={`text-sm font-semibold ${!m.is_completed && !isNext ? "text-neutral-500 dark:text-neutral-400" : ""}`}>{m.title}</p>
                                                            <p className={`text-xs ${isNext ? "text-emerald-700 dark:text-[#00ed64] font-semibold" : "text-neutral-500 dark:text-neutral-400"}`}>
                                                                {m.is_completed ? "Done" : isNext ? "Up next" : "Upcoming"}
                                                            </p>
                                                        </div>
                                                    </li>
                                                )
                                            })}
                                        </ol>
                                    )}
                                </div>
                            </div>
                            
                            {/* comment tab */}
                            <div className="lg:col-span-5 lg:sticky lg:top-20" >
                                <div className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-neutral-900 shadow-sm !p-0 overflow-hidden flex flex-col" >
                                    <div className="flex items-center gap-3 px-5 py-4 border-b border-neutral-200 dark:border-white/10">
                                        <span className="h-9 w-9 shrink-0 rounded-lg grid place-items-center font-extrabold bg-emerald-600 text-white dark:bg-[#00ed64] dark:text-[#001e2b]">{ini} </span>
                                        <div className="min-w-0">
                                            <h3 className="font-bold leading-tight">Comments</h3>
                                            <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">with {freelancer_name} </p>
                                        </div>
                                    </div>

                                    { commentLoading && <CommentsLoading /> }

                                    { !commentLoading && comments.length === 0 && (
                                        <div className="grid place-items-center bg-neutral-50/60 px-5 py-10 text-center dark:bg-white/[0.02]">
                                            <div>
                                                <span className="mx-auto grid h-10 w-10 place-items-center rounded-xl bg-neutral-100 text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
                                                    <MessagesSquare className="h-5 w-5" />
                                                </span>
                                                <p className="mt-2 text-sm font-semibold">No comments yet</p>
                                                <p className="text-xs text-neutral-500 dark:text-neutral-400">Ask a question or leave a note.</p>
                                            </div>
                                        </div>
                                    ) }

                                    { !commentLoading && comments.length > 0 && (
                                        <div ref={listRef} className="max-h-96 space-y-3 overflow-y-auto overscroll-contain bg-neutral-50/60 px-5 py-4 dark:bg-white/[0.02]">
                                            {comments.map((c) => (
                                                <div
                                                    key={c.id}
                                                    className={`flex flex-col ${c.user_id === userId ? "items-end" : "items-start"}`}
                                                >
                                                    <span className="mb-1 text-xs text-neutral-500 dark:text-neutral-400">
                                                        {c.user_id === userId ? "You" : "Freelancer"}
                                                    </span>

                                                    <p className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${c.user_id === userId ? "bg-emerald-600 text-white dark:bg-[#00ed64] dark:text-[#001e2b]" : "bg-neutral-100 dark:bg-white/5"}`}>
                                                        {c.message}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    ) }

                                    <div className="flex gap-2 p-3 border-t border-neutral-200 dark:border-white/10">
                                        <input className="w-full rounded-lg border border-neutral-200 dark:border-white/10 bg-white dark:bg-neutral-950 px-3 py-2 text-sm" placeholder="Write a comment…" aria-label="Write a comment" onChange={(e) => setMessage(e.target.value)}
                                        onKeyDown={(e) => e.key === "Enter" && handleSendComment()} value={message}/>
                                        <button className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 text-white dark:bg-[#00ed64] dark:text-[#001e2b] py-2 text-sm font-semibold shadow-sm hover:bg-emerald-500 transition !px-3 disabled:opacity-50" aria-label="Send comment" onClick={handleSendComment}
                                        disabled={!message.trim()}><Send className="w-4 h-4" /> </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </main>
                </div>
            </div>
            { modal === "feedback" && (
                <RequestChangesModal 
                    onClose={() => setModal("")}
                    deliverable_id={deliverableId}
                    project_id={project!.id}
                />
            ) }

        </main>
    )
}

export default ClientProjectDetails