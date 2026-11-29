import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Monitor, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type Device = "desktop" | "phone";

type Sample = {
  id: "home" | "studio" | "cafe" | "professional";
  title: string;
  description: string;
  visitorGoal: string;
  features: string;
  demoUrl?: string;
  technical?: { stack: string; hosting: string; build: string };
};

const turnAway = { duration: 130, easing: "ease-in", fill: "forwards" } as const;
const turnIntoView = { duration: 190, easing: "ease-out" } as const;
const turnOutOfView = { ...turnAway, duration: turnIntoView.duration };
const backdropFrames = [{ opacity: 0 }, { opacity: 1 }];

function canTurn(element: HTMLElement | null): element is HTMLElement {
  return Boolean(element && typeof element.animate === "function" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
}

function turnFrames(angle: number) {
  return [
    { transform: "perspective(1000px) rotateY(0deg)" },
    { transform: `perspective(1000px) rotateY(${angle}deg)` },
  ];
}

function reverseAnimation(animation: Animation) {
  animation.effect?.updateTiming({ fill: "both" });
  animation.reverse();
}

function dialogFrames(origin: DOMRect, panel: HTMLElement, cardAngle: number) {
  const destination = panel.getBoundingClientRect();
  const x = origin.left + origin.width / 2 - destination.left - destination.width / 2;
  const y = origin.top + origin.height / 2 - destination.top - destination.height / 2;
  const scaleX = origin.width / destination.width;
  const scaleY = origin.height / destination.height;

  return [
    { transform: `translate(${x}px, ${y}px) scale(${scaleX}, ${scaleY}) perspective(1000px) rotateY(${-cardAngle}deg)` },
    { transform: "translate(0, 0) scale(1, 1) perspective(1000px) rotateY(0deg)" },
  ];
}

const samples: Sample[] = [
  {
    id: "home",
    title: "Home improvement",
    description: "A website for a local team doing good work in people’s homes.",
    visitorGoal: "See work like theirs, check whether the team covers their area, and ask for a quote.",
    features: "Service pages, a project gallery, and a clear route to a quote.",
  },
  {
    id: "studio",
    title: "Independent studio",
    description: "A place for a small creative studio to show what it makes.",
    visitorGoal: "Get a feel for the studio’s style and find out how to work with them.",
    features: "A visual portfolio, an introduction to the studio, and a project enquiry.",
  },
  {
    id: "cafe",
    title: "Café or restaurant",
    description: "A friendly, practical site for somewhere worth stopping by.",
    visitorGoal: "Find the menu, opening hours, and directions without having to dig.",
    features: "An easy-to-read menu, opening hours, and information for visiting or booking.",
  },
  {
    id: "professional",
    title: "Local professional service",
    description: "A clear introduction to a local business built around trust.",
    visitorGoal: "Understand what help is available and feel comfortable making a first enquiry.",
    features: "Service explanations, a team introduction, and a simple contact path.",
  },
];

function SampleArtwork({ sample }: { sample: Sample }) {
  return (
    <div className={`sample-art sample-art--${sample.id}`} aria-hidden="true">
      <div className="art-window">
        <div className="art-toolbar"><i /><i /><i /></div>
        <div className="art-page">
          <div className="art-nav"><i /><span /><span /></div>
          <div className="art-layout">
            <div className="art-text"><i /><i /><span /></div>
            <div className="art-image"><i /><i /></div>
          </div>
          <div className="art-footer"><i /><i /><i /></div>
        </div>
      </div>
    </div>
  );
}

function DemoFrame({ title, url, device }: { title: string; url: string; device: Device }) {
  const container = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const viewportWidth = device === "phone" ? 390 : 1200;
  const scale = size.width / viewportWidth;

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={container} className="demo-viewport">
      {scale > 0 && (
        <iframe
          title={`${title} website preview`}
          src={url}
          referrerPolicy="no-referrer"
          style={{ width: viewportWidth, height: size.height / scale, transform: `scale(${scale})` }}
        />
      )}
    </div>
  );
}

