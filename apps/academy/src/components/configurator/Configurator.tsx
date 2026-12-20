import { useRef, useState } from "react";
import {
  AUDIENCES,
  FORMATS,
  canBuyPack,
  courtLabel,
  getFormat,
  quote,
  type AudienceId,
  type Billing,
  type FormatId,
} from "@kapusz/booking";
import { BookingDialog } from "./BookingDialog";
import { TrainingPreview } from "./TrainingPreview";
import "./configurator.css";

const GLYPHS: Record<number, string> = { 1: "●", 2: "●●", 3: "●●●", 4: "●●●●" };

interface Props {
  phone: string;
}

export default function Configurator({ phone }: Props) {
  const [audience, setAudience] = useState<AudienceId>("adult");
  const [format, setFormat] = useState<FormatId>("group4");
  const [billing, setBilling] = useState<Billing>("single");
  const [formOpen, setFormOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const q = quote({ audience, format, billing });
  const selectedFormat = getFormat(format);
  const packAllowed = canBuyPack(format);

  const pickFormat = (id: FormatId) => {
    setFormat(id);
    if (!canBuyPack(id)) setBilling("single");
  };

  const openForm = () => setFormOpen(true);

  return (
    <div className="cfg">
      <p className="sr-only" role="status" aria-atomic="true">
        {q.title}. {q.price} {q.unit}. {q.note}
      </p>
      <div className="cfg-layout">
        <div ref={panelRef} className="cfg-panel">
          <TrainingPreview summary={q} court={courtLabel(selectedFormat)} />
          <button
            type="button"
            className="cfg-panel-open"
            onClick={openForm}
            aria-label={`Zarezerwuj trening: ${q.summary}`}
            aria-haspopup="dialog"
            aria-expanded={formOpen}
            aria-controls="zgloszenie"
          />
        </div>

        <div className="cfg-side">
          <fieldset className="cfg-group">
            <legend className="cfg-legend-h">
              <span>Kto będzie trenować?</span>
              <span className="cfg-step">1 / 3</span>
            </legend>
            <div className="cfg-tiles cfg-tiles--3">
              {AUDIENCES.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  className="cfg-tile"
                  aria-pressed={audience === a.id}
                  onClick={() => setAudience(a.id)}
                >
                  <span className="cfg-tile-name">{a.name}</span>
                  <span className="cfg-tile-sub">{a.sub}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="cfg-group">
            <legend className="cfg-legend-h">
              <span>Format</span>
              <span className="cfg-step">2 / 3</span>
            </legend>
            <div className="cfg-tiles cfg-tiles--2">
              {FORMATS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className="cfg-tile cfg-tile--row"
                  aria-pressed={format === f.id}
                  onClick={() => pickFormat(f.id)}
                >
                  <span>
                    <span className="cfg-tile-name">{f.name}</span>
                    <span className="cfg-tile-sub">
                      {f.price} zł{f.players > 1 ? " / os." : ""}
                    </span>
                  </span>
                  <span className="cfg-glyph" aria-hidden="true">
                    {GLYPHS[f.players]}
                  </span>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="cfg-group">
            <legend className="cfg-legend-h">
              <span>Rozliczenie</span>
              <span className="cfg-step">3 / 3</span>
            </legend>
            <div className="cfg-tiles cfg-tiles--2">
              <button type="button" className="cfg-tile" aria-pressed={billing === "single"} onClick={() => setBilling("single")}>
                <span className="cfg-tile-name">Pojedynczy trening</span>
                <span className="cfg-tile-sub">płatność za trening</span>
              </button>
              <button
                type="button"
                className="cfg-tile"
                aria-pressed={billing === "pack10"}
                aria-disabled={!packAllowed}
                onClick={() => packAllowed && setBilling("pack10")}
              >
                <span className="cfg-tile-name">Pakiet 10 treningów</span>
                <span className="cfg-tile-sub">
                  {packAllowed ? `oszczędzasz ${getFormat(format).pack?.saving} zł` : "dla treningu 1:1 i dwuosobowego"}
                </span>
              </button>
            </div>
          </fieldset>

          <div className="cfg-actions">
            <button type="button" className="k-pill k-pill--ink" onClick={openForm} aria-haspopup="dialog" aria-expanded={formOpen} aria-controls="zgloszenie">
              Zapisz się na trening
            </button>
            <a className="k-pill cfg-call" href={`tel:${phone}`}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.79a2 2 0 0 1-.45 2.11L8.09 9.89a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.89.34 1.83.58 2.79.7A2 2 0 0 1 22 16.92Z" />
              </svg>
              Zadzwoń
            </a>
          </div>
        </div>
      </div>

      <BookingDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        originRef={panelRef}
        selection={{ audience, format, billing }}
        summary={q}
      />
    </div>
  );
}
