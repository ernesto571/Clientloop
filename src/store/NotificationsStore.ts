import { create } from "zustand"
import { useAuthStore } from "./AuthStore";
import { supabase } from "../lib/supabase-client";
import toast from "react-hot-toast";

export interface Notification {
    id: string;
    user_id: string;
    type: string;
    title: string;
    project_id: string;
    invoice_id: string;
    is_read: boolean;
    created_at: string
}

interface NotificationStore {
    notificationLoading: boolean;
    error: string | null
    notifications : Notification []
    fetchNotifications: () => Promise<void>
    markRead: (id: string) => Promise<void>
    markAllRead: () => Promise<void>
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
    notificationLoading:false,
    error: null,
    notifications: [],

    fetchNotifications: async() => {
        set({ notificationLoading: true, error: null })
        const session = useAuthStore.getState().session
        const userId = session?.user.id

        try {
            const { data, error } = await supabase
                .from("notifications")
                .select("*")
                .eq("user_id", userId)
                .order("created_at", { ascending: false });
    
            if (error) {
                console.error("Error fetching notifications:", error.message);
                set({ error: error.message });
                return;
            }
            console.log(data)
    
            // @ts-ignore
            set({ notifications: data ?? [] });
            
        } catch (err: any) {
            console.error("fetchNotifications failed:", err.message);
            set({ error: err.message });
        } finally {
            set({ notificationLoading: false });
        }
    },

    markRead: async (id) => {
        // update the screen first, undo if the request fails
        const before = get().notifications
        set({ notifications: before.map((n) => (n.id === id ? { ...n, is_read: true } : n)) })

        const { error } = await supabase
            .from("notifications")
            .update({ is_read: true })
            .eq("id", id)

        if (error) {
            console.error("markRead failed:", error.message)
            set({ notifications: before })
            toast.error("Couldn't mark as read")
        }
    },

    markAllRead: async () => {
        const before = get().notifications
        set({ notifications: before.map((n) => ({ ...n, is_read: true })) })

        const { error } = await supabase
            .from("notifications")
            .update({ is_read: true })
            .eq("is_read", false)

        if (error) {
            console.error("markAllRead failed:", error.message)
            set({ notifications: before })
            toast.error("Couldn't mark all as read")
        }
    },
}))