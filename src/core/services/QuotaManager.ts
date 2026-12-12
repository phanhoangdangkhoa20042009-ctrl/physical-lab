/**
 * QUOTA MANAGER
 * Handles daily request limits and reset timers.
 */

const QUOTA_KEY = "ANTIGRAVITY_DAILY_QUOTA";
const MAX_REQUESTS = 100; // Daily Limit

interface QuotaState {
    count: number;
    lastResetDate: string; // YYYY-MM-DD
}

export class QuotaManager {
    static checkQuota(): { allowed: boolean; remaining: number; resetTime: string } {
        const state = this.getState();
        const today = new Date().toISOString().split('T')[0];

        // Auto Reset if new day
        if (state.lastResetDate !== today) {
            this.resetQuota();
            return { allowed: true, remaining: MAX_REQUESTS, resetTime: this.getResetTimeFormatted() };
        }

        const remaining = Math.max(0, MAX_REQUESTS - state.count);
        return {
            allowed: remaining > 0,
            remaining,
            resetTime: this.getResetTimeFormatted()
        };
    }

    static incrementUsage() {
        const state = this.getState();
        const today = new Date().toISOString().split('T')[0];

        if (state.lastResetDate !== today) {
            state.lastResetDate = today;
            state.count = 1;
        } else {
            state.count += 1;
        }

        localStorage.setItem(QUOTA_KEY, JSON.stringify(state));
    }

    private static getState(): QuotaState {
        try {
            const raw = localStorage.getItem(QUOTA_KEY);
            if (raw) return JSON.parse(raw);
        } catch (e) {
            // Ignore parse error
        }
        return { count: 0, lastResetDate: new Date().toISOString().split('T')[0] };
    }

    private static resetQuota() {
        const newState: QuotaState = { count: 0, lastResetDate: new Date().toISOString().split('T')[0] };
        localStorage.setItem(QUOTA_KEY, JSON.stringify(newState));
    }

    private static getResetTimeFormatted(): string {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(0, 0, 0, 0);

        const now = new Date();
        const diffMs = tomorrow.getTime() - now.getTime();

        const hours = Math.floor(diffMs / (1000 * 60 * 60));
        const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

        return `${hours} giờ ${minutes} phút`;
    }
}
