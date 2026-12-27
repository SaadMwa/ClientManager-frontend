import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  ArrowRightOnRectangleIcon,
  ChartBarIcon,
  ChatBubbleLeftEllipsisIcon,
  ComputerDesktopIcon,
  Cog6ToothIcon,
  FolderOpenIcon,
  MoonIcon,
  Squares2X2Icon,
  SunIcon,
} from "@heroicons/react/24/outline";
import Logo from "./Logo";
import FeedbackModal from "./FeedbackModal";
import { feedbackEnabled } from "../utils/feedback";
import { cn } from "../utils/cn";
import { useAuth } from "../Context/useAuth";
import { useTheme } from "../Context/useTheme";
import { useAttentionCounts } from "../hooks/useAttentionCounts";
import type { ThemePreference } from "../Context/themeCore";

interface SidebarContentProps {
  onNavigate?: () => void;
  onLogout: () => void;
}

const themeOptions: { value: ThemePreference; label: string; icon: typeof SunIcon }[] = [
  { value: "light", label: "Light", icon: SunIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
  { value: "system", label: "Match my device", icon: ComputerDesktopIcon },
];

const SidebarContent = ({ onNavigate, onLogout }: SidebarContentProps) => {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const counts = useAttentionCounts();
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  const navItems = [
    { label: "Dashboard", to: "/dashboard", icon: Squares2X2Icon, count: 0, hint: "" },
    { label: "Projects", to: "/projects", icon: FolderOpenIcon, count: counts.overduePayments, hint: "overdue payments" },
    { label: "Clients", to: "/clients", icon: ChartBarIcon, count: counts.followUps, hint: "follow-ups due" },
    { label: "Settings", to: "/settings", icon: Cog6ToothIcon, count: 0, hint: "" },
  ];

  const email = user?.email ?? "";

  return (
    <div className="flex h-full flex-col">
      <Logo className="px-1" />

      <nav className="mt-8 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition",
                  isActive
                    ? "bg-[rgba(79,70,229,0.14)] text-[rgb(var(--brand-1))]"
                    : "text-[rgb(var(--text-2))] hover:bg-[rgb(var(--surface-2))] hover:text-[rgb(var(--text-1))]"
                )
              }
            >
              <Icon className="h-5 w-5" />
              {item.label}
              {item.count > 0 && (
                <span
                  className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-[rgb(var(--danger))] px-1.5 text-[11px] font-semibold text-white"
                  aria-label={`${item.count} ${item.hint}`}
                  title={`${item.count} ${item.hint}`}
                >
                  {item.count > 9 ? "9+" : item.count}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-auto space-y-3 pt-6">
        {feedbackEnabled && (
          <button
            type="button"
            onClick={() => setFeedbackOpen(true)}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[rgb(var(--text-2))] transition hover:bg-[rgb(var(--surface-2))] hover:text-[rgb(var(--text-1))]"
          >
            <ChatBubbleLeftEllipsisIcon className="h-5 w-5" />
            Send feedback
          </button>
        )}
        <div
          role="group"
          aria-label="Theme"
          className="flex gap-1 rounded-xl border border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-2))] p-1"
        >
          {themeOptions.map((option) => {
            const Icon = option.icon;
            const active = theme === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setTheme(option.value)}
                aria-label={option.label}
                aria-pressed={active}
                title={option.label}
                className={cn(
                  "flex h-8 flex-1 items-center justify-center rounded-lg transition",
                  active
                    ? "bg-[rgb(var(--surface-1))] text-[rgb(var(--text-1))] shadow-sm"
                    : "text-[rgb(var(--text-2))] hover:text-[rgb(var(--text-1))]"
                )}
              >
                <Icon className="h-4 w-4" />
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-[rgb(var(--stroke-1))] p-2">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[rgba(79,70,229,0.14)] text-sm font-semibold uppercase text-[rgb(var(--brand-1))]">
            {email.charAt(0) || "?"}
          </div>
          <p className="min-w-0 flex-1 truncate text-sm" title={email}>
            {email}
          </p>
          <button
            type="button"
            onClick={onLogout}
            aria-label="Log out"
            title="Log out"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[rgb(var(--text-2))] transition hover:bg-[rgb(var(--surface-2))] hover:text-[rgb(var(--danger))]"
          >
            <ArrowRightOnRectangleIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
    </div>
  );
};

export default SidebarContent;
