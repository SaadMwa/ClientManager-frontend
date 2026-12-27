import { useState } from "react";
import type { FormEvent } from "react";
import { StarIcon } from "@heroicons/react/24/solid";
import toast from "react-hot-toast";
import Modal from "./ui/Modal";
import Button from "./ui/Button";
import Input from "./ui/Input";
import { cn } from "../utils/cn";
import { WEB3FORMS_KEY } from "../utils/feedback";


const MAX_MESSAGE = 2000;

interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
}

const FeedbackModal = ({ open, onClose }: FeedbackModalProps) => {
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [rating, setRating] = useState(0);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!WEB3FORMS_KEY || sending) return;

    const trimmed = message.trim();
    if (trimmed.length < 3) {
      toast.error("Please write a few words first.");
      return;
    }

    // The honeypot field is hidden from people. Bots tend to fill it in.
    const honeypot = (event.currentTarget.elements.namedItem("botcheck") as HTMLInputElement | null)?.checked;
    if (honeypot) return;

    setSending(true);
    try {
      // Plain fetch on purpose: the app's axios client sends cookies and a CSRF header,
      // and none of that should go to a third-party service.
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: "Chasely feedback",
          from_name: "Chasely feedback form",
          message: trimmed,
          rating: rating > 0 ? `${rating} / 5` : "not given",
          page: window.location.pathname,
          ...(email.trim() ? { email: email.trim() } : {}),
        }),
      });
      const result = (await response.json()) as { success?: boolean };
      if (!response.ok || !result.success) throw new Error("Request failed");

      toast.success("Thank you! Your feedback was sent.");
      setMessage("");
      setEmail("");
      setRating(0);
      onClose();
    } catch {
      toast.error("Could not send your feedback. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Send feedback" panelClassName="max-w-lg">
      <p className="mt-1 text-sm text-[rgb(var(--text-2))]">
        Chasely is new. Tell us what is confusing, what is missing, or what you liked.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <p className="text-sm font-medium text-[rgb(var(--text-2))]">How is it so far? (optional)</p>
          <div className="mt-1 flex gap-1" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={rating === value}
                aria-label={`${value} out of 5`}
                onClick={() => setRating(rating === value ? 0 : value)}
                className="rounded p-0.5"
              >
                <StarIcon
                  className={cn(
                    "h-7 w-7 transition",
                    value <= rating ? "text-amber-400" : "text-[rgb(var(--stroke-1))]"
                  )}
                />
              </button>
            ))}
          </div>
        </div>

        <label className="block space-y-1 text-sm font-medium text-[rgb(var(--text-2))]">
          Your feedback
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            maxLength={MAX_MESSAGE}
            rows={5}
            required
            placeholder="What would make Chasely better for you?"
            className="w-full resize-y rounded-xl border border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-1))] px-4 py-3 text-sm text-[rgb(var(--text-1))] placeholder:text-[rgb(var(--text-2))] shadow-sm outline-none transition focus:border-[rgb(var(--brand-2))] focus:ring-2 focus:ring-[rgba(79,70,229,0.2)]"
          />
        </label>

        <label className="block space-y-1 text-sm font-medium text-[rgb(var(--text-2))]">
          Email (optional, only if you want a reply)
          <Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
        </label>

        <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" className="hidden" />

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={sending}>
            {sending ? "Sending..." : "Send feedback"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default FeedbackModal;
