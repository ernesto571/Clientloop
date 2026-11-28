const CommentsLoading = () => {
    const bubbles = [
        { mine: false, width: "w-40" },
        { mine: true, width: "w-52" },
        { mine: false, width: "w-32" },
        { mine: true, width: "w-44" },
    ]

    return (
        <div className="h-96 overflow-hidden px-5 py-4 space-y-4 bg-neutral-50/60 dark:bg-white/[0.02]" aria-busy="true" aria-label="Loading comments">
            {bubbles.map((b, i) => (
                <div key={i} className={`flex flex-col animate-pulse ${b.mine ? "items-end" : "items-start"}`}>
                    <div className="h-2.5 w-12 rounded bg-neutral-200 dark:bg-white/10 mb-1.5"></div>
                    <div className={`h-9 ${b.width} rounded-xl bg-neutral-200 dark:bg-white/10`}></div>
                </div>
            ))}
        </div>
    )
}

export default CommentsLoading