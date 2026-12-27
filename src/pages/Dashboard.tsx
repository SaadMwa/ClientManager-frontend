import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowDownTrayIcon,
  BanknotesIcon,
  ChartBarIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";
import API from "../api/axios";
import Layout from "../components/Layout";
import WelcomeCard from "../components/WelcomeCard";
import FollowUpCard from "../components/FollowUpCard";
import PaymentsCard from "../components/PaymentsCard";
import InsightsCard from "../components/InsightsCard";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import Skeleton from "../components/ui/Skeleton";
import { formatCompactCurrency, formatCurrency } from "../utils/formatters";

interface RevenueRow {
  _id: { year: number; month: number };
  revenue: number;
}

interface Stats {
  totalClients: number;
  recentClients: number;
}

const Dashboard = () => {
  const revenueQuery = useQuery({
    queryKey: ["analytics", "revenue"],
    queryFn: async () => (await API.get("/analytics/revenue")).data as RevenueRow[],
  });

  const projectsQuery = useQuery({
    queryKey: ["projects"],
    queryFn: async () => (await API.get("/projects")).data as { _id: string }[],
  });

  const statsQuery = useQuery({
    queryKey: ["clients", "stats"],
    queryFn: async () => (await API.get("/clients/stats")).data as Stats,
  });

  const series = useMemo(() => {
    const rows = revenueQuery.data ?? [];
    return rows
      .map((item) => {
        const date = new Date(item._id.year, item._id.month - 1, 1);
        return {
          sortKey: date.getTime(),
          month: date.toLocaleString("en-US", { month: "short" }),
          label: date.toLocaleString("en-US", { month: "short", year: "2-digit" }),
          revenue: item.revenue,
        };
      })
      .sort((a, b) => a.sortKey - b.sortKey);
  }, [revenueQuery.data]);

  const totalRevenue = series.reduce((sum, item) => sum + item.revenue, 0);
  const averageRevenue = series.length ? totalRevenue / series.length : 0;

  const exportChart = () => {
    const svg = document.querySelector("#dashboard-revenue svg");
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "revenue-chart.svg";
    link.click();
    URL.revokeObjectURL(url);
  };

  const isLoading = revenueQuery.isLoading || projectsQuery.isLoading || statsQuery.isLoading;
  const chartStroke = "rgb(var(--brand-2))";
  const axisColor = "rgb(var(--text-2))";
  const gridColor = "rgba(148,163,184,0.25)";
  const tooltipStyle = {
    background: "rgb(var(--surface-1))",
    border: "1px solid rgb(var(--stroke-1))",
    borderRadius: 8,
    color: "rgb(var(--text-1))",
  };
  const lastUpdatedAt = Math.max(
    revenueQuery.dataUpdatedAt,
    projectsQuery.dataUpdatedAt,
    statsQuery.dataUpdatedAt
  );
  const lastUpdated = lastUpdatedAt > 0 ? new Date(lastUpdatedAt) : null;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[rgb(var(--text-2))]">Overview</p>
            <h1 className="text-3xl font-semibold">Dashboard</h1>
            <p className="mt-1 text-sm text-[rgb(var(--text-2))]">
              Last updated: {lastUpdated ? lastUpdated.toLocaleString() : "Not refreshed yet"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              onClick={async () => {
                await Promise.all([revenueQuery.refetch(), projectsQuery.refetch(), statsQuery.refetch()]);
              }}
            >
              Refresh
            </Button>
            <Button variant="outline" onClick={exportChart}>
              <ArrowDownTrayIcon className="h-4 w-4" />
              Export chart
            </Button>
          </div>
        </div>

        <WelcomeCard show={!isLoading && (projectsQuery.data?.length ?? 0) === 0 && (statsQuery.data?.totalClients ?? 0) === 0} />

        <div className="grid gap-4 lg:grid-cols-2">
          <FollowUpCard />
          <PaymentsCard />
        </div>

        <InsightsCard />

        <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, idx) => <Skeleton key={idx} className="h-28 w-full" />)
          ) : (
            <>
              <Card className="p-4 md:p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-[rgb(var(--text-2))]">Total revenue</p>
                <p className="mt-3 text-2xl font-semibold">{formatCurrency(totalRevenue)}</p>
                <BanknotesIcon className="mt-3 h-5 w-5 text-[rgb(var(--brand-2))]" />
              </Card>
              <Card className="p-4 md:p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-[rgb(var(--text-2))]">Average month</p>
                <p className="mt-3 text-2xl font-semibold">{formatCurrency(averageRevenue)}</p>
                <ChartBarIcon className="mt-3 h-5 w-5 text-[rgb(var(--brand-2))]" />
              </Card>
              <Card className="p-4 md:p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-[rgb(var(--text-2))]">Projects</p>
                <p className="mt-3 text-2xl font-semibold">{projectsQuery.data?.length ?? 0}</p>
                <ChartBarIcon className="mt-3 h-5 w-5 text-[rgb(var(--brand-2))]" />
              </Card>
              <Card className="p-4 md:p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-[rgb(var(--text-2))]">Clients</p>
                <p className="mt-3 text-2xl font-semibold">{statsQuery.data?.totalClients ?? 0}</p>
                <UserGroupIcon className="mt-3 h-5 w-5 text-[rgb(var(--brand-2))]" />
              </Card>
            </>
          )}
        </div>

        <Card className="p-6">
          <p className="text-sm font-semibold text-[rgb(var(--text-1))]">Revenue trend</p>
          <p className="text-xs text-[rgb(var(--text-2))]">Simple month-by-month performance for freelancer billing.</p>

          <div id="dashboard-revenue" className="mt-5 h-72">
            {revenueQuery.isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : !series.length ? (
              <EmptyState title="No revenue yet" description="Mark a few projects complete to populate this chart." />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={series}>
                  <defs>
                    <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={chartStroke} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={chartStroke} stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="4 6" stroke={gridColor} />
                  <XAxis dataKey="month" tick={{ fill: axisColor }} axisLine={{ stroke: axisColor }} />
                  <YAxis
                    tick={{ fill: axisColor }}
                    axisLine={{ stroke: axisColor }}
                    tickFormatter={(value) => formatCompactCurrency(Number(value))}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: number) => formatCurrency(value)}
                    labelFormatter={(label) => `Month: ${label}`}
                  />
                  <Area type="monotone" dataKey="revenue" stroke={chartStroke} fill="url(#rev)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default Dashboard;
