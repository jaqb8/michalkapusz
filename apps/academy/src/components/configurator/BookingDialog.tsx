import { useEffect, useRef, useState, type RefObject } from "react";
import { courtLabel, getFormat, type AudienceId, type Billing, type FormatId, type Quote } from "@kapusz/booking";
import { BookingForm } from "./BookingForm";
import { TrainingPreview } from "./TrainingPreview";

interface Props {
  open: boolean;
  onClose: () => void;
  originRef: RefObject<HTMLDivElement | null>;
  selection: { audience: AudienceId; format: FormatId; billing: Billing };
  summary: Quote;
}

interface Placement {
  dimension: "width" | "height";
  collapsed: number;
}

function placeDialog(dialog: HTMLDialogElement, origin: HTMLElement | null) {
  const source = origin?.getBoundingClientRect();
  const visible = source && source.bottom > 0 && source.top < window.innerHeight;
  const desktop = window.matchMedia("(min-width: 961px)").matches;

  dialog.dataset.direction = desktop ? "right" : "down";
  if (desktop) {
    const layout = origin?.closest(".cfg-layout")?.getBoundingClientRect();
    const width = Math.min(layout?.width ?? 1120, window.innerWidth - 24);
    const previewWidth = Math.min(source?.width ?? width / 2, width - 320);
    const height = Math.min(source?.height ?? 708, window.innerHeight - 24);
    const left = Math.max(12, Math.min(source?.left ?? (window.innerWidth - width) / 2, window.innerWidth - width - 12));
    const top = Math.max(12, Math.min(visible ? source.top : 60, window.innerHeight - height - 12));
    dialog.style.setProperty("--booking-top", `${top}px`);
    dialog.style.setProperty("--booking-left", `${left}px`);
    dialog.style.setProperty("--booking-width", `${width}px`);
    dialog.style.setProperty("--booking-height", `${height}px`);
    dialog.style.setProperty("--booking-preview-width", `${previewWidth}px`);
    dialog.style.setProperty("--booking-form-width", `${width - previewWidth}px`);
    dialog.style.setProperty("--booking-radius", "var(--k-radius-lg)");
    return { dimension: "width", collapsed: previewWidth } satisfies Placement;
  }

  const width = Math.min(visible ? source.width : 640, window.innerWidth - 24);
  const left = Math.max(12, Math.min(visible ? source.left : (window.innerWidth - width) / 2, window.innerWidth - width - 12));
  const top = Math.max(12, Math.min(visible ? source.top : 60, window.innerHeight - Math.min(360, window.innerHeight - 24)));
  dialog.style.setProperty("--booking-top", `${top}px`);
  dialog.style.setProperty("--booking-left", `${left}px`);
  dialog.style.setProperty("--booking-width", `${width}px`);
  dialog.style.removeProperty("--booking-height");
  dialog.style.setProperty("--booking-radius", "20px");
  return { dimension: "height", collapsed: Math.min(visible ? source.height : 156, 156, window.innerHeight - top - 12) } satisfies Placement;
}

function isBackdrop(event: { target: EventTarget; currentTarget: HTMLDialogElement; clientX: number; clientY: number }) {
  if (event.target !== event.currentTarget) return false;
  const rect = event.currentTarget.getBoundingClientRect();
  return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
}

export function BookingDialog({ open, onClose, originRef, selection, summary }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const animations = useRef<Animation[]>([]);
  const closing = useRef(false);
  const placement = useRef<Placement>({ dimension: "height", collapsed: 156 });
  const backdropDown = useRef(false);
  const [hasOpened, setHasOpened] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;
    setHasOpened(true);
    closing.current = false;
    delete dialog.dataset.closing;
    if (window.matchMedia("(min-width: 961px)").matches) {
      // Ustawiamy cały kort w widoku, zanim stanie się nieruchomą lewą częścią dialogu.
      originRef.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
    placement.current = placeDialog(dialog, originRef.current);
    dialog.showModal();
    closeRef.current?.focus({ preventScroll: true });
    dialog.scrollTop = 0;
    if (previewRef.current) previewRef.current.scrollTop = 0;
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
    // Blokada przewijania strony może zmienić pozycję przyklejonego podglądu.
    placement.current = placeDialog(dialog, originRef.current);

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dialog.dataset.animating = "true";
      const { dimension, collapsed } = placement.current;
      const expand = dialog.animate(
        [{ [dimension]: `${collapsed}px` }, { [dimension]: `${dialog.getBoundingClientRect()[dimension]}px` }],
        { duration: 420, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
      );
      animations.current.push(expand);
      expand.finished.then(() => { delete dialog.dataset.animating; }, () => undefined);
      if (bodyRef.current) {
        animations.current.push(
          bodyRef.current.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay: 120, fill: "backwards" }),
        );
      }
    }
    const resize = () => {
      if (closing.current) return;
      animations.current.forEach((animation) => animation.cancel());
      animations.current = [];
      delete dialog.dataset.animating;
      placement.current = placeDialog(dialog, originRef.current);
    };
    window.addEventListener("resize", resize);

    return () => {
      window.removeEventListener("resize", resize);
      animations.current.forEach((animation) => animation.cancel());
      animations.current = [];
      delete dialog.dataset.animating;
      if (dialog.open) dialog.close();
    };
  }, [open, originRef]);

  const close = () => {
    const dialog = dialogRef.current;
    if (!dialog?.open || closing.current) return;
    closing.current = true;
    dialog.scrollTop = 0;
    if (previewRef.current) previewRef.current.scrollTop = 0;
    const { dimension, collapsed } = placement.current;
    const from = dialog.getBoundingClientRect()[dimension];
    animations.current.forEach((animation) => animation.cancel());
    animations.current = [];

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dialog.close();
      return;
    }
    dialog.dataset.closing = "true";
    dialog.dataset.animating = "true";
    const collapse = dialog.animate(
      [{ [dimension]: `${from}px` }, { [dimension]: `${collapsed}px` }],
      { duration: 260, easing: "cubic-bezier(0.4, 0, 0.6, 1)", fill: "forwards" },
    );
    animations.current.push(collapse);
    if (bodyRef.current) {
      animations.current.push(bodyRef.current.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: "forwards" }));
    }
    collapse.finished.then(
      () => { if (dialog.open) dialog.close(); },
      () => undefined,
    );
  };

  return (
    <dialog
      id="zgloszenie"
      ref={dialogRef}
      className="booking-dialog"
      aria-label="Zostaw kontakt — zapis na trening"
      autoFocus
      onCancel={(event) => { event.preventDefault(); close(); }}
      onClose={(event) => { if (!event.currentTarget.open) onClose(); }}
      onPointerDown={(event) => { backdropDown.current = isBackdrop(event); }}
      onClick={(event) => {
        if (backdropDown.current && isBackdrop(event)) close();
        backdropDown.current = false;
      }}
    >
      <div ref={previewRef} className="cfg-panel booking-dialog-preview">
        <TrainingPreview summary={summary} court={courtLabel(getFormat(selection.format))} />
      </div>
      <div ref={bodyRef} className="booking-dialog-body">
        <div className="booking-dialog-tools">
          <button ref={closeRef} type="button" className="booking-dialog-close" aria-label="Zamknij formularz" onClick={close}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        {(open || hasOpened) && <BookingForm selection={selection} />}
      </div>
    </dialog>
  );
}
