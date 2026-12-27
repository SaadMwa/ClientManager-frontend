import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  ArrowPathIcon,
  CheckCircleIcon,
  ClockIcon,
  ClipboardDocumentIcon,
  CurrencyDollarIcon,
  MagnifyingGlassIcon,
  PencilSquareIcon,
  PlusIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import API from "../api/axios";
import Layout from "../components/Layout";
import ActionMenu from "../components/ui/ActionMenu";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import EmptyState from "../components/ui/EmptyState";
import Input from "../components/ui/Input";
import Modal from "../components/ui/Modal";
import Select from "../components/ui/Select";
import Skeleton from "../components/ui/Skeleton";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { getDeadlineStatus, toDateInputValue } from "../utils/deadline";
import { getPaymentBadge, toPaymentDateInput, todayLocalString } from "../utils/payment";
import { formatCurrency } from "../utils/formatters";

interface Project {
  _id: string;
  name: string;
  clientId:
    | {
  _id: string;
  name: string;
      }
    | string
    | null;
  estimatedHours: number;
  agreedPrice: number;
  status: "active" | "completed";
  deadline?: string | null;
  paymentStatus?: "unpaid" | "paid";
  paymentDueDate?: string | null;
  loggedHours?: number;
  createdAt: string;
}

interface Client {
  _id: string;
  name: string;
}

interface ProjectFormValues {
  name: string;
  clientId: string;
  estimatedHours: number;
  agreedPrice: number;
  deadline: string;
  paymentDueDate: string;
}

const EMPTY_PROJECTS: Project[] = [];
const EMPTY_CLIENTS: Client[] = [];

const listVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: index * 0.04, duration: 0.35 },
  }),
  exit: { opacity: 0, y: 12, transition: { duration: 0.2 } },
};

const getProjectClientId = (project: Project) => {
  if (!project.clientId) return "";
  return typeof project.clientId === "string" ? project.clientId : project.clientId._id;
};

const getProjectClientName = (project: Project) => {
  if (!project.clientId || typeof project.clientId === "string") return "Deleted or unavailable client";
  return project.clientId.name;
};

