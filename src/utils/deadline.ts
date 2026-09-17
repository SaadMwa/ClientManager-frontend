export type DeadlineStatus = {
  label: "No deadline" | "Upcoming" | "Due soon" | "Due today" | "Overdue" | "Completed";
  tone: "success" | "warning" | "neutral" | "danger";
  dateLabel: string;
};

const toLocalDate = (value: string) => {
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
};

const startOfToday = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};

export const toDateInputValue = (value?: string | null) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
};

export const getDeadlineStatus = (
  deadline: string | null | undefined,
  status: "active" | "completed"
): DeadlineStatus => {
  if (status === "completed") {
    return { label: "Completed", tone: "success", dateLabel: "Done" };
  }

  if (!deadline) {
    return { label: "No deadline", tone: "neutral", dateLabel: "Optional" };
  }

  const date = toLocalDate(deadline);
  if (!date) {
    return { label: "No deadline", tone: "neutral", dateLabel: "Optional" };
  }

  const today = startOfToday();
  const daysAway = Math.round((date.getTime() - today.getTime()) / 86_400_000);
  const dateLabel = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  if (daysAway < 0) return { label: "Overdue", tone: "danger", dateLabel };
  if (daysAway === 0) return { label: "Due today", tone: "warning", dateLabel };
  if (daysAway <= 7) return { label: "Due soon", tone: "warning", dateLabel };
  return { label: "Upcoming", tone: "neutral", dateLabel };
};
