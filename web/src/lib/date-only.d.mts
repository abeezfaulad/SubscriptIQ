export function todayDateOnly(now?: Date): string;
export function addDaysToDateOnly(value: string, days: number): string;
export function daysBetweenDateOnly(startDate: string, targetDate: string): number | null;
export function formatDateOnly(value: string, locale?: string): string | null;
export function dateOnlyDisplayParts(value: string, locale?: string): { day: number; month: string } | null;
