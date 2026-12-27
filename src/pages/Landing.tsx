import { Link } from "react-router-dom";
import { CheckIcon, ChevronRightIcon, XMarkIcon } from "@heroicons/react/24/outline";
import Logo from "../components/Logo";

const primaryButton =
  "inline-flex h-12 items-center justify-center rounded-xl bg-[rgb(var(--brand-2))] px-6 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--brand-2))] focus-visible:ring-offset-2";
const secondaryButton =
  "inline-flex h-12 items-center justify-center rounded-xl border border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-1))] px-6 text-sm font-semibold text-[rgb(var(--text-1))] transition hover:bg-[rgb(var(--surface-2))]";

const problems = [
  {
    title: "You forget to follow up",
    text: "A client goes quiet, you get busy, and a month later the work is gone.",
  },
  {
    title: "Payments arrive late",
    text: "Asking for money feels awkward, so you wait. The wait costs you cash flow.",
  },
  {
    title: "Projects run over",
    text: "You quoted 20 hours, spent 27, and never noticed until it was finished.",
  },
];

const steps = [
  { title: "Add your clients and projects", text: "Name, price, and the day each payment is due." },
  { title: "Log your hours and set follow-up dates", text: "It takes a few seconds per entry." },
  { title: "Open Chasely each morning", text: "It shows who to contact and who owes you money." },
];

const features = [
  {
    title: "A daily 'contact today' list",
    text: "Pick a follow-up date for each client. When the day comes, they appear on your dashboard.",
    points: ["Open a WhatsApp chat in one tap", "Remind me in 3 days, or mark them as contacted", "Overdue follow-ups stay at the top"],
    image: "/landing/follow-ups.jpg",
    width: 729,
    height: 399,
    alt: "The Contact today card, showing a client with a 1 day overdue badge",
  },
  {
    title: "Know who owes you money",
    text: "Set the day each payment is due. Chasely shows what is outstanding and what is overdue.",
    points: ["Overdue amounts at a glance", "A polite reminder message, ready to copy", "Mark a project as paid in one click"],
    image: "/landing/payments.jpg",
    width: 729,
    height: 399,
    alt: "The Payments to collect card, showing $900 overdue",
  },
  {
    title: "Catch projects that run over",
    text: "Log your hours. Chasely compares them with your estimate and shows what you really earn per hour.",
    points: ["Warning when hours go over the estimate", "Your real hourly rate for each project", "Smart tips on the dashboard"],
    image: "/landing/project.jpg",
    width: 729,
    height: 420,
    alt: "A project card showing 27 of 20 hours logged and an over estimate badge",
  },
];

const comparison = {
  big: ["Contracts, proposals and e-signatures", "Invoicing, bookkeeping and tax tools", "Team seats and many integrations", "A lot to learn before it helps you"],
  chasely: ["Who to contact today", "Who owes you money", "Which projects are running over", "Useful from your first client"],
};

const faqs = [
  {
    q: "How is Chasely different from HoneyBook or Bonsai?",
    a: "Those are big all-in-one tools for contracts, invoices and more. Chasely does one job: it tells you every day who to contact and who owes you money. It does not create contracts or invoices.",
  },
  {
    q: "Is Chasely free?",
    a: "Yes. It is free while we are testing it with freelancers. We want to learn what is missing before we decide anything else.",
  },
  {
    q: "Does Chasely message my clients for me?",
    a: "No. It reminds you, and it gives you a message to copy or a WhatsApp link. You always send it yourself.",
  },
  {
    q: "Can I take payments through it?",
    a: "Not yet. Chasely tracks what you are owed and what is overdue. You still get paid the way you do today.",
  },
  {
    q: "It is an early version. What if something is missing?",
    a: "Tell us. Your feedback decides what we build next.",
  },
];

/** A real screenshot of the app with sample data, shown in a simple browser frame. */
const ProductPreview = () => (
  <figure className="w-full">
    <div className="overflow-hidden rounded-2xl border border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-1))] shadow-[0_30px_80px_-30px_rgba(79,70,229,0.45)]">
      <div className="flex items-center gap-1.5 border-b border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-2))] px-4 py-2.5" aria-hidden="true">
        <span className="h-2.5 w-2.5 rounded-full bg-[rgb(var(--stroke-1))]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[rgb(var(--stroke-1))]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[rgb(var(--stroke-1))]" />
      </div>
      <img
        src="/landing/dashboard.jpg"
        width={2049}
        height={1290}
        alt="The Chasely dashboard with a Contact today list, payments to collect and smart tips"
        className="block h-auto w-full"
      />
    </div>
    <figcaption className="mt-3 text-center text-xs text-[rgb(var(--text-2))]">Sample data</figcaption>
  </figure>
);

