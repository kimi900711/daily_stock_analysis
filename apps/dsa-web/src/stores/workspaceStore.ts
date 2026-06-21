import { create } from 'zustand';
import axios from 'axios';

interface TradingJournal {
    date: string;
    market_scan?: string;
    framework_check?: string;
    emotion_monitor?: string;
    ai_lessons?: string;
    ai_plan?: string;
}

interface TradingFramework {
    content: string;
}

interface WorkspaceState {
    journal: TradingJournal;
    framework: TradingFramework;
    isLoading: boolean;
    error: string | null;
    fetchJournal: (date: string) => Promise<void>;
    updateJournal: (date: string, data: Partial<TradingJournal>) => Promise<void>;
    generateAISummary: (date: string) => Promise<void>;
    fetchFramework: () => Promise<void>;
    updateFramework: (content: string) => Promise<void>;
}

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
    journal: { date: new Date().toISOString().split('T')[0] },
    framework: { content: '' },
    isLoading: false,
    error: null,

    fetchJournal: async (date) => {
        try {
            set({ isLoading: true, error: null });
            const response = await axios.get(`/api/v1/journal/${date}`);
            set({ journal: response.data, isLoading: false });
        } catch (error: unknown) {
            if (axios.isAxiosError(error) && error.response?.status === 404) {
                set({ journal: { date }, isLoading: false });
            } else if (error instanceof Error) {
                set({ error: error.message, isLoading: false });
            }
        }
    },

    updateJournal: async (date, data) => {
        try {
            set({ isLoading: true, error: null });
            try {
                await axios.get(`/api/v1/journal/${date}`);
                const response = await axios.put(`/api/v1/journal/${date}`, { date, ...data });
                set({ journal: response.data, isLoading: false });
            } catch (err: unknown) {
                if (axios.isAxiosError(err) && err.response?.status === 404) {
                    const response = await axios.post(`/api/v1/journal`, { date, ...data });
                    set({ journal: response.data, isLoading: false });
                } else {
                    throw err;
                }
            }
        } catch (error: unknown) {
            if (error instanceof Error) {
                set({ error: error.message, isLoading: false });
            }
        }
    },

    generateAISummary: async (date) => {
        try {
            set({ isLoading: true, error: null });
            const response = await axios.post(`/api/v1/journal/ai-summary`, { date });
            set({ journal: response.data, isLoading: false });
        } catch (error: unknown) {
            if (error instanceof Error) {
                set({ error: error.message, isLoading: false });
            }
        }
    },

    fetchFramework: async () => {
        try {
            set({ isLoading: true, error: null });
            const response = await axios.get(`/api/v1/framework`);
            set({ framework: response.data, isLoading: false });
        } catch (error: unknown) {
            if (axios.isAxiosError(error) && error.response?.status !== 404) {
                set({ error: error.message, isLoading: false });
            } else {
                set({ isLoading: false });
            }
        }
    },

    updateFramework: async (content) => {
        try {
            set({ isLoading: true, error: null });
            const response = await axios.post(`/api/v1/framework`, { content });
            set({ framework: response.data, isLoading: false });
        } catch (error: unknown) {
            if (error instanceof Error) {
                set({ error: error.message, isLoading: false });
            }
        }
    }
}));
