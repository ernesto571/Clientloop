import { X } from "lucide-react";
import { useProjectStore } from "../../store/ProjectStore";
import toast from "react-hot-toast";

interface modalProps {
    onClose: () => void;
    deliverable_id: string;
    project_id: string;
}

const RequestChangesModal = ({ onClose, deliverable_id, project_id  }: modalProps) => {

    const { deliverableLoading, feedbackFormData, requestChanges, setFeedbackormData } = useProjectStore()
    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement >) => {
        setFeedbackormData({ [e.target.name]: e.target.value });
    };
    
    const handleFeedback = async () => {
        if (!feedbackFormData.feedback?.trim()) return toast.error("Reedback is required.");
        
        try {
            await requestChanges(feedbackFormData, deliverable_id, project_id)
            const err = useProjectStore.getState().error
            if (err) return toast.error(err)
            onClose()
        } catch (err) {
            console.error("Error in handleFeedback", err);
        }
    }

    return (
        <div onClick={onClose} className="fixed inset-0 z-[70] grid place-items-center bg-black/50 p-4" >
            <div onClick={(e) => e.stopPropagation()} className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-neutral-900 shadow-sm p-5 w-full max-w-md max-h-[90vh] overflow-y-auto" >
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-lg">Request Changes</h3><button className="inline-flex items-center justify-center gap-2 rounded-lg border border-neutral-200 dark:border-white/10 py-2 text-sm font-semibold hover:bg-neutral-50 dark:hover:bg-white/5 transition !px-2" aria-label="Close" onClick={onClose} ><X className="h-4 w-4" /> </button>
                </div>
                <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-2">Add feedback for this deliverable.</p>
                <form onSubmit={(e) => { e.preventDefault(); handleFeedback() }} className="space-y-3" >
                    <textarea  rows={3} className="w-full rounded-lg border border-neutral-200 dark:border-white/10 bg-white dark:bg-neutral-950 px-3 py-2 text-sm" placeholder="What should change?" name="feedback" onChange={handleChange}
                    value={feedbackFormData.feedback}/>

                    <button disabled={deliverableLoading}  type="submit" className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 text-white dark:bg-[#00ed64] dark:text-[#001e2b] px-3.5 py-2 text-sm font-semibold shadow-sm hover:bg-emerald-500 transition w-full disabled:opacity-50 " >Send Feedback</button>
                </form>
            </div>
        </div>   
    )
}

export default RequestChangesModal