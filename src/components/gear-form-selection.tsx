import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import type { ArchiveGear, GearPlate } from "@/lib/gear-archive";
import { useI18n } from "@/lib/i18n";
import { PERSON_FORM_PORTRAITS } from "@/lib/gear-turntable-assets";

export type FormGroup = "body" | "motorcycle";

export function GearFormPicker({ group, options, onSelect, onClose }: {
  group: FormGroup;
  options: ArchiveGear[];
  onSelect: (id: string) => void;
  onClose: () => void;
}) {
  const { locale } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);
  const pending = useRef<string | null>(null);
  const fallbackTimer = useRef<number | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  function select(id: string) {
    if (pending.current) return;
    pending.current = id;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onSelect(id);
      return;
    }
    setSelected(id);
    fallbackTimer.current = window.setTimeout(() => {
      if (pending.current === id) {
        pending.current = null;
        onSelect(id);
      }
    }, 460);
  }
  function close() {
    pending.current = null;
    if (fallbackTimer.current) clearTimeout(fallbackTimer.current);
    onClose();
  }
  useEffect(() => {
    const root = dialog.current;
    const overflow = document.body.style.overflow;
    root?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      if (fallbackTimer.current) clearTimeout(fallbackTimer.current);
      root?.close();
      document.body.style.overflow = overflow;
    };
  }, []);
  return (
    <dialog ref={dialog} className="gear-form-picker" data-group={group} data-selecting={selected !== null} aria-labelledby="gear-form-picker-title"
      onCancel={(event) => { event.preventDefault(); close(); }}>
      <header>
        <h2 id="gear-form-picker-title">{locale === "zh" ? (group === "body" ? "布鲁斯·韦恩 · 选择形态" : "摩托 · 选择车型") : (group === "body" ? "Bruce Wayne · Choose a form" : "Motorcycles · Choose a model")}</h2>
        <button type="button" onClick={close} aria-label={locale === "zh" ? "关闭造型选择" : "Close form selection"}><X size={20} aria-hidden="true" /></button>
      </header>
      <div className="gear-form-choices">
        {options.map((item) => (
          <button key={item.id} type="button" data-form-choice={item.id}
            className={selected === item.id ? "is-selecting" : undefined}
            aria-disabled={selected !== null} onClick={() => select(item.id)}
            onAnimationEnd={(event) => {
              if (event.target === event.currentTarget && event.animationName.startsWith("gear-form-confirm-") && pending.current === item.id) {
                if (fallbackTimer.current) clearTimeout(fallbackTimer.current);
                pending.current = null;
                onSelect(item.id);
              }
            }}>
            <div className="gear-form-picture" data-form={item.id}>
              <img src={PERSON_FORM_PORTRAITS[item.id] ?? item.plates[0]?.src} alt="" />
            </div>
            <strong>{item.id === "suit" ? (locale === "zh" ? "战衣形态" : "Batsuit") : item.id === "drifter-kit" ? (locale === "zh" ? "流浪者形态" : "The Drifter") : item.name[locale]}</strong>
          </button>
        ))}
      </div>
    </dialog>
  );
}

export function GearFormView({ item, onChange, onBack, onDossier, onCompare, onImage }: {
  item: ArchiveGear;
  onChange: () => void;
  onBack: () => void;
  onDossier: () => void;
  onCompare: () => void;
  onImage: (plates: GearPlate[], index: number) => void;
}) {
  const { locale } = useI18n();
  const [index, setIndex] = useState(0);
  const root = useRef<HTMLElement>(null);
  const current = item.plates[index]!;
  useEffect(() => { root.current?.focus({ preventScroll: true }); }, []);
  function move(delta: number) { setIndex((value) => Math.max(0, Math.min(item.plates.length - 1, value + delta))); }
  return (
    <section ref={root} className="gear-form-view" data-form-view={item.id} tabIndex={-1}
      aria-label={item.name[locale]}
      onKeyDown={(event) => {
        if (event.key === "Escape") { event.preventDefault(); onBack(); }
        if (event.target === event.currentTarget && ["ArrowLeft", "ArrowRight"].includes(event.key)) {
          event.preventDefault(); move(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}>
      <div className="gear-form-view-bar">
        <button type="button" onClick={onBack}><ChevronLeft size={14} aria-hidden="true" />{locale === "zh" ? "返回蝙蝠洞" : "Return to Batcave"}</button>
        <h2>{item.id === "drifter-kit" ? (locale === "zh" ? "流浪者形态" : "The Drifter") : item.name[locale]}</h2>
        <button type="button" onClick={onChange}>{locale === "zh" ? "更换造型" : "Change form"}</button>
      </div>
      <figure>
        <button type="button" className="gear-form-image" onClick={() => onImage(item.plates, index)}
          aria-label={locale === "zh" ? "查看造型原图" : "Enlarge form image"}>
          <img src={current.preview ?? current.src} alt={current.title[locale]} />
          <Expand size={16} aria-hidden="true" />
        </button>
        <figcaption aria-live="polite">{current.title[locale]}</figcaption>
      </figure>
      <div className="gear-form-view-actions">
      {item.plates.length > 1 ? <div className="gear-form-views" aria-label={locale === "zh" ? "造型视角" : "Form views"}>
        <button type="button" onClick={() => move(-1)} disabled={index === 0} aria-label={locale === "zh" ? "上一造型视角" : "Previous form view"}><ChevronLeft size={16} aria-hidden="true" /></button>
        <span>{index + 1} / {item.plates.length}</span>
        <button type="button" onClick={() => move(1)} disabled={index === item.plates.length - 1} aria-label={locale === "zh" ? "下一造型视角" : "Next form view"}><ChevronRight size={16} aria-hidden="true" /></button>
      </div> : null}
      <button type="button" className="gear-person-compare" aria-haspopup="dialog" onClick={onCompare}>{locale === "zh" ? "图片对照" : "Compare images"}</button>
      <button type="button" className="gear-form-dossier" aria-haspopup="dialog" onClick={onDossier}>{locale === "zh" ? "查看档案" : "View dossier"}<Expand size={14} aria-hidden="true" /></button>
      </div>
    </section>
  );
}
