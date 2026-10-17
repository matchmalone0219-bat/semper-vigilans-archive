// One frame for every Batcave stage (suit, Drifter, Batmobile, motorcycles): the bar puts return,
// title and the stage's main action in the same places; the footer keeps the hint on the left and
// the record tools (index, image comparison, dossier) on the right.
import type { CSSProperties, ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import "./gear-stage-frame.css";

export function GearStageBar({ onBack, backLabel, title, subtitle, action }: {
  onBack: () => void;
  /** Defaults to returning to the Batcave; a stage entered from another stage names that one. */
  backLabel?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
}) {
  const { locale } = useI18n();
  const back = backLabel ?? (locale === "zh" ? "返回蝙蝠洞" : "Return to Batcave");
  return (
    <div className="gear-stage-bar">
      {/* Narrow screens keep only the arrow, so the label lives on aria-label as well. */}
      <button type="button" className="gear-cave-return" aria-label={back} onClick={onBack}>
        <ChevronLeft size={15} aria-hidden="true" />
        <span>{back}</span>
      </button>
      <div className="gear-stage-title">
        <h2>{title}</h2>
        {subtitle ? <small>{subtitle}</small> : null}
      </div>
      <div className="gear-stage-action">{action}</div>
    </div>
  );
}

/** The Batcave behind a stage. The vehicle stages darken and soften it further (gear-stage-frame.css). */
export function GearStageBackdrop({ style }: { style?: CSSProperties }) {
  return (
    <div className="gear-stage-backdrop" aria-hidden="true">
      <div className="gear-backdrop-image" style={style} />
      <div className="gear-backdrop-vignette" />
      <div className="gear-backdrop-lighting" />
    </div>
  );
}

export function GearStageFooter({ hint, children }: { hint: ReactNode; children?: ReactNode }) {
  return (
    <div className="gear-stage-footer">
      <span className="gear-stage-hint">{hint}</span>
      <div className="gear-stage-tools">{children}</div>
    </div>
  );
}