function SampleDialog({ sample }: { sample: Sample }) {
  const [device, setDevice] = useState<Device>(() =>
    window.matchMedia("(max-width: 680px)").matches ? "phone" : "desktop",
  );
  const [technical, setTechnical] = useState(false);
  const info = useRef<HTMLDivElement>(null);
  const infoTurn = useRef<Animation | null>(null);

  useEffect(() => () => { infoTurn.current?.cancel(); }, []);

  useLayoutEffect(() => {
    const panel = info.current;
    const outgoing = infoTurn.current;
    if (!panel || !outgoing) return;

    outgoing.cancel();
    const incoming = panel.animate(turnFrames(technical ? -90 : 90).reverse(), turnIntoView);
    infoTurn.current = incoming;
    void incoming.finished.then(() => { infoTurn.current = null; }, () => undefined);
  }, [technical]);

  function selectInfo(next: boolean) {
    if (next === technical || infoTurn.current) return;

    const panel = info.current;
    if (!canTurn(panel)) {
      setTechnical(next);
      return;
    }

    const outgoing = panel.animate(turnFrames(technical ? -90 : 90), turnAway);
    infoTurn.current = outgoing;
    void outgoing.finished.then(() => { setTechnical(next); }, () => undefined);
  }

  return (
    <>
      <header className="dialog-heading">
        <DialogTitle>{sample.title}</DialogTitle>
        <DialogDescription>Design sample</DialogDescription>
      </header>
      <div className="sample-dialog-grid">
        <div className="device-area">
          <div className="sample-toggle" role="group" aria-label="Preview device">
            <Button type="button" variant="ghost" aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")}>
              <Monitor aria-hidden="true" /> Desktop
            </Button>
            <Button type="button" variant="ghost" aria-pressed={device === "phone"} onClick={() => setDevice("phone")}>
              <Smartphone aria-hidden="true" /> Phone
            </Button>
          </div>
          <div className={`device-frame device-frame--${device}`}>
            <div className="device-toolbar" aria-hidden="true"><i /><i /><i /></div>
            {sample.demoUrl ? (
              <DemoFrame title={sample.title} url={sample.demoUrl} device={device} />
            ) : (
              <div className="device-placeholder">
                <SampleArtwork sample={sample} />
                <p>Preview coming soon</p>
              </div>
            )}
          </div>
          {sample.demoUrl && (
            <a className="inline-link" href={sample.demoUrl} target="_blank" rel="noopener noreferrer">
              Open full demo
            </a>
          )}
        </div>
        <div className="sample-info-area">
          <div className="sample-toggle" role="group" aria-label="Sample information">
            <Button type="button" variant="ghost" aria-pressed={!technical} aria-controls={`${sample.id}-sample-info`} onClick={() => selectInfo(false)}>
              Overview
            </Button>
            <Button type="button" variant="ghost" aria-pressed={technical} aria-controls={`${sample.id}-sample-info`} onClick={() => selectInfo(true)}>
              Technical details
            </Button>
          </div>
          <div className="sample-info" id={`${sample.id}-sample-info`} ref={info} aria-live="polite">
            <div className="sample-info-face" aria-hidden={technical}>
              <h3>Overview</h3>
              <dl>
                <dt>The business</dt><dd>{sample.description}</dd>
                <dt>What visitors need</dt><dd>{sample.visitorGoal}</dd>
                <dt>What the site will show</dt><dd>{sample.features}</dd>
              </dl>
            </div>
            <div className="sample-info-face" aria-hidden={!technical}>
              <h3>Technical details</h3>
              {sample.technical ? (
                <dl>
                  <dt>Stack</dt><dd>{sample.technical.stack}</dd>
                  <dt>Hosting</dt><dd>{sample.technical.hosting}</dd>
                  <dt>Build decisions</dt><dd>{sample.technical.build}</dd>
                </dl>
              ) : (
                <p>I’ll add the stack, hosting, and build notes when this sample is ready.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function SampleCard({ sample, leftColumn, galleryBusy, setGalleryBusy }: {
  sample: Sample;
  leftColumn: boolean;
  galleryBusy: boolean;
  setGalleryBusy: (busy: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement | null>(null);
  const backdrop = useRef<HTMLDivElement | null>(null);
  const frontTurn = useRef<Animation | null>(null);
  const dialogTurn = useRef<Animation | null>(null);
  const backdropFade = useRef<Animation | null>(null);
  const flipOrigin = useRef<DOMRect | null>(null);
  const cardAngle = useRef(90);
  const closing = useRef(false);

  useEffect(() => () => {
    frontTurn.current?.cancel();
    dialogTurn.current?.cancel();
    backdropFade.current?.cancel();
  }, []);

  function resetCard() {
    frontTurn.current?.cancel();
    dialogTurn.current?.cancel();
    backdropFade.current?.cancel();
    frontTurn.current = null;
    dialogTurn.current = null;
    backdropFade.current = null;
    flipOrigin.current = null;
    closing.current = false;
    setOpen(false);
    setGalleryBusy(false);
  }

  function closeDialog() {
    if (closing.current) return;

    const card = trigger.current;
    const panel = dialog.current;
    if (!open || !card || !frontTurn.current || !canTurn(panel)) {
      resetCard();
      return;
    }

    closing.current = true;
    let turn = dialogTurn.current;
    if (turn?.playState === "running") {
      reverseAnimation(turn);
    } else {
      const edge = card.getBoundingClientRect();
      const width = card.offsetWidth;
      const height = card.offsetHeight;
      const origin = new DOMRect(
        edge.left + (edge.width - width) / 2,
        edge.top + (edge.height - height) / 2,
        width,
        height,
      );
      turn = panel.animate(dialogFrames(origin, panel, cardAngle.current).reverse(), turnOutOfView);
      dialogTurn.current = turn;
    }

    const fade = backdropFade.current;
    if (fade?.playState === "running") {
      reverseAnimation(fade);
    } else if (backdrop.current) {
      backdropFade.current = backdrop.current.animate([...backdropFrames].reverse(), turnOutOfView);
    }

    void Promise.all([turn.finished, backdropFade.current?.finished]).then(() => {
      setOpen(false);
      frontTurn.current?.cancel();
      const incoming = card.animate(turnFrames(cardAngle.current).reverse(), { ...turnIntoView, duration: turnAway.duration });
      frontTurn.current = incoming;
      void incoming.finished.then(resetCard, () => undefined);
    }, () => undefined);
  }

  function changeOpen(next: boolean) {
    if (!next) {
      closeDialog();
      return;
    }

    if (galleryBusy) return;
    setGalleryBusy(true);

    const card = trigger.current;
    if (!canTurn(card)) {
      setOpen(true);
      return;
    }

    cardAngle.current = leftColumn && !window.matchMedia("(max-width: 700px)").matches ? -90 : 90;
    flipOrigin.current = card.getBoundingClientRect();
    const turn = card.animate(turnFrames(cardAngle.current), turnAway);
    frontTurn.current = turn;
    void turn.finished.then(() => {
      if (frontTurn.current === turn) setOpen(true);
    }, () => undefined);
  }

  function revealDialog(panel: HTMLDivElement | null) {
    dialog.current = panel;
    const origin = flipOrigin.current;
    if (!panel || !origin) return;
    flipOrigin.current = null;

    dialogTurn.current = panel.animate(dialogFrames(origin, panel, cardAngle.current), turnIntoView);
  }

  function revealBackdrop(overlay: HTMLDivElement | null) {
    backdrop.current = overlay;
    if (overlay && frontTurn.current && !backdropFade.current) {
      backdropFade.current = overlay.animate(backdropFrames, turnIntoView);
    }
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <button
          ref={trigger}
          className="sample-card"
          type="button"
          aria-label={`Preview ${sample.title} design sample`}
          onKeyDown={(event) => {
            if (event.key === "Escape" && frontTurn.current && !open) changeOpen(false);
          }}
        >
          <SampleArtwork sample={sample} />
          <div className="sample-card-copy">
            <div>
              <h3>{sample.title}</h3>
              <p>{sample.description}</p>
            </div>
            <span className="sample-card-icon"><Monitor size={20} aria-hidden="true" /></span>
          </div>
        </button>
      </DialogTrigger>
      <DialogContent ref={revealDialog} overlayRef={revealBackdrop} className="site-dialog sample-dialog">
        <SampleDialog sample={sample} />
      </DialogContent>
    </Dialog>
  );
}

export function SampleGallery() {
  const [galleryBusy, setGalleryBusy] = useState(false);

  return (
    <div className="sample-grid">
      {samples.map((sample, index) => (
        <SampleCard
          key={sample.id}
          sample={sample}
          leftColumn={index % 2 === 0}
          galleryBusy={galleryBusy}
          setGalleryBusy={setGalleryBusy}
        />
      ))}
    </div>
  );
}
