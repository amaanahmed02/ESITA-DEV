
'use client';

export type HistoryItem = {
    href: string;
    title: string;
    type: 'Dashboard' | 'Student List' | 'Projects' | 'Evaluation';
    timestamp: number;
}

const HISTORY_KEY = 'recent-activity-history-v2';
const MAX_HISTORY_ITEMS = 4;

export const getHistoryItems = (): HistoryItem[] => {
    if (typeof window === 'undefined') {
        return [];
    }
    try {
        const storedHistory = localStorage.getItem(HISTORY_KEY);
        if (storedHistory) {
            return JSON.parse(storedHistory) as HistoryItem[];
        }
    } catch (error) {
        console.error("Failed to parse history from localStorage", error);
    }
    return [];
};

export const addHistoryItem = (newItem: Omit<HistoryItem, 'timestamp'>) => {
    if (typeof window === 'undefined' || !newItem.href || !newItem.title) {
        return;
    }

    const currentHistory = getHistoryItems();
    
    // Remove any existing item with the same href to avoid duplicates and ensure the new one is on top
    const filteredHistory = currentHistory.filter(item => item.href !== newItem.href);

    const newHistory: HistoryItem[] = [
        { ...newItem, timestamp: Date.now() },
        ...filteredHistory
    ].slice(0, MAX_HISTORY_ITEMS);

    try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
    } catch (error) {
        console.error("Failed to save history to localStorage", error);
    }
};