const Projects = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [logProject, setLogProject] = useState<Project | null>(null);
  const [logHours, setLogHours] = useState("");
  const [logDate, setLogDate] = useState(todayLocalString());
  const [logNote, setLogNote] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);

  const form = useForm<ProjectFormValues>({
    defaultValues: {
      name: "",
      clientId: "",
      estimatedHours: 0,
      agreedPrice: 0,
      deadline: "",
      paymentDueDate: "",
    },
  });

  const projectsQuery = useQuery({
    queryKey: ["projects"],
    queryFn: async () => (await API.get("/projects")).data as Project[],
  });

  const clientsQuery = useQuery({
    queryKey: ["clients", { limit: 100 }],
    queryFn: async () => {
      const res = await API.get("/clients?limit=100");
      return (res.data.clients || res.data) as Client[];
    },
  });

  const invalidateProjectData = () => {
    queryClient.invalidateQueries({ queryKey: ["projects"] });
    queryClient.invalidateQueries({ queryKey: ["analytics"] });
    queryClient.invalidateQueries({ queryKey: ["insights"] });
  };

  const saveMutation = useMutation({
    mutationFn: async (payload: ProjectFormValues) => {
      if (editingProject) {
        return (await API.put(`/projects/${editingProject._id}`, payload)).data as Project;
      }
      return (await API.post("/projects", payload)).data as Project;
    },
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: ["projects"] });
      const previous = queryClient.getQueryData<Project[]>(["projects"]);

      if (editingProject && previous) {
        const selectedClient = clients.find((client) => client._id === payload.clientId);
        queryClient.setQueryData(
          ["projects"],
          previous.map((project) =>
            project._id === editingProject._id
              ? {
                  ...project,
                  ...payload,
                  clientId: selectedClient
                    ? { _id: selectedClient._id, name: selectedClient.name }
                    : project.clientId,
                }
              : project
          )
        );
      }
      return { previous };
    },
    onSuccess: (saved, payload) => {
      // Show a new project straight away. The slower refresh below then confirms it.
      if (!editingProject) {
        const selectedClient = clients.find((client) => client._id === payload.clientId);
        const shown = {
          ...saved,
          clientId: selectedClient ? { _id: selectedClient._id, name: selectedClient.name } : saved.clientId,
        } as Project;
        queryClient.setQueryData<Project[]>(["projects"], (current) => [
          shown,
          ...(current ?? []).filter((project) => project._id !== shown._id),
        ]);
      }
      toast.success(editingProject ? "Project updated" : "Project created");
      setIsFormOpen(false);
      setEditingProject(null);
      form.reset({ name: "", clientId: "", estimatedHours: 0, agreedPrice: 0, deadline: "", paymentDueDate: "" });
    },
    onSettled: () => {
      invalidateProjectData();
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["projects"], context.previous);
      }
      toast.error("Failed to save project");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => API.delete(`/projects/${id}`),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["projects"] });
      const previous = queryClient.getQueryData<Project[]>(["projects"]);
      if (previous) {
        queryClient.setQueryData(
          ["projects"],
          previous.filter((project) => project._id !== id)
        );
      }
      return { previous };
    },
    onSuccess: () => {
      toast.success("Project deleted");
    },
    onSettled: () => {
      invalidateProjectData();
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["projects"], context.previous);
      }
      toast.error("Failed to delete project");
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async (project: Project) => {
      const newStatus = project.status === "active" ? "completed" : "active";
      return (
        await API.put(`/projects/${project._id}`, {
          name: project.name,
          clientId: getProjectClientId(project),
          estimatedHours: project.estimatedHours,
          agreedPrice: project.agreedPrice,
          deadline: toDateInputValue(project.deadline),
          status: newStatus,
        })
      ).data as Project;
    },
    onMutate: async (project) => {
      await queryClient.cancelQueries({ queryKey: ["projects"] });
      const previous = queryClient.getQueryData<Project[]>(["projects"]);
      const newStatus = project.status === "active" ? "completed" : "active";
      if (previous) {
        queryClient.setQueryData(
          ["projects"],
          previous.map((item) =>
            item._id === project._id ? { ...item, status: newStatus } : item
          )
        );
      }
      return { previous };
    },
    onSuccess: () => {
      toast.success("Project status updated");
    },
    onSettled: () => {
      invalidateProjectData();
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["projects"], context.previous);
      }
      toast.error("Failed to update status");
    },
  });

  const paymentMutation = useMutation({
    mutationFn: async ({ id, paymentStatus }: { id: string; paymentStatus: "paid" | "unpaid" }) =>
      (await API.put(`/projects/${id}`, { paymentStatus })).data as Project,
    onSuccess: (_data, vars) => {
      toast.success(vars.paymentStatus === "paid" ? "Marked as paid" : "Marked as unpaid");
    },
    onSettled: () => {
      invalidateProjectData();
    },
    onError: () => toast.error("Could not update payment status"),
  });

  const logTimeMutation = useMutation({
    mutationFn: async (payload: { projectId: string; hoursWorked: number; date: string; description: string }) =>
      (await API.post("/timelogs", payload)).data,
    onSuccess: () => {
      toast.success("Time logged");
      setLogProject(null);
      setLogHours("");
      setLogNote("");
      invalidateProjectData();
    },
    onError: () => toast.error("Could not log time. Hours must be between 0 and 24."),
  });

  const openLogTime = (project: Project) => {
    setLogProject(project);
    setLogHours("");
    setLogNote("");
    setLogDate(todayLocalString());
  };

  const logHoursNumber = Number(logHours);
  const logHoursValid = logHours !== "" && Number.isFinite(logHoursNumber) && logHoursNumber > 0 && logHoursNumber <= 24;

  const copyReminder = async (project: Project) => {
    try {
      const res = await API.get(`/projects/${project._id}/payment-reminder`, {
        params: { today: todayLocalString() },
      });
      await navigator.clipboard.writeText((res.data as { message: string }).message);
      toast.success("Reminder copied. Paste it into WhatsApp or email.");
    } catch {
      toast.error("Could not create the reminder");
    }
  };

  const projects = projectsQuery.data ?? EMPTY_PROJECTS;
  const clients = clientsQuery.data ?? EMPTY_CLIENTS;

  const filteredProjects = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase();
    if (!term) return projects;
    return projects.filter(
      (project) =>
        project.name.toLowerCase().includes(term) ||
        getProjectClientName(project).toLowerCase().includes(term)
    );
  }, [projects, debouncedSearch]);

  const stats = useMemo(() => {
    const total = projects.length;
    const active = projects.filter((p) => p.status === "active").length;
    const completed = projects.filter((p) => p.status === "completed").length;
    return { total, active, completed };
  }, [projects]);

  const totals = useMemo(() => {
    const hours = projects.reduce((sum, p) => sum + (p.estimatedHours || 0), 0);
    const value = projects.reduce((sum, p) => sum + (p.agreedPrice || 0), 0);
    return { hours, value };
  }, [projects]);

  const openCreate = () => {
    setEditingProject(null);
    form.reset({ name: "", clientId: "", estimatedHours: 0, agreedPrice: 0, deadline: "", paymentDueDate: "" });
    setIsFormOpen(true);
  };

  const openEdit = (project: Project) => {
    setEditingProject(project);
    form.reset({
      name: project.name,
      clientId: getProjectClientId(project),
      estimatedHours: project.estimatedHours,
      agreedPrice: project.agreedPrice,
      deadline: toDateInputValue(project.deadline),
      paymentDueDate: toPaymentDateInput(project.paymentDueDate),
    });
    setIsFormOpen(true);
  };

  const requestDelete = (id: string) => {
    setPendingDeleteId(id);
    setConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (!pendingDeleteId) return;
    deleteMutation.mutate(pendingDeleteId);
    setConfirmOpen(false);
    setPendingDeleteId(null);
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[rgb(var(--text-2))]">
              Portfolio
            </p>
            <h1 className="text-3xl font-semibold">Projects</h1>
            <p className="mt-1 text-sm text-[rgb(var(--text-2))]">
              Track your delivery, budgets, and client momentum in one place.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="secondary" onClick={() => projectsQuery.refetch()}>
              <ArrowPathIcon className="h-4 w-4" />
              Refresh
            </Button>
            <Button onClick={openCreate}>
              <PlusIcon className="h-4 w-4" />
              New Project
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-5">
          {[
            { label: "total", value: stats.total },
            { label: "active", value: stats.active },
            { label: "completed", value: stats.completed },
          ].map((item) => (
            <Card key={item.label} className="p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-[rgb(var(--text-2))]">
                {item.label}
              </p>
              <p className="mt-3 text-2xl font-semibold">{item.value}</p>
            </Card>
          ))}
          <Card className="p-4">
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-[rgb(var(--text-2))]">
              Total hours
              <ClockIcon className="h-4 w-4 text-[rgb(var(--brand-2))]" />
            </div>
            <p className="mt-3 text-2xl font-semibold">{totals.hours}</p>
          </Card>
          <Card className="col-span-2 p-4 md:col-span-1">
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-[rgb(var(--text-2))]">
              Total value
              <CurrencyDollarIcon className="h-4 w-4 text-[rgb(var(--brand-2))]" />
            </div>
            <p className="mt-3 text-2xl font-semibold">
              {formatCurrency(totals.value)}
            </p>
          </Card>
        </div>

        <Card className="p-4 md:p-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1">
              <MagnifyingGlassIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgb(var(--text-2))]" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search projects or clients..."
                className="pl-10"
              />
            </div>
            <div className="flex items-center gap-2">
              <Badge tone="neutral">{filteredProjects.length} results</Badge>
              <Button
                variant={view === "grid" ? "primary" : "outline"}
                size="sm"
                onClick={() => setView("grid")}
              >
                Grid
              </Button>
              <Button
                variant={view === "list" ? "primary" : "outline"}
                size="sm"
                onClick={() => setView("list")}
              >
                List
              </Button>
            </div>
          </div>
        </Card>

        {projectsQuery.isLoading ? (
          <div className={view === "grid" ? "grid gap-4 md:grid-cols-2" : "space-y-3"}>
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-32 w-full" />
            ))}
          </div>
        ) : filteredProjects.length === 0 ? (
          <EmptyState
            title="No projects yet"
            description="Add a project with its price and the day the client should pay you. Chasely tracks your hours and warns you when a payment is late."
            action={<Button onClick={openCreate}>Create project</Button>}
          />
        ) : (
          <div className={view === "grid" ? "grid gap-4 md:grid-cols-2" : "space-y-3"}>
            <AnimatePresence>
              {filteredProjects.map((project, index) => {
                const deadline = getDeadlineStatus(project.deadline, project.status);
                const payment = getPaymentBadge(project.paymentStatus, project.paymentDueDate);
                const isPaid = project.paymentStatus === "paid";
                const logged = Math.round((project.loggedHours ?? 0) * 10) / 10;
                return (
                  <motion.div
                    key={project._id}
                    custom={index}
                    variants={listVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                  >
                    <Card className="flex h-full flex-col gap-4 p-4 transition hover:-translate-y-0.5 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-lg font-semibold">{project.name}</h3>
                        <p className="truncate text-sm text-[rgb(var(--text-2))]">
                          {getProjectClientName(project)}
                        </p>
                      </div>
                      <Badge tone={project.status === "completed" ? "success" : "warning"}>
                        {project.status}
                      </Badge>
                    </div>
                    <dl className="space-y-2 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <dt className="shrink-0 text-[rgb(var(--text-2))]">Agreed price</dt>
                        <dd className="font-semibold">{formatCurrency(project.agreedPrice)}</dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="shrink-0 text-[rgb(var(--text-2))]">Time logged</dt>
                        <dd className="flex flex-wrap items-center justify-end gap-2">
                          <span className="font-semibold">
                            {logged} / {project.estimatedHours} hrs
                          </span>
                          {logged > 0 && project.agreedPrice > 0 && (
                            <Badge tone="neutral">{formatCurrency(project.agreedPrice / logged)}/hr</Badge>
                          )}
                          {project.estimatedHours > 0 && logged > project.estimatedHours && (
                            <Badge tone="danger">Over estimate</Badge>
                          )}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="shrink-0 text-[rgb(var(--text-2))]">Payment</dt>
                        <dd className="flex flex-wrap items-center justify-end gap-2">
                          <span className="font-semibold">
                            {project.paymentDueDate
                              ? `Due ${new Date(project.paymentDueDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}`
                              : "No due date"}
                          </span>
                          <Badge tone={payment.tone}>{payment.label}</Badge>
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="shrink-0 text-[rgb(var(--text-2))]">Deadline</dt>
                        <dd className="flex flex-wrap items-center justify-end gap-2">
                          <span className="font-semibold">{deadline.dateLabel}</span>
                          <Badge tone={deadline.tone}>{deadline.label}</Badge>
                        </dd>
                      </div>
                    </dl>
                    <div className="mt-auto flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        title="Record the hours you worked on this project"
                        onClick={() => openLogTime(project)}
                      >
                        <ClockIcon className="h-4 w-4" />
                        Log time
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={paymentMutation.isPending}
                        title={isPaid ? "Undo: the client has not paid yet" : "The client has paid you for this project"}
                        onClick={() =>
                          paymentMutation.mutate({ id: project._id, paymentStatus: isPaid ? "unpaid" : "paid" })
                        }
                      >
                        <CurrencyDollarIcon className="h-4 w-4" />
                        {isPaid ? "Mark as unpaid" : "Mark as paid"}
                      </Button>
                      <div className="ml-auto">
                        <ActionMenu
                          items={[
                            {
                              label: project.status === "active" ? "Mark complete" : "Reopen",
                              icon: CheckCircleIcon,
                              onClick: () => toggleMutation.mutate(project),
                            },
                            ...(isPaid
                              ? []
                              : [{ label: "Copy reminder for client", icon: ClipboardDocumentIcon, onClick: () => copyReminder(project) }]),
                            { label: "Edit project", icon: PencilSquareIcon, onClick: () => openEdit(project) },
                            { label: "Delete project", icon: TrashIcon, onClick: () => requestDelete(project._id), danger: true },
                          ]}
                        />
                      </div>
                    </div>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      <Modal
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingProject ? "Edit project" : "Create project"}
      >
        <form
          onSubmit={form.handleSubmit((values) => saveMutation.mutate(values))}
          className="space-y-4"
        >
          <div className="space-y-2">
            <label htmlFor="project-client" className="text-xs font-semibold uppercase tracking-[0.2em] text-[rgb(var(--text-2))]">
              Client
            </label>
            <Select id="project-client" {...form.register("clientId", { required: true })}>
              <option value="">Select client</option>
              {clients.map((client) => (
                <option key={client._id} value={client._id}>
                  {client.name}
                </option>
              ))}
            </Select>
            {form.formState.errors.clientId && (
              <p className="text-xs text-[rgb(var(--danger))]">Choose a client for this project.</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="project-name" className="text-xs font-semibold uppercase tracking-[0.2em] text-[rgb(var(--text-2))]">
              Project name
            </label>
            <Input
              id="project-name"
              {...form.register("name", { required: true })}
              placeholder="Revamp onboarding flow"
            />
            {form.formState.errors.name && (
              <p className="text-xs text-[rgb(var(--danger))]">Project name is required.</p>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="project-hours" className="text-xs font-semibold uppercase tracking-[0.2em] text-[rgb(var(--text-2))]">
                Estimated hours
              </label>
              <Input
                id="project-hours"
                type="number"
                min={0}
                step={0.5}
                {...form.register("estimatedHours", { valueAsNumber: true })}
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="project-price" className="text-xs font-semibold uppercase tracking-[0.2em] text-[rgb(var(--text-2))]">
                Agreed price
              </label>
              <Input
                id="project-price"
                type="number"
                min={0}
                {...form.register("agreedPrice", { valueAsNumber: true })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="project-deadline" className="text-xs font-semibold uppercase tracking-[0.2em] text-[rgb(var(--text-2))]">
              Deadline
            </label>
            <Input id="project-deadline" type="date" {...form.register("deadline")} />
            <p className="text-xs text-[rgb(var(--text-2))]">
              Optional, but useful for spotting overdue work.
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="project-payment-due" className="text-xs font-semibold uppercase tracking-[0.2em] text-[rgb(var(--text-2))]">
              Payment due date
            </label>
            <Input id="project-payment-due" type="date" {...form.register("paymentDueDate")} />
            <p className="text-xs text-[rgb(var(--text-2))]">
              When the client should pay. Used for overdue flags and reminders.
            </p>
          </div>

          <div className="flex items-center justify-between pt-4">
            <p className="text-xs text-[rgb(var(--text-2))]">
              Keep pricing and hours aligned for accurate analytics.
            </p>
            <div className="flex gap-3">
              <Button variant="ghost" type="button" onClick={() => setIsFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? "Saving..." : "Save project"}
              </Button>
            </div>
          </div>
        </form>
      </Modal>

      <Modal
        open={logProject !== null}
        onClose={() => setLogProject(null)}
        title={logProject ? `Log time: ${logProject.name}` : "Log time"}
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!logProject || !logHoursValid) return;
            logTimeMutation.mutate({
              projectId: logProject._id,
              hoursWorked: logHoursNumber,
              date: logDate,
              description: logNote.trim(),
            });
          }}
          className="space-y-4"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="log-hours" className="text-xs font-semibold uppercase tracking-[0.2em] text-[rgb(var(--text-2))]">
                Hours worked
              </label>
              <Input
                id="log-hours"
                type="number"
                min={0.25}
                max={24}
                step={0.25}
                value={logHours}
                onChange={(event) => setLogHours(event.target.value)}
                placeholder="2.5"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="log-date" className="text-xs font-semibold uppercase tracking-[0.2em] text-[rgb(var(--text-2))]">
                Date
              </label>
              <Input id="log-date" type="date" value={logDate} onChange={(event) => setLogDate(event.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <label htmlFor="log-note" className="text-xs font-semibold uppercase tracking-[0.2em] text-[rgb(var(--text-2))]">
              Note (optional)
            </label>
            <Input id="log-note" value={logNote} onChange={(event) => setLogNote(event.target.value)} placeholder="What did you work on?" />
          </div>
          {logHours !== "" && !logHoursValid && (
            <p className="text-xs text-[rgb(var(--danger))]">Enter hours above 0 and up to 24.</p>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" type="button" onClick={() => setLogProject(null)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!logHoursValid || !logDate || logTimeMutation.isPending}>
              {logTimeMutation.isPending ? "Saving..." : "Log time"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete project"
        description="This action cannot be undone. The project, its pricing, and status history will be removed."
        confirmLabel="Delete project"
        onClose={() => setConfirmOpen(false)}
        onConfirm={confirmDelete}
      />
    </Layout>
  );
};

export default Projects;