const Landing = () => (
  <div className="min-h-screen">
    <header className="sticky top-0 z-30 border-b border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-0))]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" aria-label="Chasely home">
          <Logo />
        </Link>
        <nav className="flex items-center gap-2">
          <Link
            to="/login"
            className="inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium text-[rgb(var(--text-1))] transition hover:bg-[rgb(var(--surface-2))]"
          >
            Log in
          </Link>
          <Link
            to="/register"
            className="inline-flex h-10 items-center rounded-lg bg-[rgb(var(--brand-2))] px-4 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Sign up
          </Link>
        </nav>
      </div>
    </header>

    <main>
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_at_top,rgba(79,70,229,0.18),transparent_65%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-6xl px-4 pb-6 pt-14 text-center md:pt-20">
          <p className="inline-block rounded-full border border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-1))] px-3 py-1 text-xs font-medium text-[rgb(var(--brand-2))]">
            For freelancers
          </p>
          <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
            Know who to chase today, and who owes you money.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-[rgb(var(--text-2))]">
            Chasely keeps your client follow-ups, project hours and unpaid work in one simple place, so nothing slips
            through while you get on with the work.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/register" className={primaryButton}>
              Create your free account
            </Link>
            <Link to="/login" className={secondaryButton}>
              Log in
            </Link>
          </div>
          <p className="mt-3 text-sm text-[rgb(var(--text-2))]">Free while we test it. No card needed.</p>
        </div>
        <div className="relative mx-auto max-w-5xl px-4 pb-12 pt-6">
          <ProductPreview />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Sound familiar?</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {problems.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-1))] p-5"
            >
              <p className="font-semibold">{item.title}</p>
              <p className="mt-2 text-sm text-[rgb(var(--text-2))]">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">How it works</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="rounded-2xl border border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-1))] p-5"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-[rgb(var(--brand-2))] text-sm font-semibold text-white">
                {index + 1}
              </span>
              <p className="mt-3 font-semibold">{step.title}</p>
              <p className="mt-2 text-sm text-[rgb(var(--text-2))]">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl space-y-16 px-4 py-12">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">What you get</h2>
        {features.map((item, index) => (
          <div key={item.title} className="grid items-center gap-8 md:grid-cols-2">
            <div className={index % 2 === 1 ? "md:order-2" : ""}>
              <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">{item.title}</h3>
              <p className="mt-3 text-[rgb(var(--text-2))]">{item.text}</p>
              <ul className="mt-5 space-y-2">
                {item.points.map((point) => (
                  <li key={point} className="flex items-start gap-2 text-sm">
                    <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-[rgb(var(--success))]" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
            <div className={index % 2 === 1 ? "md:order-1" : ""}>
              <div className="overflow-hidden rounded-2xl border border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-1))] shadow-[var(--shadow-1)]">
                <img
                  src={item.image}
                  width={item.width}
                  height={item.height}
                  alt={item.alt}
                  className="block h-auto w-full"
                />
              </div>
            </div>
          </div>
        ))}
        <div className="text-center">
          <Link to="/register" className={primaryButton}>
            Try it free
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">One job, done well</h2>
        <p className="mt-2 text-[rgb(var(--text-2))]">
          Big all-in-one tools can do a lot. Chasely does less on purpose, so it is quick to learn and easy to check every morning.
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-1))] p-5">
            <p className="font-semibold text-[rgb(var(--text-2))]">Big all-in-one tools</p>
            <ul className="mt-4 space-y-2">
              {comparison.big.map((point) => (
                <li key={point} className="flex items-start gap-2 text-sm text-[rgb(var(--text-2))]">
                  <XMarkIcon className="mt-0.5 h-4 w-4 shrink-0" />
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border-2 border-[rgb(var(--brand-2))] bg-[rgb(var(--surface-1))] p-5">
            <p className="font-semibold text-[rgb(var(--brand-2))]">Chasely</p>
            <ul className="mt-4 space-y-2">
              {comparison.chasely.map((point) => (
                <li key={point} className="flex items-start gap-2 text-sm">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-[rgb(var(--success))]" />
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-12">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Questions</h2>
        <div className="mt-6 space-y-3">
          {faqs.map((item) => (
            <details
              key={item.q}
              className="group rounded-2xl border border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-1))] p-4"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium">
                {item.q}
                <ChevronRightIcon className="h-4 w-4 shrink-0 text-[rgb(var(--text-2))] transition group-open:rotate-90" />
              </summary>
              <p className="mt-3 text-sm text-[rgb(var(--text-2))]">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="rounded-3xl bg-[rgb(var(--brand-2))] px-6 py-12 text-center text-white">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Stop chasing in your head. Let Chasely remember.
          </h2>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/register"
              className="inline-flex h-12 items-center justify-center rounded-xl bg-white px-6 text-sm font-semibold text-[rgb(55,48,163)] transition hover:opacity-90"
            >
              Create your free account
            </Link>
            <Link
              to="/login"
              className="inline-flex h-12 items-center justify-center rounded-xl border border-white/40 px-6 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Log in
            </Link>
          </div>
        </div>
      </section>
    </main>

    <footer className="px-4 py-8 text-center text-xs text-[rgb(var(--text-2))]">
      Copyright {new Date().getFullYear()} Chasely.
    </footer>
  </div>
);

export default Landing;
