
'use client';

export type HistoryItem = {
    href: string;
    title: string;
    type: 'Dashboard' | 'Student List' | 'Projects' | 'Evaluation' | 'My Reports';
    timestamp: number;
}

const HISTORY_KEY_PREFIX = 'recent-activity-history-v3';
const MAX_HISTORY_ITEMS = 4;

const getHistoryKey = (userId: string) => `${HISTORY_KEY_PREFIX}-${userId}`;

export const getHistoryItems = (userId: string): HistoryItem[] => {
    if (typeof window === 'undefined' || !userId) {
        return [];
    }
    try {
        const storedHistory = localStorage.getItem(getHistoryKey(userId));
        if (storedHistory) {
            return JSON.parse(storedHistory) as HistoryItem[];
        }
    } catch (error) {
        console.error("Failed to parse history from localStorage", error);
    }
    return [];
};

export const addHistoryItem = (newItem: Omit<HistoryItem, 'timestamp'>, userId: string) => {
    if (typeof window === 'undefined' || !newItem.href || !newItem.title || !userId) {
        return;
    }

    const currentHistory = getHistoryItems(userId);
    
    // Remove any existing item with the same href to avoid duplicates and ensure the new one is on top
    const filteredHistory = currentHistory.filter(item => item.href !== newItem.href);

    const newHistory: HistoryItem[] = [
        { ...newItem, timestamp: Date.now() },
        ...filteredHistory
    ].slice(0, MAX_HISTORY_ITEMS);

    try {
        localStorage.setItem(getHistoryKey(userId), JSON.stringify(newHistory));
    } catch (error) {
        console.error("Failed to save history to localStorage", error);
    }
};

export const clearHistory = (userId: string) => {
    if (typeof window === 'undefined' || !userId) {
        return;
    }
    try {
        localStorage.removeItem(getHistoryKey(userId));
    } catch (error) {
        console.error("Failed to clear history from localStorage", error);
    }
};
