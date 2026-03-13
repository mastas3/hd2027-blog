export const SITE_TITLE = 'HD2027 — Human Design Daily';
export const SITE_DESCRIPTION = 'Daily Human Design transits, gate analyses, and cosmic intelligence. Understand the energies shaping your day through the lens of Human Design.';
export const SITE_URL = 'https://hd2027.pages.dev';
export const TELEGRAM_CHANNEL = 'https://t.me/hd2027215';

export const CATEGORIES = {
	'gate-of-day': { label: 'Gate of the Day', color: '#a78bfa' },
	'transit': { label: 'Daily Transit', color: '#6366f1' },
	'article': { label: 'Deep Dive', color: '#ec4899' },
	'weekly': { label: 'Weekly Forecast', color: '#14b8a6' },
	'event-analysis': { label: 'Event Analysis', color: '#f59e0b' },
	'lead-magnet': { label: 'Free Guide', color: '#22c55e' },
} as const;

export type Category = keyof typeof CATEGORIES;
