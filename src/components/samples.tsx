import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Monitor, Smartphone, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { previewImage, samples, type Sample } from "@/samples/catalogue";

type Device = "desktop" | "phone";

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

function DemoFrame({ title, url, device }: { title: string; url: string; device: Device }) {
  const container = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const viewportWidth = device === "phone" ? 390 : 1200;
  const scale = size.width / viewportWidth || 1;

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
      <iframe
        title={`${title} website preview`}
        src={url}
        referrerPolicy="no-referrer"
        style={{
          width: viewportWidth,
          height: size.height ? size.height / scale : device === "phone" ? 640 : 775,
          transform: `scale(${scale})`,
        }}
      />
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
        <h2 id={`${sample.id}-preview-title`}>{sample.title}</h2>
        <p>{sample.name} · Interactive design sample</p>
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
            <DemoFrame title={sample.name} url={`/samples/${sample.id}`} device={device} />
          </div>
          <a className="inline-link" href={`/samples/${sample.id}`} target="_blank" rel="noopener noreferrer">
            Open full demo
          </a>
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
                <dt>What you can try</dt><dd>{sample.features}</dd>
              </dl>
            </div>
            <div className="sample-info-face" aria-hidden={!technical}>
              <h3>Technical details</h3>
              <dl>
                <dt>Stack</dt><dd>React and TypeScript, built with Vite.</dd>
                <dt>Hosting</dt><dd>Part of the Cloudflare Workers portfolio site.</dd>
                <dt>Build decisions</dt><dd>{sample.build}</dd>
              </dl>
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
  const [prepared, setPrepared] = useState(false);
  const trigger = useRef<HTMLDivElement>(null);
  const modal = useRef<HTMLDialogElement>(null);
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

  useEffect(() => {
    if (prepared) return;
    const card = trigger.current;
    if (!card) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setPrepared(true);
    }, { rootMargin: "350px" });

    const watchCard = () => observer.observe(card);
    if (document.readyState === "complete") watchCard();
    else window.addEventListener("load", watchCard, { once: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("load", watchCard);
    };
  }, [prepared]);

  useLayoutEffect(() => {
    const host = modal.current;
    if (!host) return;
    if (!open) {
      if (host.open) host.close();
      return;
    }

    host.showModal();
    const origin = flipOrigin.current;
    flipOrigin.current = null;
    if (origin && dialog.current) {
      dialogTurn.current = dialog.current.animate(dialogFrames(origin, dialog.current, cardAngle.current), turnIntoView);
      if (backdrop.current) backdropFade.current = backdrop.current.animate(backdropFrames, turnIntoView);
    }
  }, [open]);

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
    setPrepared(true);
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

  return (
    <>
      <div className="sample-card" ref={trigger} onPointerEnter={() => setPrepared(true)} onFocus={() => setPrepared(true)}>
        <img className="sample-thumbnail" src={previewImage(sample)} alt="" width={1200} height={615} />
        <div className="sample-card-copy">
          <div>
            <h3>{sample.title}</h3>
            <p>{sample.description}</p>
          </div>
          <span className="sample-card-icon"><Monitor size={20} aria-hidden="true" /></span>
        </div>
        <button
            className="sample-card-trigger"
            type="button"
            aria-label={`Preview ${sample.name}, ${sample.title}`}
            aria-haspopup="dialog"
            onClick={() => changeOpen(true)}
            onKeyDown={(event) => {
              if (event.key === "Escape" && frontTurn.current && !open) changeOpen(false);
            }}
          />
      </div>
      {prepared && (
        <dialog
          ref={modal}
          className="sample-preview-host"
          aria-labelledby={`${sample.id}-preview-title`}
          onCancel={(event) => { event.preventDefault(); closeDialog(); }}
        >
          <div className="sample-preview-backdrop" ref={backdrop} onClick={closeDialog} />
          <div className="site-dialog sample-dialog" ref={dialog}>
            <SampleDialog sample={sample} />
            <Button className="sample-preview-close" variant="ghost" size="icon" aria-label="Close preview" onClick={closeDialog}><X /></Button>
          </div>
        </dialog>
      )}
    </>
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
