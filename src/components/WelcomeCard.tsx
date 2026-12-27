import { useState } from "react";
import { Link } from "react-router-dom";
import Button from "./ui/Button";
import Card from "./ui/Card";

const STORAGE_KEY = "chasely_welcome_dismissed";

const readDismissed = () => {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
};

const steps = [
  {
    title: "Add a client",
    text: "Add their name and, if you have it, their WhatsApp number.",
    to: "/clients",
    action: "Add a client",
  },
  {
    title: "Add a project",
    text: "Enter the price and the day the client should pay you.",
    to: "/projects",
    action: "Add a project",
  },
  {
    title: "Let Chasely remind you",
    text: "Pick a follow-up date for each client. Every morning this page shows who to contact and who owes you money.",
    to: "/clients",
    action: "Set follow-up dates",
  },
];

/** Short first-run guide. Only shown to users with no clients and no projects, and it can be dismissed. */
const WelcomeCard = ({ show }: { show: boolean }) => {
  const [dismissed, setDismissed] = useState(readDismissed);

  if (!show || dismissed) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Storage can be blocked. The card is hidden for this visit anyway.
    }
  };

  return (
    <Card className="p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Welcome to Chasely</h2>
          <p className="mt-1 text-sm text-[rgb(var(--text-2))]">
            Get set up in three steps. It takes about two minutes.
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={dismiss}>
          Got it
        </Button>
      </div>
      <ol className="mt-5 grid gap-3 md:grid-cols-3">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className="flex flex-col rounded-2xl border border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-2))] p-4"
          >
            <span className="grid h-7 w-7 place-items-center rounded-full bg-[rgb(var(--brand-2))] text-sm font-semibold text-white">
              {index + 1}
            </span>
            <p className="mt-3 text-sm font-semibold">{step.title}</p>
            <p className="mt-1 flex-1 text-sm text-[rgb(var(--text-2))]">{step.text}</p>
            <Link
              to={step.to}
              className="mt-3 text-sm font-medium text-[rgb(var(--brand-2))] hover:underline"
            >
              {step.action}
            </Link>
          </li>
        ))}
      </ol>
    </Card>
  );
};

export default WelcomeCard;
