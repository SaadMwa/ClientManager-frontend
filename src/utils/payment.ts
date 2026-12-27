// Payment tracker helpers (calendar days in the user's local time).

export type PaymentBadge = {
  label: string;
  tone: "success" | "warning" | "neutral" | "danger";
  overdue: boolean;
};

const pad = (n: number) => String(n).padStart(2, "0");

/** Today as "YYYY-MM-DD" in local time. The server uses it to count days overdue. */
export const todayLocalString = () => {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

// Payment due dates are stored as calendar days (UTC midnight), so read them back as UTC days.
export const toPaymentDateInput = (value?: string | null) => {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
};

const daysBetween = (fromDay: string, toDay: string) =>
  Math.round((Date.parse(`${toDay}T00:00:00Z`) - Date.parse(`${fromDay}T00:00:00Z`)) / 86_400_000);

export const getPaymentBadge = (
  status: "paid" | "unpaid" | undefined,
  dueDate: string | null | undefined
): PaymentBadge => {
  if (status === "paid") return { label: "Paid", tone: "success", overdue: false };
  const due = toPaymentDateInput(dueDate);
  if (!due) return { label: "Unpaid", tone: "neutral", overdue: false };
  const late = daysBetween(due, todayLocalString());
  if (late > 0) return { label: `${late} ${late === 1 ? "day" : "days"} overdue`, tone: "danger", overdue: true };
  if (late === 0) return { label: "Due today", tone: "warning", overdue: false };
  if (late === -1) return { label: "Due tomorrow", tone: "warning", overdue: false };
  return { label: `Due in ${Math.abs(late)} days`, tone: "neutral", overdue: false };
};
