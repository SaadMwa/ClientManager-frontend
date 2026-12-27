// Helpers for client follow-up reminders (all dates use the user's local time).

export type FollowUpBadge = {
  label: string;
  tone: "success" | "warning" | "neutral" | "danger";
};

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

/** End of the user's local day, sent to the server so "today" matches the user's timezone. */
export const endOfTodayISO = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999).toISOString();
};

/** ISO date -> "YYYY-MM-DD" in local time, for <input type="date">. */
export const toLocalDateInput = (value?: string | null) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
};

/** "YYYY-MM-DD" -> ISO string at 9:00 local time, or null to clear. */
export const fromLocalDateInput = (value: string) => {
  if (!value) return null;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day, 9, 0, 0).toISOString();
};

export const getFollowUpBadge = (value?: string | null): FollowUpBadge => {
  if (!value) return { label: "No follow-up", tone: "neutral" };
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return { label: "No follow-up", tone: "neutral" };

  const days = Math.round((startOfDay(date).getTime() - startOfDay(new Date()).getTime()) / 86_400_000);
  if (days < 0) return { label: `${Math.abs(days)} ${Math.abs(days) === 1 ? "day" : "days"} overdue`, tone: "danger" };
  if (days === 0) return { label: "Contact today", tone: "warning" };
  if (days === 1) return { label: "Tomorrow", tone: "neutral" };
  return { label: `In ${days} days`, tone: "neutral" };
};
