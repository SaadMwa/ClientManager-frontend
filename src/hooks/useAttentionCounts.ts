import { useQuery } from "@tanstack/react-query";
import API from "../api/axios";
import { endOfTodayISO } from "../utils/followUp";
import { getPaymentBadge } from "../utils/payment";

interface PaymentProject {
  agreedPrice: number;
  paymentStatus?: "paid" | "unpaid";
  paymentDueDate?: string | null;
}

/**
 * Counts for the sidebar badges. These use the same query keys as the dashboard cards,
 * so React Query shares one request between them.
 */
export const useAttentionCounts = () => {
  const followUps = useQuery({
    queryKey: ["clients", "follow-ups"],
    queryFn: async () => (await API.get("/clients/follow-ups", { params: { until: endOfTodayISO() } })).data as unknown[],
  });
  const projects = useQuery({
    queryKey: ["projects"],
    queryFn: async () => (await API.get("/projects")).data as PaymentProject[],
  });

  const overduePayments = (projects.data ?? []).filter(
    (project) =>
      project.paymentStatus !== "paid" &&
      project.agreedPrice > 0 &&
      getPaymentBadge(project.paymentStatus, project.paymentDueDate).overdue
  ).length;

  return { followUps: followUps.data?.length ?? 0, overduePayments };
};
