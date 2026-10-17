import { useId, useState } from "react";
import { ArrowLeftRight, X } from "lucide-react";
import { ArchiveModal } from "@/components/archive-modal";
import { PERSON_FORM_PORTRAITS } from "@/lib/gear-turntable-assets";
import type { ArchiveGear } from "@/lib/gear-archive";
import { useI18n } from "@/lib/i18n";

export function GearComparison({ records, onClose }: { records: ArchiveGear[]; onClose: () => void }) {
  const { locale } = useI18n();
  const id = useId();
  const images = records.flatMap(record => {
    const portrait = PERSON_FORM_PORTRAITS[record.id];
    return [
      ...(portrait ? [{ id: `${record.id}:portrait`, src: portrait, name: record.name[locale], title: locale === "zh" ? "造型全貌" : "Full form", caption: record.summary[locale] }] : []),
      ...record.plates.map((plate, index) => ({ id: `${record.id}:${index}`, src: plate.src, name: record.name[locale], title: plate.title[locale], caption: plate.caption[locale] })),
    ];
  });
  const [selection, setSelection] = useState(() => [0, records.length > 1 ? images.findIndex(image => image.id.startsWith(`${records[1].id}:`)) : 1]);
  return (
    <ArchiveModal label={locale === "zh" ? "图片对照" : "Image comparison"} onClose={onClose}>
      <div className="gear-comparison archive-refined">
        <header className="gear-comparison-bar">
          <h2 className="font-sans text-lg font-black">{locale === "zh" ? "图片对照" : "Image comparison"}</h2>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setSelection(([left, right]) => [right, left])} aria-label={locale === "zh" ? "交换左右图片" : "Swap images"}><ArrowLeftRight size={18} aria-hidden="true" /></button>
            <button type="button" data-modal-close onClick={onClose} aria-label={locale === "zh" ? "关闭图片对照" : "Close comparison"}><X size={22} aria-hidden="true" /></button>
          </div>
        </header>
        <div className="gear-comparison-panes">
          {selection.map((selected, side) => {
            const image = images[selected];
            const label = locale === "zh" ? (side === 0 ? "左侧图片" : "右侧图片") : (side === 0 ? "Left image" : "Right image");
            return <section key={side} className="gear-comparison-pane" aria-label={label}>
              <div className="gear-comparison-select">
                <label htmlFor={`${id}-${side}`}>{label}</label>
                <select id={`${id}-${side}`} value={selected} onChange={event => {
                  const value = Number(event.target.value);
                  setSelection(previous => previous.map((index, column) => column === side ? value : index));
                }}>
                  {images.map((entry, index) => <option key={entry.id} value={index}>{entry.name} · {entry.title}</option>)}
                </select>
              </div>
              <figure key={image.id} className="gear-comparison-image">
                <img src={image.src} alt={`${image.name} · ${image.title}`} />
                <figcaption><strong>{image.title}</strong><p>{image.caption}</p></figcaption>
              </figure>
            </section>;
          })}
        </div>
      </div>
    </ArchiveModal>
  );
}
