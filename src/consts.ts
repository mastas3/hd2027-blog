export const SITE_TITLE = 'HD2027 — Human Design Daily';
export const SITE_DESCRIPTION = 'Daily Human Design transits, gate analyses, and cosmic intelligence. Understand the energies shaping your day through the lens of Human Design.';
export const SITE_URL = 'https://hd2027.pages.dev';
export const TELEGRAM_CHANNEL = 'https://t.me/hd2027215';

export const CATEGORIES = {
	'gate-of-day': { label: 'Gate of the Day', color: '#d4a853' },
	'transit': { label: 'Daily Transit', color: '#e87f5f' },
	'article': { label: 'Deep Dive', color: '#c97bb2' },
	'weekly': { label: 'Weekly Forecast', color: '#5ea8a0' },
	'event-analysis': { label: 'Event Analysis', color: '#d4783a' },
	'lead-magnet': { label: 'Free Guide', color: '#7eb878' },
} as const;

export type Category = keyof typeof CATEGORIES;
