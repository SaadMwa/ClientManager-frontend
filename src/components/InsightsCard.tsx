import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { CheckCircleIcon, ExclamationTriangleIcon, InformationCircleIcon, LightBulbIcon } from "@heroicons/react/24/outline";
import API from "../api/axios";
import Card from "./ui/Card";
import Skeleton from "./ui/Skeleton";
import { todayLocalString } from "../utils/payment";

interface Insight {
  id: string;
  type: "success" | "warning" | "info";
  message: string;
  action: string | null;
}

const iconFor = {
  warning: <ExclamationTriangleIcon className="h-5 w-5 shrink-0 text-amber-500" />,
  info: <InformationCircleIcon className="h-5 w-5 shrink-0 text-[rgb(var(--brand-2))]" />,
  success: <CheckCircleIcon className="h-5 w-5 shrink-0 text-emerald-500" />,
};

const InsightsCard = () => {
  const insightsQuery = useQuery({
    queryKey: ["insights"],
    queryFn: async () => (await API.get("/insights", { params: { today: todayLocalString() } })).data as Insight[],
  });
  const insights = insightsQuery.data ?? [];

  return (
    <Card className="p-6">
      <div className="flex items-center gap-2">
        <LightBulbIcon className="h-5 w-5 text-[rgb(var(--brand-2))]" />
        <p className="text-sm font-semibold text-[rgb(var(--text-1))]">Smart tips</p>
      </div>
      <p className="mt-1 text-xs text-[rgb(var(--text-2))]">
        Based on your logged hours, estimates and payments.
      </p>

      <div className="mt-4 space-y-2">
        {insightsQuery.isLoading ? (
          <Skeleton className="h-16 w-full" />
        ) : insightsQuery.isError ? (
          <p className="text-sm text-[rgb(var(--danger))]">Could not load tips.</p>
        ) : insights.length === 0 ? (
          <p className="text-sm text-[rgb(var(--text-2))]">
            No tips yet. Log time on your projects and tips about your rate and scope will show up here.
          </p>
        ) : (
          insights.map((insight) => (
            <div
              key={insight.id}
              className="flex items-start gap-3 rounded-xl border border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-2))] px-3 py-3 text-sm"
            >
              {iconFor[insight.type]}
              <p className="flex-1 text-[rgb(var(--text-1))]">{insight.message}</p>
              {insight.action && (
                <Link to={insight.action} className="shrink-0 text-xs font-medium text-[rgb(var(--brand-2))] hover:underline">
                  Open
                </Link>
              )}
            </div>
          ))
        )}
      </div>
    </Card>
  );
};

export default InsightsCard;
