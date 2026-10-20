import { useEffect, useRef, useState } from "react";
import { X, ExternalLink, Lock, ShieldAlert } from "lucide-react";
import { ARKHAM_SCENE, CASE_FILES } from "@/lib/cases";
import { ARKHAM_SCENE_EN } from "@/lib/i18n";
import { ArkhamSceneBody, CaseFileBody } from "@/components/case-file-article";
import { caseFolderAccess } from "@/lib/riddler-trail";

const clue = (index: number) => String(index + 1).padStart(2, "0");
const caseOfEvidence = (id: string) => CASE_FILES.find((c) => c.evidences.some((ev) => ev.id === id))?.id;

interface CaseFolderDrawerProps {
  isOpen: boolean;
  caseId: string | null;
  evidenceId?: string | null;
  isZh: boolean;
  /** Furthest Riddler-trail step reached: cases, exhibits and revelations open as the trail gets to them. */
  reached: number;
  onClose: () => void;
}

export function CaseFolderDrawer({
  isOpen,
  caseId,
  evidenceId,
  isZh,
  reached,
  onClose,
}: CaseFolderDrawerProps) {
  const access = caseFolderAccess(reached, caseOfEvidence);
  // The drawer is mounted for each request, so the case (or the Arkham notes) asked for is the starting state.
  const [activeCaseId, setActiveCaseId] = useState<string>(
    caseId && caseId !== "arkham" ? caseId : CASE_FILES[0].id,
  );
  const [viewArkham, setViewArkham] = useState(caseId === "arkham");
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  // Modal behaviour: Esc closes, Tab stays inside the drawer, the page behind does not scroll,
  // and focus goes back to whatever opened the drawer (an evidence button on the trail card, say).
  useEffect(() => {
    if (!isOpen) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";

    // Listened for on window in the capture phase, ahead of the map's own Esc handlers on document, so one Esc
    // closes only the drawer even when a place card is open underneath it.
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !drawerRef.current) return;
      const focusable = [...drawerRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')]
        .filter((el) => el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !drawerRef.current.contains(document.activeElement))) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !drawerRef.current.contains(document.activeElement))) {
        event.preventDefault(); first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown, true);
    const timer = setTimeout(() => closeButtonRef.current?.focus(), 50);

    return () => {
      window.removeEventListener("keydown", handleKeyDown, true);
      clearTimeout(timer);
      root.style.overflow = overflow;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [isOpen, onClose]);

  // Scroll to target evidence if specified
  useEffect(() => {
    if (!isOpen || !evidenceId || viewArkham) return;
    const timer = setTimeout(() => {
      const el = document.getElementById(`drawer-${evidenceId}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [isOpen, evidenceId, activeCaseId, viewArkham]);

  // The tab row scrolls sideways on phones: bring the case on show into view.
  useEffect(() => {
    if (!isOpen) return;
    const tab = drawerRef.current?.querySelector<HTMLElement>("nav [aria-pressed='true']");
    tab?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [isOpen, activeCaseId, viewArkham]);

  if (!isOpen) return null;

  const currentCase = CASE_FILES.find((c) => c.id === activeCaseId) || CASE_FILES[0];
  const sealedAt = viewArkham ? access.arkhamLockedUntil : access.caseLockedUntil(currentCase.id);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs transition-opacity duration-200"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={isZh ? "哥谭重案现场物证卷宗" : "GCPD Forensic Case File"}
    >
      <div
        ref={drawerRef}
        className="relative flex h-full w-full max-w-4xl flex-col border-l border-fg/20 bg-bg shadow-2xl motion-safe:animate-in motion-safe:slide-in-from-right duration-200"
      >
        {/* Sticky Drawer Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-fg/15 bg-bg/95 px-4 py-3 sm:px-6 backdrop-blur-md">
            <a
              href={`/cases#${viewArkham ? "arkham" : currentCase.id}`}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1 text-xs text-muted hover:text-fg"
              title={isZh ? "新窗口打开独立卷宗页" : "Open standalone case page"}
            >
              <span>{isZh ? "独立全页" : "Full page"}</span>
              <ExternalLink className="size-3" />
            </a>
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 font-mono text-2xs font-semibold tracking-[0.2em] text-blood-text uppercase">
              <ShieldAlert className="size-3.5" />
              GCPD FORENSIC ARCHIVE
            </span>
            <span className="border border-blood/50 bg-blood/10 px-1.5 py-0.5 font-mono text-2xs font-bold text-blood-text uppercase">
              {isZh ? "机密 · 仅限案侦权限" : "CONFIDENTIAL"}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              className="flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap border border-fg/20 px-2.5 text-xs font-semibold text-muted hover:border-fg/50 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blood"
              aria-label={isZh ? "收起案卷 (Esc)" : "Close case folder (Esc)"}
            >
              <X className="size-4" />
              <span>{isZh ? "收起案卷" : "Close"}</span>
              <kbd className="hidden font-mono text-2xs text-faint sm:inline">Esc</kbd>
            </button>
          </div>
        </header>

        {/* Case Selection Tabs */}
        <nav
          aria-label={isZh ? "重案列表" : "Cases Navigation"}
          className="flex shrink-0 overflow-x-auto border-b border-fg/12 bg-surface/50 px-3 py-2 sm:px-6"
        >
          <div className="flex gap-2">
            {CASE_FILES.map((c, idx) => {
              const active = !viewArkham && c.id === currentCase.id;
              // A case the trail has not reached keeps its name sealed too (the victim's name is itself a clue).
              const lockedAt = access.caseLockedUntil(c.id);
              if (lockedAt !== null) {
                return (
                  <button key={c.id} type="button" disabled data-sealed=""
                    title={isZh ? `追查到线索 ${clue(lockedAt)} 后解密` : `Unlocks at clue ${clue(lockedAt)}`}
                    className="flex items-center gap-1.5 whitespace-nowrap border border-dashed border-fg/20 px-3 py-1.5 font-mono text-xs text-faint">
                    <Lock className="size-3" aria-hidden="true" />
                    {isZh ? `${String(idx + 1).padStart(2, "0")} 未解密` : `${String(idx + 1).padStart(2, "0")} · sealed`}
                    <span className="sr-only">{isZh ? `，追查到线索 ${clue(lockedAt)} 后解密` : `, unlocks at clue ${clue(lockedAt)}`}</span>
                  </button>
                );
              }
              // An exhibit can open a case before the trail names it: its tab opens, but the case's name stays sealed.
              const sheetSealed = access.sheetLockedUntil(c.id) !== null;
              const shortName = isZh && sheetSealed
                ? `${String(idx + 1).padStart(2, "0")} 案情未解密`
                : isZh
                ? [
                    "01 米切尔案",
                    "02 萨维奇案",
                    "03 科尔森案",
                    "04 安妮卡案",
                    "05 决堤水患案",
                  ][idx] || c.caseNo
                : c.caseNo;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setViewArkham(false);
                    setActiveCaseId(c.id);
                  }}
                  className={`whitespace-nowrap px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                    active
                      ? "border border-blood bg-blood text-fg shadow-xs"
                      : "border border-fg/15 text-muted hover:border-fg/40 hover:text-fg"
                  }`}
                >
                  {shortName}
                </button>
              );
            })}
            {access.arkhamLockedUntil !== null ? (
              <button type="button" disabled data-sealed=""
                title={isZh ? `追查到线索 ${clue(access.arkhamLockedUntil)} 后解密` : `Unlocks at clue ${clue(access.arkhamLockedUntil)}`}
                className="flex items-center gap-1.5 whitespace-nowrap border border-dashed border-fg/20 px-3 py-1.5 font-mono text-xs text-faint">
                <Lock className="size-3" aria-hidden="true" />
                {isZh ? "06 未解密" : "Arkham · sealed"}
                <span className="sr-only">{isZh ? `，追查到线索 ${clue(access.arkhamLockedUntil)} 后解密` : `, unlocks at clue ${clue(access.arkhamLockedUntil)}`}</span>
              </button>
            ) : (
              <button
                type="button"
                aria-pressed={viewArkham}
                onClick={() => setViewArkham(true)}
                className={`whitespace-nowrap px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                  viewArkham
                    ? "border border-blood bg-blood text-fg shadow-xs"
                    : "border border-fg/15 text-muted hover:border-fg/40 hover:text-fg"
                }`}
              >
                {isZh ? "06 阿卡姆纪要" : "Arkham Dossier"}
              </button>
            )}
          </div>
        </nav>

        {/* Scrollable Dossier Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {sealedAt !== null ? (
            // Opened by link on a case the trail has not reached yet.
            <div className="grid max-w-3xl place-items-center border border-dashed border-fg/20 px-6 py-16 text-center" data-sealed="">
              <Lock className="size-6 text-faint" aria-hidden="true" />
              <p className="mt-4 font-sans text-lg font-black">{isZh ? "这份卷宗尚未解密" : "This file is still sealed"}</p>
              <p className="mt-2 text-sm text-muted">
                {isZh ? `在地图上追查谜语人，到线索 ${clue(sealedAt)} 时开启。` : `Track the Riddler on the map; it opens at clue ${clue(sealedAt)}.`}
              </p>
            </div>
          ) : viewArkham ? (
            <div className="archive-record max-w-3xl space-y-6">
              <div className="border-b border-blood/40 pb-4">
                <p className="font-mono text-xs font-semibold tracking-[0.25em] text-blood-text uppercase">
                  ARKHAM STATE HOSPITAL · INMATE INTERROGATION
                </p>
                <h3 className="mt-2 font-sans text-2xl font-black tracking-tight sm:text-3xl">
                  {isZh ? ARKHAM_SCENE.title : ARKHAM_SCENE_EN.title}
                </h3>
                <p className="mt-1 font-mono text-xs text-muted">
                  {isZh
                    ? `${ARKHAM_SCENE.titleEn} · ${ARKHAM_SCENE.actors}`
                    : ARKHAM_SCENE_EN.actors}
                </p>
              </div>

              <ArkhamSceneBody isEn={!isZh} layout="stacked" />
            </div>
          ) : (
            <article id={`drawer-${currentCase.id}`} className="cf-case max-w-3xl">
              <CaseFileBody file={currentCase} isEn={!isZh} idPrefix="drawer-" highlightId={evidenceId}
                evidenceLockedUntil={access.evidenceLockedUntil} sheetLockedUntil={access.sheetLockedUntil(currentCase.id)}
                revelationLockedUntil={access.revelationLockedUntil(currentCase.id)}
                tab={<div className="cf-tab"><span>{currentCase.caseNo}</span></div>} />
            </article>
          )}
        </div>
      </div>
    </div>
  );
}
