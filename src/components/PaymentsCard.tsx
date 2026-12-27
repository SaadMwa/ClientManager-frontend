import { useQuery } from "@tanstack/react-query";
import { BanknotesIcon } from "@heroicons/react/24/outline";
import { Link } from "react-router-dom";
import API from "../api/axios";
import Badge from "./ui/Badge";
import Card from "./ui/Card";
import Skeleton from "./ui/Skeleton";
import { formatCurrency } from "../utils/formatters";
import { getPaymentBadge } from "../utils/payment";

interface PaymentProject {
  _id: string;
  name: string;
  agreedPrice: number;
  paymentStatus?: "paid" | "unpaid";
  paymentDueDate?: string | null;
  clientId?: { name: string } | string | null;
}

const clientName = (project: PaymentProject) =>
  project.clientId && typeof project.clientId !== "string" ? project.clientId.name : "Unknown client";

const PaymentsCard = () => {
  const projectsQuery = useQuery({
    queryKey: ["projects"],
    queryFn: async () => (await API.get("/projects")).data as PaymentProject[],
  });

  const unpaid = (projectsQuery.data ?? []).filter(
    (project) => project.paymentStatus !== "paid" && project.agreedPrice > 0
  );
  const withBadges = unpaid.map((project) => ({
    project,
    badge: getPaymentBadge(project.paymentStatus, project.paymentDueDate),
  }));
  const overdue = withBadges.filter((item) => item.badge.overdue);
  const outstanding = unpaid.reduce((sum, project) => sum + project.agreedPrice, 0);
  const overdueTotal = overdue.reduce((sum, item) => sum + item.project.agreedPrice, 0);

  return (
    <Card className="p-6">
      <div className="flex items-center gap-2">
        <BanknotesIcon className="h-5 w-5 text-[rgb(var(--brand-2))]" />
        <p className="text-sm font-semibold text-[rgb(var(--text-1))]">Payments to collect</p>
        {overdue.length > 0 && <Badge tone="danger">{overdue.length} overdue</Badge>}
      </div>

      {projectsQuery.isLoading ? (
        <Skeleton className="mt-4 h-16 w-full" />
      ) : projectsQuery.isError ? (
        <p className="mt-4 text-sm text-[rgb(var(--danger))]">Could not load payments.</p>
      ) : unpaid.length === 0 ? (
        <p className="mt-4 text-sm text-[rgb(var(--text-2))]">
          {(projectsQuery.data?.length ?? 0) === 0
            ? "No payments to track yet. Add a project with a price and a payment due date."
            : "Nothing outstanding. Every project with a price is marked paid."}
        </p>
      ) : (
        <>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[rgb(var(--text-2))]">Outstanding</p>
              <p className="mt-1 text-2xl font-semibold">{formatCurrency(outstanding)}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[rgb(var(--text-2))]">Overdue</p>
              <p className="mt-1 text-2xl font-semibold">{formatCurrency(overdueTotal)}</p>
            </div>
          </div>
          {overdue.length > 0 && (
            <ul className="mt-4 space-y-2">
              {overdue.slice(0, 3).map(({ project, badge }) => (
                <li
                  key={project._id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-2))] px-3 py-2 text-sm"
                >
                  <span className="min-w-0 truncate">
                    {project.name} <span className="text-[rgb(var(--text-2))]">({clientName(project)})</span>
                  </span>
                  <Badge tone={badge.tone}>{badge.label}</Badge>
                </li>
              ))}
            </ul>
          )}
          <Link to="/projects" className="mt-4 inline-block text-sm font-medium text-[rgb(var(--brand-2))] hover:underline">
            Open projects to send reminders
          </Link>
        </>
      )}
    </Card>
  );
};

export default PaymentsCard;
