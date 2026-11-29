import { useEffect, useRef, useState, type FormEvent } from "react";
import { CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export const contactEmail = "hello@jongreen.dev";

type Turnstile = {
  ready: (callback: () => void) => void;
  render: (element: HTMLElement, options: {
    sitekey: string;
    action: string;
    theme: "light";
    size: "compact" | "flexible";
    appearance: "interaction-only";
    retry: "never";
    callback: (token: string) => void;
    "error-callback": () => void;
    "expired-callback": () => void;
    "timeout-callback": () => void;
  }) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

let turnstileLoader: Promise<Turnstile> | undefined;

function loadTurnstile() {
  if (turnstileLoader) return turnstileLoader;
  if (window.turnstile) return Promise.resolve(window.turnstile);

  turnstileLoader = new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement("script");
    const fail = () => {
      window.clearTimeout(timeout);
      script.remove();
      reject(new Error("Security check failed to load."));
    };
    const timeout = window.setTimeout(fail, 15_000);

    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = () => {
      const api = window.turnstile;
      if (!api) {
        fail();
        return;
      }
      api.ready(() => {
        window.clearTimeout(timeout);
        resolve(api);
      });
    };
    script.onerror = fail;
    document.head.append(script);
  }).catch((error: unknown) => {
    turnstileLoader = undefined;
    throw error;
  });
  return turnstileLoader;
}

const blank = { name: "", business: "", email: "", website: "", message: "" };
const passwordManagerHints = {
  "data-1p-ignore": "",
  "data-bwignore": "true",
  "data-form-type": "other",
};

export function ContactDialog({ open, onOpenChange, onCloseAutoFocus }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCloseAutoFocus: (event: Event) => void;
}) {
  const [draft, setDraft] = useState(blank);
  const [token, setToken] = useState("");
  const [challenge, setChallenge] = useState<"loading" | "ready" | "failed">("loading");
  const [challengeAttempt, setChallengeAttempt] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const widgetContainer = useRef<HTMLDivElement>(null);
  const widget = useRef<{ api: Turnstile; id: string } | null>(null);
  const submissionId = useRef<string | null>(null);
  const submittingRequest = useRef(false);
  const confirmation = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || sent) return;
    const controller = new AbortController();
    setChallenge("loading");
    setToken("");

    async function showChallenge() {
      try {
        const response = await fetch("/api/enquiries/config", { signal: controller.signal });
        if (!response.ok) throw new Error("Security check unavailable.");
        const config: { siteKey?: string } = await response.json();
        if (!config.siteKey) throw new Error("Security check unavailable.");
        if (controller.signal.aborted) return;
        const api = await loadTurnstile();
        if (!widgetContainer.current || controller.signal.aborted) return;

        const fail = () => {
          if (controller.signal.aborted) return;
          setToken("");
          setChallenge("failed");
        };
        const id = api.render(widgetContainer.current, {
          sitekey: config.siteKey,
          action: "enquiry",
          theme: "light",
          size: window.matchMedia("(max-width: 420px)").matches ? "compact" : "flexible",
          appearance: "interaction-only",
          retry: "never",
          callback: (value) => {
            if (!controller.signal.aborted) {
              setToken(value);
              setChallenge("ready");
            }
          },
          "expired-callback": () => {
            if (!controller.signal.aborted) {
              setToken("");
              setChallenge("loading");
            }
          },
          "error-callback": fail,
          "timeout-callback": fail,
        });
        widget.current = { api, id };
      } catch {
        if (!controller.signal.aborted) setChallenge("failed");
      }
    }

    void showChallenge();
    return () => {
      controller.abort();
      widget.current?.api.remove(widget.current.id);
      widget.current = null;
    };
  }, [open, sent, challengeAttempt]);

  useEffect(() => {
    if (open && sent) confirmation.current?.focus();
  }, [open, sent]);

  function update(field: keyof typeof blank, value: string) {
    submissionId.current = null;
    setDraft((current) => ({ ...current, [field]: value }));
    setError("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || submittingRequest.current) return;

    submittingRequest.current = true;
    setSubmitting(true);
    setError("");
    const id = submissionId.current ?? crypto.randomUUID();
    submissionId.current = id;

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...draft, id, token }),
        signal: AbortSignal.timeout(20_000),
      });
      const result: { sent?: boolean; error?: string } = await response.json();
      if (!response.ok || result.sent !== true) {
        throw new Error(result.error || "I couldn’t confirm that your enquiry was sent. Please try again.");
      }
      submissionId.current = null;
      setDraft(blank);
      setSent(true);
    } catch (cause) {
      setError(cause instanceof Error && cause.name === "Error" ? cause.message :
        "I couldn’t confirm that your enquiry was sent. Please try again.");
      setToken("");
      setChallenge("loading");
      if (widget.current) widget.current.api.reset(widget.current.id);
    } finally {
      submittingRequest.current = false;
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => {
      if (!next) {
        setSent(false);
        setToken("");
      }
      onOpenChange(next);
    }}>
      <DialogContent className="site-dialog contact-dialog" onCloseAutoFocus={onCloseAutoFocus}>
        <header className="dialog-heading">
          <DialogTitle>Get in touch</DialogTitle>
          <DialogDescription>Tell me a little about the website you have in mind.</DialogDescription>
        </header>
        {sent ? (
          <div className="contact-success" ref={confirmation} tabIndex={-1}>
            <CircleCheck size={28} aria-hidden="true" />
            <h3>Thanks for getting in touch.</h3>
            <p>I’ve received your enquiry and I’ll reply by email.</p>
            <DialogClose asChild><Button className="site-button" type="button">Done</Button></DialogClose>
          </div>
        ) : (
          <form className="contact-form" autoComplete="off" onSubmit={submit} aria-busy={submitting}>
            <fieldset disabled={submitting}>
              <div className="contact-fields">
                <label>Your name
                  <Input {...passwordManagerHints} required name="name" maxLength={120} value={draft.name} onChange={(event) => update("name", event.target.value)} />
                </label>
                <label>Business name
                  <Input {...passwordManagerHints} required name="business" maxLength={200} value={draft.business} onChange={(event) => update("business", event.target.value)} />
                </label>
                <label>Email address
                  <Input {...passwordManagerHints} required type="email" name="email" maxLength={254} value={draft.email} onChange={(event) => update("email", event.target.value)} />
                </label>
                <label><span>Existing website <span className="field-note">(optional)</span></span>
                  <Input {...passwordManagerHints} type="url" name="website" placeholder="https://…" maxLength={2000} value={draft.website} onChange={(event) => update("website", event.target.value)} />
                </label>
              </div>
              <label>What would you like to build or change?
                <Textarea {...passwordManagerHints} required name="message" rows={4} maxLength={4000} value={draft.message} onChange={(event) => update("message", event.target.value)} />
              </label>
            </fieldset>
            <p className="field-note">I’ll use these details to reply to your enquiry.</p>
            <div ref={widgetContainer} />
            {challenge === "loading" && <p className="field-note" role="status">Preparing the security check…</p>}
            {challenge === "failed" && (
              <p className="form-message" role="status">
                The security check is temporarily unavailable.{" "}
                <button className="inline-link" type="button" onClick={() => setChallengeAttempt((attempt) => attempt + 1)}>Try again</button>
              </p>
            )}
            {error && <p className="form-message" role="alert">{error}</p>}
            <div className="contact-dialog-actions">
              <Button className="site-button" type="submit" disabled={!token || submitting}>
                {submitting ? "Sending…" : "Send enquiry"}
              </Button>
              <a className="inline-link" href={`mailto:${contactEmail}`}>{contactEmail}</a>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
