import type { Quote } from "@kapusz/booking";
import { CourtPreview } from "./CourtPreview";

export function TrainingPreview({ summary, court }: { summary: Quote; court: string }) {
  return (
    <>
      <div className="cfg-meta">
        <span>Podgląd kortu</span>
      </div>
      <CourtPreview players={summary.players} />
      <div className="cfg-panel-foot">
        <div>
          <p className="cfg-title">{summary.title}</p>
          <p className="cfg-desc">{summary.description}</p>
        </div>
        <div className="cfg-preview-price">
          <p className="cfg-preview-price-row">
            <span className="cfg-preview-price-num">{summary.price}</span>
            <span className="cfg-preview-price-unit">{summary.unit}</span>
          </p>
          <p className="cfg-preview-price-note">+ {court}</p>
        </div>
        <div className="cfg-legend" aria-hidden="true">
          <span>
            <i className="cfg-legend-coach" />
            Trener
          </span>
          <span>
            <i className="cfg-legend-player" />
            Zawodnicy
          </span>
        </div>
      </div>
    </>
  );
}
