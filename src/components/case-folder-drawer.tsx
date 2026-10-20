import { useEffect, useRef, useState } from "react";
import { X, ExternalLink, ShieldAlert } from "lucide-react";
import { ARKHAM_SCENE, CASE_FILES } from "@/lib/cases";
import { ARKHAM_SCENE_EN } from "@/lib/i18n";
import { ArkhamSceneBody, CaseFileBody } from "@/components/case-file-article";

interface CaseFolderDrawerProps {
  isOpen: boolean;
  caseId: string | null;
  evidenceId?: string | null;
  isZh: boolean;
  onClose: () => void;
}

export function CaseFolderDrawer({
  isOpen,
  caseId,
  evidenceId,
  isZh,
  onClose,
}: CaseFolderDrawerProps) {
  const [activeCaseId, setActiveCaseId] = useState<string>(
    caseId || CASE_FILES[0].id,
  );
  const [viewArkham, setViewArkham] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  // Sync active case when opened with a specific caseId
  useEffect(() => {
    if (caseId) {
      if (caseId === "arkham") {
        setViewArkham(true);
      } else {
        setViewArkham(false);
        setActiveCaseId(caseId);
      }
    }
  }, [caseId]);

  // Modal behaviour: Esc closes, Tab stays inside the drawer, the page behind does not scroll,
  // and focus goes back to whatever opened the drawer (an evidence button on the trail card, say).
  useEffect(() => {
    if (!isOpen) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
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

    window.addEventListener("keydown", handleKeyDown);
    const timer = setTimeout(() => closeButtonRef.current?.focus(), 50);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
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

  if (!isOpen) return null;

  const currentCase = CASE_FILES.find((c) => c.id === activeCaseId) || CASE_FILES[0];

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
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              className="flex h-9 items-center gap-1.5 border border-fg/20 px-2.5 text-xs font-semibold text-muted hover:border-fg/50 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blood"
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
              const shortName = isZh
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
            <button
              type="button"
              onClick={() => setViewArkham(true)}
              className={`whitespace-nowrap px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                viewArkham
                  ? "border border-blood bg-blood text-fg shadow-xs"
                  : "border border-fg/15 text-muted hover:border-fg/40 hover:text-fg"
              }`}
            >
              {isZh ? "06 阿卡姆纪要" : "Arkham Dossier"}
            </button>
          </div>
        </nav>

        {/* Scrollable Dossier Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {viewArkham ? (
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
                tab={<div className="cf-tab"><span>{currentCase.caseNo}</span></div>} />
            </article>
          )}
        </div>
      </div>
    </div>
  );
}
