import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { BellAlertIcon, ChatBubbleLeftRightIcon, CheckIcon, ClockIcon } from "@heroicons/react/24/outline";
import API from "../api/axios";
import Badge from "./ui/Badge";
import Button from "./ui/Button";
import Card from "./ui/Card";
import EmptyState from "./ui/EmptyState";
import Skeleton from "./ui/Skeleton";
import { endOfTodayISO, getFollowUpBadge } from "../utils/followUp";
import { getWhatsAppLink } from "../utils/whatsapp";

interface FollowUpClient {
  _id: string;
  name: string;
  email?: string;
  whatsappNumber?: string;
  nextFollowUpAt?: string | null;
  lastContactedAt?: string | null;
}

const FollowUpCard = () => {
  const queryClient = useQueryClient();

  const followUpsQuery = useQuery({
    queryKey: ["clients", "follow-ups"],
    queryFn: async () =>
      (await API.get("/clients/follow-ups", { params: { until: endOfTodayISO() } })).data as FollowUpClient[],
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["clients"] });
  };

  // "Done": contacted now, remind again in N days
  const contactedMutation = useMutation({
    mutationFn: async ({ id, days }: { id: string; days: number }) =>
      (await API.post(`/clients/${id}/contacted`, { followUpInDays: days })).data,
    onSuccess: (_data, vars) => {
      toast.success(vars.days ? `Done. Reminder set for ${vars.days} days from now.` : "Done. No reminder set.");
      refresh();
    },
    onError: () => toast.error("Could not update this client"),
  });

  // "Snooze": push the reminder out without marking the client as contacted
  const snoozeMutation = useMutation({
    mutationFn: async ({ id, days }: { id: string; days: number }) => {
      const next = new Date();
      next.setDate(next.getDate() + days);
      next.setHours(9, 0, 0, 0);
      return (await API.patch(`/clients/${id}/follow-up`, { nextFollowUpAt: next.toISOString() })).data;
    },
    onSuccess: (_data, vars) => {
      toast.success(`Snoozed for ${vars.days} days`);
      refresh();
    },
    onError: () => toast.error("Could not snooze this reminder"),
  });

  const busy = contactedMutation.isPending || snoozeMutation.isPending;
  const clients = followUpsQuery.data ?? [];

  return (
    <Card className="p-6">
      <div className="flex items-center gap-2">
        <BellAlertIcon className="h-5 w-5 text-[rgb(var(--brand-2))]" />
        <p className="text-sm font-semibold text-[rgb(var(--text-1))]">Contact today</p>
        {clients.length > 0 && <Badge tone="warning">{clients.length}</Badge>}
      </div>
      <p className="mt-1 text-xs text-[rgb(var(--text-2))]">Clients you planned to follow up with, including overdue ones.</p>

      <div className="mt-4 space-y-3">
        {followUpsQuery.isLoading ? (
          <Skeleton className="h-16 w-full" />
        ) : followUpsQuery.isError ? (
          <p className="text-sm text-[rgb(var(--danger))]">Could not load follow-ups.</p>
        ) : clients.length === 0 ? (
          <EmptyState
            title="Nobody to contact today"
            description="Set a follow-up date on a client from the Clients page and it will show up here."
          />
        ) : (
          clients.map((client) => {
            const badge = getFollowUpBadge(client.nextFollowUpAt);
            return (
              <div
                key={client._id}
                className="space-y-3 rounded-2xl border border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-2))] px-4 py-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[rgb(var(--text-1))]">{client.name}</p>
                    <p className="truncate text-xs text-[rgb(var(--text-2))]">{client.email || "No email on file"}</p>
                  </div>
                  <Badge tone={badge.tone}>{badge.label}</Badge>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {client.whatsappNumber && (
                    <a
                      href={getWhatsAppLink(client.whatsappNumber)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open WhatsApp chat with ${client.name}`}
                      title="Open a WhatsApp chat with this client"
                      className="inline-flex h-9 items-center gap-1 rounded-lg px-2 text-sm font-medium text-[rgb(var(--success))] hover:bg-[rgb(var(--surface-1))]"
                    >
                      <ChatBubbleLeftRightIcon className="h-4 w-4" />
                      WhatsApp
                    </a>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={busy}
                    title="Not today. Remind me about this client again in 3 days."
                    onClick={() => snoozeMutation.mutate({ id: client._id, days: 3 })}
                  >
                    <ClockIcon className="h-4 w-4" />
                    Remind me in 3 days
                  </Button>
                  <Button
                    size="sm"
                    disabled={busy}
                    title="Use this after you have contacted them. Chasely will remind you again in 7 days."
                    onClick={() => contactedMutation.mutate({ id: client._id, days: 7 })}
                  >
                    <CheckIcon className="h-4 w-4" />
                    I contacted them
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
};

export default FollowUpCard;
