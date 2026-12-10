import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  COMMANDS,
  RATA_INTRO,
  TESTS,
  clearProgress,
  loadProgress,
  stillsFor,
  type PrizeStill,
} from "@/lib/rataalada";
import { pageTitle } from "@/lib/film";
import { RiddlerTerminal } from "@/components/riddler-terminal";
import { GcpdSeizurePage } from "@/components/gcpd-seizure-page";
import { CipherWorkbench } from "@/components/cipher-workbench";
import { Lightbox } from "@/components/lightbox";
import { ArchiveModal } from "@/components/archive-modal";
import { useI18n } from "@/lib/i18n";
import { RATA_INTRO_EN, RATA_STILLS_EN } from "@/lib/i18n/rataalada-en";

export const Route = createFileRoute("/rataalada")({
  head: () => ({
    meta: [
      { title: pageTitle("谜语人终端与密码本") },
      { name: "theme-color", content: "#030903" },
    ],
  }),
  component: Rataalada,
});

function Rataalada() {
  const { locale } = useI18n();
  const isEn = locale === "en";

  const [initialProgress] = useState(() =>
    typeof window === "undefined" ? null : loadProgress(),
  );
  const [stills, setStills] = useState<PrizeStill[]>(() =>
    initialProgress ? stillsFor(initialProgress) : [],
  );
  const [seized, setSeized] = useState(() => Boolean(initialProgress?.seizure));
  const [terminalKey, setTerminalKey] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"files" | "cipher">("files");
  const [cipherSubTab, setCipherSubTab] = useState<"encode" | "decode" | "ref">("encode");
  const [cipherPuzzleId, setCipherPuzzleId] = useState<string | undefined>(undefined);
  const [cipherPlainText, setCipherPlainText] = useState<string | undefined>(undefined);

  // Support deep links from /cases (e.g. /rataalada#decode=card-01 or #cipher).
  useEffect(() => {
    const applyHash = () => {
      const raw = window.location.hash.replace(/^#/, "");
      if (!raw) return;
      if (raw === "cipher") {
        setActiveTab("cipher");
        setCipherSubTab("encode");
        setPanelOpen(true);
        return;
      }
      if (raw.startsWith("decode=")) {
        const id = raw.slice("decode=".length).trim();
        if (id) {
          setCipherPuzzleId(id);
          setCipherSubTab("decode");
          setActiveTab("cipher");
          setPanelOpen(true);
        }
      }
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  const localizedStills = stills.map((still) => {
    const localized = isEn ? RATA_STILLS_EN[still.file] : undefined;
    return localized ? { ...still, ...localized } : still;
  });

  const lightboxItems = localizedStills.map((still) => ({
    src: still.src,
    title: still.title,
    caption: still.caption,
    source: still.file,
  }));
  const openIndex = localizedStills.findIndex((still) => still.file === open);

  return (
    <main className="crt-page flex h-dvh flex-col">
      {!seized ? (
      <header className="relative z-20 flex shrink-0 items-center justify-between gap-3 border-b border-phosphor/20 px-3 py-2 font-mono text-phosphor sm:px-4">
        <h1 className="min-w-0 truncate text-xs font-normal tracking-[0.18em] uppercase sm:text-sm">
          Rataalada.com
          <span className="ml-2 text-phosphor/55">
            {isEn ? "Terminal & Cipher Key" : "终端与密码本"}
          </span>
        </h1>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            className="min-h-11 px-3 text-xs tracking-[0.18em] uppercase hover:bg-phosphor/10"
            onClick={() => {
              setActiveTab("files");
              setPanelOpen((v) => !v || activeTab !== "files");
            }}
          >
            {isEn ? `Files (${stills.length})` : `文件 (${stills.length})`}
          </button>
          <button
            type="button"
            className="min-h-11 px-3 text-xs tracking-[0.18em] uppercase hover:bg-phosphor/10"
            onClick={() => {
              setActiveTab("cipher");
              setPanelOpen((v) => !v || activeTab !== "cipher");
            }}
          >
            {isEn ? "Cipher [A-Z]" : "密码本 [A-Z]"}
          </button>
          <Link
            to="/"
            className="grid min-h-11 place-items-center px-3 text-xs tracking-[0.18em] uppercase hover:bg-phosphor/10"
          >
            {isEn ? "Exit" : "退出"}
          </Link>
        </div>
      </header>
      ) : null}

      <div className="relative flex min-h-0 flex-1">
        {seized ? (
          <GcpdSeizurePage
            isEn={isEn}
            onReviewFiles={() => {
              setActiveTab("files");
              setPanelOpen(true);
            }}
            onOpenCipher={() => {
              setActiveTab("cipher");
              setPanelOpen(true);
            }}
            onRestart={() => {
              clearProgress();
              setStills([]);
              setOpen(null);
              setPanelOpen(false);
              setActiveTab("files");
              setSeized(false);
              setTerminalKey((value) => value + 1);
            }}
          />
        ) : (
          <RiddlerTerminal
            key={terminalKey}
            keyboardPaused={panelOpen || open !== null}
            onOpenCipher={() => {
              setActiveTab("cipher");
              setPanelOpen(true);
            }}
            onEncodeText={(text) => {
              setCipherPlainText(text);
              setCipherSubTab("encode");
            }}
            onUnlock={(next, file) => {
              setStills(next);
              if (file) {
                setOpen(file);
                setActiveTab("files");
                setPanelOpen(true);
              }
            }}
            onReset={() => {
              setStills([]);
              setOpen(null);
              setPanelOpen(false);
            }}
            onSeized={() => {
              setOpen(null);
              setPanelOpen(false);
              setSeized(true);
            }}
          />
        )}

        {panelOpen ? (
          <ArchiveModal label={isEn ? "Files & Cipher Key" : "档案与密码本"} onClose={() => setPanelOpen(false)} portal={false}>
          <aside className={`absolute inset-y-0 right-0 z-20 flex w-full flex-col border-l border-phosphor/25 bg-crt/95 font-mono text-phosphor backdrop-blur-sm ${activeTab === "cipher" ? "max-w-lg sm:w-[30rem]" : "max-w-md sm:w-[26rem]"}`}>
            <div className="flex items-center justify-between gap-2 border-b border-phosphor/20 px-3 py-2">
              <div className="flex gap-3 text-xs tracking-[0.18em] uppercase">
                <button
                  type="button"
                  onClick={() => setActiveTab("files")}
                  className={"min-h-11 " + (activeTab === "files" ? "font-bold underline" : "text-phosphor/50 hover:text-phosphor")}
                >
                  {isEn ? `Unlocked Files (${stills.length})` : `已解锁文件 (${stills.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("cipher")}
                  className={"min-h-11 " + (activeTab === "cipher" ? "font-bold underline" : "text-phosphor/50 hover:text-phosphor")}
                >
                  {isEn ? "Geometric Cipher" : "几何密码本"}
                </button>
              </div>
              <button
                type="button"
                className="min-h-11 px-3 text-xs tracking-[0.18em] uppercase hover:bg-phosphor/10"
                onClick={() => setPanelOpen(false)}
                data-modal-close
              >
                {isEn ? "Close" : "关闭"}
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              {activeTab === "files" ? (
                stills.length === 0 ? (
                  <p className="text-sm leading-relaxed text-phosphor/70">
                    {isEn
                      ? "No unlocked files yet. Type Y in the terminal to begin and solve riddles to unlock."
                      : "暂无解锁文件。在终端输入 Y 开始，答完一组谜题即可解锁。"}
                  </p>
                ) : (
                  <ul className="grid gap-4">
                    {localizedStills.map((still) => (
                      <li key={still.file} className="border border-phosphor/20 bg-phosphor/5 p-2.5">
                        <button
                          type="button"
                          onClick={() => setOpen(still.file)}
                          className="block w-full text-left"
                          aria-label={isEn ? `View ${still.title}` : `查看 ${still.title}`}
                        >
                          <img
                            src={still.src}
                            alt=""
                            className="aspect-[16/9] w-full object-cover outline outline-phosphor/25"
                          />
                          <div className="mt-2 flex items-center justify-between gap-2">
                            <p className="font-mono text-xs tracking-wide text-phosphor/75">{still.file}</p>
                            <span className="border border-phosphor/30 bg-phosphor/10 px-1.5 py-0.5 font-mono text-[9px] tracking-wider text-phosphor/90 uppercase">
                              {still.provenance === "historical"
                                ? (isEn
                                    ? (still.originBadgeEn || "Official ARG Archive")
                                    : (still.originBadgeZh || "官方 ARG 原版"))
                                : (isEn
                                    ? (still.originBadgeEn || "Archive Adaptation")
                                    : (still.originBadgeZh || "专题剧照适配"))}
                            </span>
                          </div>
                          <p className="mt-1 text-sm font-medium tracking-wide text-phosphor">{still.title}</p>
                          <p className="mt-1 text-pretty text-xs leading-relaxed text-phosphor/70">
                            {still.caption}
                          </p>
                        </button>
                      </li>
                    ))}
                  </ul>
                )
              ) : (
                <CipherWorkbench
                  isEn={isEn}
                  initialSubTab={cipherSubTab}
                  initialPuzzleId={cipherPuzzleId}
                  initialPlainText={cipherPlainText}
                />
              )}

              <div className="mt-8 border-t border-phosphor/20 pt-4 text-xs leading-relaxed text-phosphor/60 space-y-3">
                <p>{isEn ? RATA_INTRO_EN : RATA_INTRO}</p>
                <p className="text-[11px] text-phosphor/50">
                  {isEn
                    ? `${TESTS.length} puzzle archives. Terminal commands: ${COMMANDS.map((item) => item.cmd).join(" · ")}.`
                    : `${TESTS.length} 组公开谜题。终端指令：${COMMANDS.map((item) => item.cmd).join(" · ")}。`}
                </p>
              </div>
            </div>
          </aside>
          </ArchiveModal>
        ) : null}
      </div>

      {open && openIndex >= 0 ? (
        <Lightbox
          locale={locale}
          items={lightboxItems}
          index={openIndex}
          onClose={() => setOpen(null)}
          onIndex={(next) => setOpen(stills[next]?.file ?? null)}
        />
      ) : null}

      <span className="sr-only">
        {isEn
          ? "Green phosphor terminal. Type Y to start riddles."
          : "绿色荧光终端。输入 Y 开始谜语。"}
      </span>
    </main>
  );
}
