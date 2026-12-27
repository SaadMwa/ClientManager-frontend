import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";
import Button from "./ui/Button";
import Logo from "./Logo";
import SidebarContent from "./SidebarContent";
import { useAuth } from "../Context/useAuth";

const Layout = ({ children }: { children: React.ReactNode }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex min-h-screen max-w-[1440px] gap-6 px-4 py-5">
        <aside className="hidden w-64 flex-shrink-0 lg:block">
          <div className="sticky top-5 h-[calc(100vh-2.5rem)] rounded-3xl border border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-1))] p-5 shadow-[var(--shadow-1)]">
            <SidebarContent onLogout={handleLogout} />
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <header className="flex items-center justify-between rounded-3xl border border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-1))] px-5 py-3 shadow-[var(--shadow-1)] lg:hidden">
            <Logo />
            <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
              <Bars3Icon className="h-6 w-6" />
            </Button>
          </header>

          <main className="rounded-3xl border border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-1))] p-6 shadow-[var(--shadow-1)] lg:p-8">
            {children}
          </main>
        </div>
      </div>

      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
          >
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              onClick={(event) => event.stopPropagation()}
              className="relative h-full w-72 bg-[rgb(var(--surface-1))] p-6 shadow-xl"
            >
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-3 top-3"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close menu"
              >
                <XMarkIcon className="h-5 w-5" />
              </Button>
              <SidebarContent onNavigate={() => setSidebarOpen(false)} onLogout={handleLogout} />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
      <footer className="px-4 pb-6 text-center text-xs text-[rgb(var(--text-2))]">
        Copyright {new Date().getFullYear()} Chasely.
      </footer>
    </div>
  );
};

export default Layout;
