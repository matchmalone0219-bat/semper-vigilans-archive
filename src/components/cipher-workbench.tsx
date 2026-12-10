import { useEffect, useMemo, useState } from "react";
import { DECODED_MESSAGES, RIDDLER_CIPHER_ALPHABET, cleanCipherPlaintext } from "@/lib/rataalada";
import { cn } from "@/lib/cn";

type SubTab = "encode" | "decode" | "ref";
type CardRatio = "portrait" | "wide";

type CipherGlyph = {
  letter: string;
  zh: string;
  en: string;
  paths: readonly string[];
};

// 26 unique geometric substitution glyphs (24x24 viewBox) so every letter A–Z is unambiguous
// both in interactive decryption and in exported CRT PNG cards.
const CIPHER_GLYPHS: readonly CipherGlyph[] = [
  { letter: "A", zh: "角线圆点", en: "Corner Dot", paths: ["M5 5 L19 5 L19 19", "M10 14 m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0"] },
  { letter: "B", zh: "双杠菱角", en: "Split Diamond", paths: ["M12 4 L20 12 L12 20", "M6 8 L14 8", "M6 16 L14 16"] },
  { letter: "C", zh: "上缺方框", en: "Open Cup", paths: ["M5 6 L5 19 L19 19 L19 6", "M12 11 m-1.6 0 a1.6 1.6 0 1 0 3.2 0 a1.6 1.6 0 1 0 -3.2 0"] },
  { letter: "D", zh: "半环十字", en: "Crossed Arc", paths: ["M5 12 C5 5 19 5 19 12", "M12 4 L12 20", "M7 16 L17 16"] },
  { letter: "E", zh: "十字准星", en: "Target Cross", paths: ["M12 4 L12 20", "M4 12 L20 12", "M7 7 L17 7 L17 17 L7 17 Z"] },
  { letter: "F", zh: "倒角双齿", en: "Twin Notch", paths: ["M19 5 L5 5 L5 19", "M5 12 L15 12", "M15 9 L15 15"] },
  { letter: "G", zh: "三角顶杠", en: "Capped Delta", paths: ["M4 6 L20 6", "M12 9 L19 19 L5 19 Z"] },
  { letter: "H", zh: "斜切方框", en: "Slashed Box", paths: ["M5 5 L19 5 L19 19 L5 19 Z", "M5 19 L19 5"] },
  { letter: "I", zh: "圆心垂线", en: "Orbital Line", paths: ["M12 4 L12 20", "M12 12 m-4 0 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0"] },
  { letter: "J", zh: "左箭双折", en: "Left Chevron", paths: ["M17 5 L7 12 L17 19", "M12 12 L20 12"] },
  { letter: "K", zh: "倒三角点", en: "Inverted Delta", paths: ["M5 6 L19 6 L12 19 Z", "M12 10 m-1.5 0 a1.5 1.5 0 1 0 3 0 a1.5 1.5 0 1 0 -3 0"] },
  { letter: "L", zh: "双轨横桥", en: "Twin Rail", paths: ["M5 5 L5 19", "M19 5 L19 19", "M5 12 L19 12", "M12 5 L12 9"] },
  { letter: "M", zh: "沙漏闭框", en: "Hourglass", paths: ["M5 5 L19 5 L5 19 L19 19 Z"] },
  { letter: "N", zh: "底缺方框", en: "Open Arch", paths: ["M5 19 L5 6 L19 6 L19 19", "M9 12 L15 12"] },
  { letter: "O", zh: "菱形靶环", en: "Diamond Ring", paths: ["M12 4 L20 12 L12 20 L4 12 Z", "M12 12 m-1.8 0 a1.8 1.8 0 1 0 3.6 0 a1.8 1.8 0 1 0 -3.6 0"] },
  { letter: "P", zh: "右矢双杠", en: "Right Arrow", paths: ["M7 5 L17 12 L7 19", "M4 12 L12 12"] },
  { letter: "Q", zh: "斜切圆环", en: "Slashed Loop", paths: ["M12 5 a7 7 0 1 0 0.1 0", "M5 5 L19 19"] },
  { letter: "R", zh: "阶梯折线", en: "Step Zigzag", paths: ["M5 18 L5 11 L12 11 L12 5 L19 5", "M16 14 L19 18"] },
  { letter: "S", zh: "三横中柱", en: "Triple Bar", paths: ["M12 4 L12 20", "M6 6 L18 6", "M6 12 L18 12", "M6 18 L18 18"] },
  { letter: "T", zh: "对角圆点", en: "Twin Dot Slash", paths: ["M5 19 L19 5", "M8 8 m-1.7 0 a1.7 1.7 0 1 0 3.4 0 a1.7 1.7 0 1 0 -3.4 0", "M16 16 m-1.7 0 a1.7 1.7 0 1 0 3.4 0 a1.7 1.7 0 1 0 -3.4 0"] },
  { letter: "U", zh: "双圆叠加", en: "Twin Ring", paths: ["M9 12 m-4 0 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0", "M15 12 m-4 0 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0"] },
  { letter: "V", zh: "倒丁叉脚", en: "Inverted T", paths: ["M4 18 L20 18", "M12 18 L12 5", "M7 10 L12 5 L17 10"] },
  { letter: "W", zh: "折角方槽", en: "Corner Trough", paths: ["M5 5 L5 19 L19 19", "M11 5 L19 5 L19 13"] },
  { letter: "X", zh: "交叉错线", en: "Cross Notch", paths: ["M5 5 L19 19", "M19 5 L5 19", "M12 4 L12 8", "M12 16 L12 20"] },
  { letter: "Y", zh: "三叉星标", en: "Tri-Star", paths: ["M12 12 L12 4", "M12 12 L5 19", "M12 12 L19 19", "M8 7 L16 7"] },
  { letter: "Z", zh: "闭环双刺", en: "Spiked Ring", paths: ["M12 7 a5 5 0 1 0 0.1 0", "M4 12 L7 12", "M17 12 L20 12", "M12 4 L12 7"] },
];

const GLYPH_MAP: Record<string, CipherGlyph> = Object.fromEntries(
  CIPHER_GLYPHS.map((entry) => [entry.letter, entry]),
);

const ENCODE_PRESETS = [
  "HE LIES STILL",
  "YOU ARE EL RATA ALADA",
  "THE SINS OF MY FATHER",
  "SEMPER VIGILANS",
] as const;

type DecryptPuzzle = {
  id: string;
  source: string;
  sourceEn: string;
  phrase: string;
  decodedEn: string;
  decodedZh: string;
};

const DECRYPT_PUZZLES: DecryptPuzzle[] = DECODED_MESSAGES.map((msg) => ({
  id: msg.id,
  source: msg.source,
  sourceEn: msg.sourceEn,
  // Strip any arrow annotation (e.g. "-> URL: RATAALADA.COM") to keep the puzzle clean A–Z words.
  phrase: msg.decodedEn
    .split("->")[0]
    .toUpperCase()
    .replace(/[^A-Z ]/g, "")
    .replace(/\s+/g, " ")
    .trim(),
  decodedEn: msg.decodedEn,
  decodedZh: msg.decodedZh,
}));


export function CipherGlyphSvg({ letter, className }: { letter: string; className?: string }) {
  const glyph = GLYPH_MAP[letter];
  if (!glyph) return null;
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("shrink-0 drop-shadow-[0_0_4px_rgba(51,255,51,0.38)]", className)}
      aria-hidden="true"
    >
      {glyph.paths.map((d) => (
        <path
          key={d}
          d={d}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      ))}
    </svg>
  );
}

function renderCipherCardPng(raw: string, showKey: boolean, ratio: CardRatio): string | null {
  const cleaned = cleanCipherPlaintext(raw).trim();
  const lettersOnly = cleaned.replace(/[^A-Z]/g, "");
  if (!lettersOnly) return null;

  const portrait = ratio === "portrait";
  const width = portrait ? 960 : 1200;
  const height = portrait ? 1200 : 675;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Base CRT background + soft phosphor vignette
  ctx.fillStyle = "#030903";
  ctx.fillRect(0, 0, width, height);
  const glow = ctx.createRadialGradient(width * 0.5, height * 0.45, 40, width * 0.5, height * 0.5, width * 0.72);
  glow.addColorStop(0, "rgba(22, 68, 22, 0.34)");
  glow.addColorStop(1, "rgba(3, 9, 3, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Outer frame
  ctx.strokeStyle = "rgba(51, 255, 51, 0.35)";
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, width - 72, height - 72);

  // Header
  ctx.fillStyle = "#33ff33";
  ctx.font = "700 20px Menlo, Monaco, Consolas, monospace";
  ctx.fillText("RATAALADA.COM // ENCRYPTED TRANSMISSION", 68, 88);

  ctx.fillStyle = "rgba(51, 255, 51, 0.55)";
  ctx.font = "400 15px Menlo, Monaco, Consolas, monospace";
  ctx.fillText("<?> CAN YOU DECODE THIS MESSAGE?", 68, 118);

  ctx.strokeStyle = "rgba(51, 255, 51, 0.22)";
  ctx.beginPath();
  ctx.moveTo(68, 142);
  ctx.lineTo(width - 68, 142);
  ctx.stroke();

  // Word-wrapped glyph layout
  const words = cleaned.split(/\s+/).filter(Boolean);
  const glyphSize = portrait ? 52 : 44;
  const gapX = 12;
  const wordGap = 32;
  const rowH = showKey ? glyphSize + 36 : glyphSize + 24;
  const maxW = width - 136;

  const lines: string[][] = [];
  let currentLine: string[] = [];
  let currentWidth = 0;

  for (const word of words) {
    const wordWidth = word.length * (glyphSize + gapX) - gapX;
    if (currentLine.length > 0 && currentWidth + wordGap + wordWidth > maxW) {
      lines.push(currentLine);
      currentLine = [word];
      currentWidth = wordWidth;
    } else {
      currentLine.push(word);
      currentWidth = currentLine.length === 1 ? wordWidth : currentWidth + wordGap + wordWidth;
    }
  }
  if (currentLine.length > 0) lines.push(currentLine);

  const totalH = lines.length * rowH;
  const startY = Math.max(188, (height - totalH) / 2 - 10);

  ctx.strokeStyle = "#33ff33";
  ctx.lineWidth = 1.9;
  ctx.lineCap = "square";
  ctx.shadowColor = "rgba(51, 255, 51, 0.45)";
  ctx.shadowBlur = 8;

  lines.forEach((lineWords, rowIdx) => {
    const lineW = lineWords.reduce(
      (sum, w, idx) => sum + w.length * (glyphSize + gapX) - gapX + (idx > 0 ? wordGap : 0),
      0,
    );
    let x = (width - lineW) / 2;
    const y = startY + rowIdx * rowH;

    lineWords.forEach((word, wIdx) => {
      if (wIdx > 0) x += wordGap;
      for (const ch of word) {
        const glyph = GLYPH_MAP[ch];
        if (!glyph) continue;
        const scale = glyphSize / 24;
        for (const d of glyph.paths) {
          const path = new Path2D(d);
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(scale, scale);
          ctx.stroke(path);
          ctx.restore();
        }
        if (showKey) {
          ctx.save();
          ctx.shadowBlur = 0;
          ctx.fillStyle = "rgba(51, 255, 51, 0.55)";
          ctx.font = "700 16px Menlo, Monaco, Consolas, monospace";
          ctx.textAlign = "center";
          ctx.fillText(ch, x + glyphSize / 2, y + glyphSize + 20);
          ctx.restore();
        }
        x += glyphSize + gapX;
      }
    });
  });

  // Subtle scanlines
  ctx.shadowBlur = 0;
  ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
  for (let sy = 0; sy < height; sy += 4) {
    ctx.fillRect(0, sy, width, 1);
  }

  // Footer
  ctx.strokeStyle = "rgba(51, 255, 51, 0.22)";
  ctx.beginPath();
  ctx.moveTo(68, height - 104);
  ctx.lineTo(width - 68, height - 104);
  ctx.stroke();

  ctx.fillStyle = "rgba(51, 255, 51, 0.65)";
  ctx.font = "400 15px Menlo, Monaco, Consolas, monospace";
  ctx.textAlign = "left";
  ctx.fillText("SEMPER VIGILANS · BATCAVECN ARCHIVE", 68, height - 68);
  ctx.textAlign = "right";
  ctx.fillText(showKey ? "KEY: VISIBLE" : "KEY: HIDDEN", width - 68, height - 68);

  return canvas.toDataURL("image/png");
}

export function CipherWorkbench({
  isEn,
  initialSubTab = "encode",
  initialPuzzleId,
  initialPlainText,
}: {
  isEn: boolean;
  initialSubTab?: SubTab;
  initialPuzzleId?: string;
  initialPlainText?: string;
}) {
  const [subTab, setSubTab] = useState<SubTab>(initialSubTab);
  const [plainText, setPlainText] = useState(initialPlainText || "YOU ARE EL RATA ALADA");
  const [showKey, setShowKey] = useState(true);
  const [ratio, setRatio] = useState<CardRatio>("portrait");
  const [pngUrl, setPngUrl] = useState<string | null>(null);
  const [pngMeta, setPngMeta] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  // Manual decrypt state
  const [puzzleId, setPuzzleId] = useState(() =>
    initialPuzzleId && DECRYPT_PUZZLES.some((item) => item.id === initialPuzzleId)
      ? initialPuzzleId
      : (DECRYPT_PUZZLES[0]?.id ?? "card-01"),
  );

  useEffect(() => {
    if (initialPlainText) setPlainText(initialPlainText);
  }, [initialPlainText]);

  useEffect(() => {
    if (initialPuzzleId && DECRYPT_PUZZLES.some((item) => item.id === initialPuzzleId)) {
      setPuzzleId(initialPuzzleId);
      setSubTab("decode");
    }
  }, [initialPuzzleId]);
  const [solvedByPuzzle, setSolvedByPuzzle] = useState<Record<string, string[]>>({});
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [wrongLetter, setWrongLetter] = useState<string | null>(null);

  const cleaned = useMemo(() => cleanCipherPlaintext(plainText), [plainText]);
  const symbolCount = useMemo(() => cleaned.replace(/[^A-Z]/g, "").length, [cleaned]);
  const encodedLines = useMemo(
    () => cleaned.split("\n").map((line) => line.trim().split(/\s+/).filter(Boolean)),
    [cleaned],
  );

  const puzzle = useMemo(
    () => DECRYPT_PUZZLES.find((item) => item.id === puzzleId) ?? DECRYPT_PUZZLES[0]!,
    [puzzleId],
  );
  const puzzleUniqueLetters = useMemo(
    () => [...new Set(puzzle.phrase.replace(/[^A-Z]/g, "").split(""))],
    [puzzle.phrase],
  );
  const solvedLetters = useMemo(() => solvedByPuzzle[puzzle.id] ?? [], [solvedByPuzzle, puzzle.id]);
  const solvedSet = useMemo(() => new Set(solvedLetters), [solvedLetters]);
  const activeLetter = useMemo(() => {
    if (selectedLetter && puzzleUniqueLetters.includes(selectedLetter) && !solvedSet.has(selectedLetter)) {
      return selectedLetter;
    }
    return puzzleUniqueLetters.find((letter) => !solvedSet.has(letter)) ?? null;
  }, [puzzleUniqueLetters, selectedLetter, solvedSet]);
  const isPuzzleSolved = solvedSet.size >= puzzleUniqueLetters.length && puzzleUniqueLetters.length > 0;

  // Brief inline status toast
  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 2200);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  // Clear wrong-guess flash
  useEffect(() => {
    if (!wrongLetter) return;
    const timer = window.setTimeout(() => setWrongLetter(null), 320);
    return () => window.clearTimeout(timer);
  }, [wrongLetter]);

  // Keyboard support in Manual Decrypt mode
  useEffect(() => {
    if (subTab !== "decode" || !activeLetter) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.repeat ||
        event.isComposing ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement ||
        event.target instanceof HTMLSelectElement
      ) {
        return;
      }
      const key = event.key.toUpperCase();
      if (!/^[A-Z]$/.test(key)) return;
      event.preventDefault();
      if (key === activeLetter) {
        setSolvedByPuzzle((prev) => {
          const current = prev[puzzle.id] ?? [];
          if (current.includes(key)) return prev;
          return { ...prev, [puzzle.id]: [...current, key] };
        });
        setFeedback(isEn ? `Matched letter ${key}` : `匹配成功：字母 ${key}`);
      } else {
        setWrongLetter(activeLetter);
        setFeedback(isEn ? "Mismatch — check the A–Z key" : "不匹配，可切到 A–Z 对照表核对");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeLetter, isEn, puzzle.id, subTab]);

  function handleGuess(guess: string) {
    if (!activeLetter) return;
    if (guess === activeLetter) {
      setSolvedByPuzzle((prev) => {
        const current = prev[puzzle.id] ?? [];
        if (current.includes(guess)) return prev;
        return { ...prev, [puzzle.id]: [...current, guess] };
      });
      setFeedback(isEn ? `Matched letter ${guess}` : `匹配成功：字母 ${guess}`);
    } else {
      setWrongLetter(activeLetter);
      setFeedback(isEn ? "Mismatch — try another letter" : "不匹配，再试其他字母");
    }
  }

  function handleHint() {
    if (!activeLetter) return;
    setSolvedByPuzzle((prev) => {
      const current = prev[puzzle.id] ?? [];
      if (current.includes(activeLetter)) return prev;
      return { ...prev, [puzzle.id]: [...current, activeLetter] };
    });
    setFeedback(isEn ? `Revealed letter ${activeLetter}` : `已揭示字母 ${activeLetter}`);
  }

  function handleResetPuzzle() {
    setSolvedByPuzzle((prev) => ({ ...prev, [puzzle.id]: [] }));
    setSelectedLetter(null);
    setFeedback(isEn ? "Puzzle reset" : "已重置当前密电");
  }

  function handleExportPng() {
    const url = renderCipherCardPng(plainText, showKey, ratio);
    if (!url) {
      setFeedback(isEn ? "Enter at least one A–Z letter first" : "请先输入至少一个英文字母");
      return;
    }
    setPngUrl(url);
    setPngMeta(ratio === "portrait" ? "960 × 1200 PNG" : "1200 × 675 PNG");
    setFeedback(isEn ? "Cipher card ready to download" : "密电卡片已生成，可点击下载");
  }

  function handleDownloadPng() {
    if (!pngUrl) return;
    const anchor = document.createElement("a");
    anchor.href = pngUrl;
    anchor.download = `rataalada-cipher-${ratio}.png`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }

  return (
    <div className="space-y-4">
      {/* Sub-tabs */}
      <div
        role="tablist"
        aria-label={isEn ? "Cipher workbench modes" : "密码本工具切换"}
        className="grid grid-cols-3 border border-phosphor/25 bg-phosphor/5"
      >
        {(
          [
            { id: "encode", zh: "加密生成", en: "Encode" },
            { id: "decode", zh: "手动破译", en: "Decrypt" },
            { id: "ref", zh: "A–Z 对照表", en: "A–Z Key" },
          ] as const
        ).map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSubTab(tab.id)}
              className={cn(
                "min-h-10 border-r border-phosphor/20 px-2 text-xs tracking-[0.12em] uppercase transition-colors last:border-r-0",
                active
                  ? "bg-phosphor font-bold text-black"
                  : "text-phosphor/65 hover:bg-phosphor/10 hover:text-phosphor",
              )}
            >
              {isEn ? tab.en : tab.zh}
            </button>
          );
        })}
      </div>

      {feedback ? (
        <p
          role="status"
          aria-live="polite"
          className="border border-phosphor/45 bg-phosphor/12 px-3 py-2 text-xs tracking-wide text-phosphor"
        >
          {feedback}
        </p>
      ) : null}

      {/* TAB 1: ENCODER + PNG EXPORT */}
      {subTab === "encode" ? (
        <div className="space-y-3.5">
          <div>
            <label htmlFor="rata-cipher-input" className="block text-xs font-bold tracking-[0.14em] text-phosphor uppercase">
              {isEn ? "Plaintext (A–Z)" : "输入英文明文（A–Z）"}
            </label>
            <p className="mt-1 text-xs leading-relaxed text-phosphor/65">
              {isEn
                ? "Converts English letters into geometric cipher glyphs and exports a shareable CRT PNG card."
                : "实时转为谜语人几何符号串，支持一键导出带 CRT 扫描线的密电图分享。"}
            </p>
            <textarea
              id="rata-cipher-input"
              value={plainText}
              maxLength={72}
              rows={2}
              onChange={(event) => setPlainText(event.target.value)}
              placeholder={isEn ? "TYPE MESSAGE IN ENGLISH..." : "输入英文字母 A–Z..."}
              className="mt-2 w-full resize-y border border-phosphor/35 bg-phosphor/5 px-3 py-2 font-mono text-sm tracking-[0.1em] text-phosphor uppercase outline-none placeholder:text-phosphor/35 focus:border-phosphor"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {ENCODE_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setPlainText(preset)}
                className="border border-phosphor/25 bg-phosphor/5 px-2 py-1 text-[11px] tracking-wider text-phosphor/80 transition-colors hover:border-phosphor hover:bg-phosphor/15 hover:text-phosphor"
              >
                {preset}
              </button>
            ))}
          </div>

          <div className="border border-phosphor/30 bg-black/45 p-3">
            <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-dashed border-phosphor/20 pb-2 text-[11px] tracking-[0.12em] text-phosphor/65 uppercase">
              <span>{isEn ? `${symbolCount} SYMBOLS` : `${symbolCount} 个密码符号`}</span>
              <button
                type="button"
                aria-pressed={showKey}
                onClick={() => setShowKey((prev) => !prev)}
                className="border border-phosphor/30 px-2 py-0.5 text-[11px] text-phosphor/85 transition-colors hover:border-phosphor hover:bg-phosphor/15"
              >
                {isEn ? (showKey ? "Key: Shown" : "Key: Hidden") : showKey ? "显示字母对照" : "仅显示密文"}
              </button>
            </div>

            {symbolCount === 0 ? (
              <p className="py-4 text-xs text-phosphor/50">
                {isEn ? "Enter A–Z letters above to preview glyphs." : "在上方输入英文字母 A–Z 以实时预览符号。"}
              </p>
            ) : (
              <div className="flex flex-wrap items-end gap-x-3.5 gap-y-2.5">
                {encodedLines.map((words, lineIndex) => (
                  <div key={lineIndex} className="flex w-full flex-wrap items-end gap-x-3.5 gap-y-2.5">
                    {words.map((word, wordIndex) => (
                      <span key={`${word}-${wordIndex}`} className="inline-flex flex-nowrap items-end gap-1">
                        {word.split("").map((ch, charIndex) => (
                          <span key={`${ch}-${charIndex}`} className="inline-flex w-6 flex-col items-center gap-1">
                            <CipherGlyphSvg letter={ch} className="size-6 text-phosphor" />
                            {showKey ? (
                              <span className="text-[10px] leading-none text-phosphor/55">{ch}</span>
                            ) : null}
                          </span>
                        ))}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "portrait", zh: "竖版卡片 (4:5)", en: "Portrait (4:5)" },
                { id: "wide", zh: "横版终端 (16:9)", en: "Wide (16:9)" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={ratio === opt.id}
                onClick={() => setRatio(opt.id)}
                className={cn(
                  "min-h-9 border px-2.5 text-[11px] tracking-wider uppercase transition-colors",
                  ratio === opt.id
                    ? "border-phosphor bg-phosphor/20 font-bold text-phosphor"
                    : "border-phosphor/25 bg-phosphor/5 text-phosphor/65 hover:border-phosphor/60 hover:text-phosphor",
                )}
              >
                {isEn ? opt.en : opt.zh}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportPng}
            className="min-h-10 w-full border border-phosphor bg-phosphor/15 px-3 text-xs font-bold tracking-[0.14em] text-phosphor uppercase transition-colors hover:bg-phosphor hover:text-black"
          >
            {isEn ? "Generate Cipher Card PNG" : "生成密电卡片 PNG"}
          </button>

          {pngUrl ? (
            <div className="space-y-2.5 border border-phosphor/30 bg-black/50 p-2.5">
              <div className="flex items-center justify-between gap-2 text-[11px] text-phosphor/70">
                <span>{isEn ? `READY · ${pngMeta}` : `已生成 · ${pngMeta}`}</span>
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  className="border border-phosphor/50 bg-phosphor/15 px-2.5 py-1 text-[11px] font-bold text-phosphor uppercase transition-colors hover:bg-phosphor hover:text-black"
                >
                  {isEn ? "Download PNG" : "下载 PNG"}
                </button>
              </div>
              <img
                src={pngUrl}
                alt={isEn ? "Generated cipher transmission card" : "生成的密电卡片预览"}
                className="block h-auto w-full border border-phosphor/25"
              />
            </div>
          ) : null}
        </div>
      ) : null}

      {/* TAB 2: MANUAL DECRYPT */}
      {subTab === "decode" ? (
        <div className="space-y-3.5">
          <div>
            <h3 className="text-xs font-bold tracking-[0.14em] text-phosphor uppercase">
              {isEn ? "Select a Film Cipher" : "选择一段电影密电"}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-phosphor/65">
              {isEn
                ? "Click a cipher glyph to highlight every matching slot, then click or type A–Z to crack it."
                : "点击密文符号选中同字符位置，再点下方字母盘或直接敲键盘逐字破译。"}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {DECRYPT_PUZZLES.map((item) => {
              const unique = new Set(item.phrase.replace(/[^A-Z]/g, "").split(""));
              const done = (solvedByPuzzle[item.id]?.length ?? 0) >= unique.size;
              const current = item.id === puzzle.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={current}
                  onClick={() => {
                    setPuzzleId(item.id);
                    setSelectedLetter(null);
                  }}
                  className={cn(
                    "border p-2 text-left text-[11px] leading-snug transition-colors",
                    current
                      ? "border-phosphor bg-phosphor/18 text-phosphor"
                      : "border-phosphor/25 bg-phosphor/5 text-phosphor/70 hover:border-phosphor/60 hover:text-phosphor",
                  )}
                >
                  <span className="block font-bold">
                    {isEn ? item.sourceEn : item.source}
                    {done ? " ✓" : ""}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="border border-phosphor/30 bg-black/45 p-3">
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-dashed border-phosphor/20 pb-2 text-[11px] tracking-[0.12em] text-phosphor/70 uppercase">
              <span className="truncate">{isEn ? puzzle.sourceEn : puzzle.source}</span>
              <span className="shrink-0 font-bold">
                {solvedSet.size} / {puzzleUniqueLetters.length}
              </span>
            </div>

            <div className="flex flex-wrap items-end gap-x-3.5 gap-y-2.5">
              {puzzle.phrase.split(" ").map((word, wIndex) => (
                <span key={`${word}-${wIndex}`} className="inline-flex flex-nowrap items-end gap-1">
                  {word.split("").map((ch, cIndex) => {
                    const isSolved = solvedSet.has(ch);
                    const isActive = activeLetter === ch;
                    const isWrong = wrongLetter === ch;
                    return (
                      <button
                        key={`${ch}-${cIndex}`}
                        type="button"
                        disabled={isSolved}
                        onClick={() => setSelectedLetter(ch)}
                        aria-label={
                          isSolved
                            ? `${ch}`
                            : isEn
                              ? "Select encrypted symbol"
                              : "选中该密文符号"
                        }
                        className={cn(
                          "inline-flex w-8 flex-col items-center gap-1 border px-0.5 py-1 transition-colors",
                          isWrong
                            ? "border-red-400 bg-red-500/20"
                            : isActive
                              ? "border-phosphor bg-phosphor/20 shadow-[0_0_10px_rgba(51,255,51,0.28)]"
                              : isSolved
                                ? "border-phosphor/55 bg-phosphor/10"
                                : "border-phosphor/25 bg-phosphor/5 hover:border-phosphor/60",
                        )}
                      >
                        <CipherGlyphSvg letter={ch} className="size-5 text-phosphor" />
                        <span className={cn("text-xs font-bold leading-none", isSolved ? "text-phosphor" : "text-phosphor/45")}>
                          {isSolved ? ch : "_"}
                        </span>
                      </button>
                    );
                  })}
                </span>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={isPuzzleSolved}
                onClick={handleHint}
                className="min-h-9 border border-phosphor/35 bg-phosphor/5 px-3 text-[11px] tracking-wider text-phosphor/85 uppercase transition-colors hover:border-phosphor hover:bg-phosphor/15 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isEn ? "Hint 1 Letter" : "提示 1 个字母"}
              </button>
              <button
                type="button"
                onClick={handleResetPuzzle}
                className="min-h-9 border border-phosphor/25 bg-phosphor/5 px-3 text-[11px] tracking-wider text-phosphor/70 uppercase transition-colors hover:border-phosphor/60 hover:text-phosphor"
              >
                {isEn ? "Reset" : "重置本题"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {CIPHER_GLYPHS.map(({ letter }) => {
              const used = solvedSet.has(letter);
              return (
                <button
                  key={letter}
                  type="button"
                  disabled={used || !activeLetter}
                  onClick={() => handleGuess(letter)}
                  className={cn(
                    "min-h-9 border text-xs font-bold transition-colors",
                    used
                      ? "border-dashed border-phosphor/20 text-phosphor/30"
                      : "border-phosphor/30 bg-phosphor/5 text-phosphor hover:border-phosphor hover:bg-phosphor/20",
                  )}
                >
                  {letter}
                </button>
              );
            })}
          </div>

          {isPuzzleSolved ? (
            <div className="space-y-1 border border-phosphor bg-phosphor/14 p-3 text-xs leading-relaxed">
              <p className="font-bold text-phosphor">
                {isEn ? `DECRYPTED: ${puzzle.decodedEn}` : `破译完成：${puzzle.decodedEn}`}
              </p>
              {!isEn ? <p className="text-phosphor/85">{puzzle.decodedZh}</p> : null}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* TAB 3: A-Z REFERENCE & FILM CIPHERS */}
      {subTab === "ref" ? (
        <div className="space-y-5">
          <div>
            <h3 className="text-xs font-bold tracking-[0.14em] text-phosphor uppercase">
              {isEn ? "26-Letter Geometric Cipher Key" : "26 字母几何密码代换表 (Cipher Key)"}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-phosphor/70">
              {isEn
                ? "Click any letter to append it directly to the Encoder input:"
                : "点击任意字母可直接追加到「加密生成」输入框："}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-1.5 text-xs">
              {RIDDLER_CIPHER_ALPHABET.map((item) => {
                const glyph = GLYPH_MAP[item.letter];
                return (
                  <button
                    key={item.letter}
                    type="button"
                    onClick={() => {
                      setPlainText((prev) => (prev + item.letter).slice(0, 72));
                      setFeedback(isEn ? `Appended ${item.letter} to Encoder` : `已追加字母 ${item.letter} 到加密框`);
                    }}
                    className="flex items-center justify-between gap-2 border border-phosphor/20 bg-phosphor/5 px-2.5 py-1.5 text-left transition-colors hover:border-phosphor hover:bg-phosphor/15"
                  >
                    <span className="font-bold text-phosphor">{item.letter}</span>
                    <CipherGlyphSvg letter={item.letter} className="size-5 text-phosphor" />
                    <span className="truncate text-[10px] text-phosphor/65">
                      {isEn ? (glyph?.en ?? item.shapeName) : (glyph?.zh ?? item.shapeName)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-phosphor/20 pt-4">
            <h3 className="text-xs font-bold tracking-[0.14em] text-phosphor uppercase">
              {isEn ? "Film Ciphers & Verbatim Decryptions" : "全片核心密电逐字破译对照"}
            </h3>
            <div className="mt-3 space-y-3">
              {DECODED_MESSAGES.map((msg) => (
                <div key={msg.id} className="border border-phosphor/20 bg-phosphor/5 p-3 text-xs">
                  <p className="font-bold text-phosphor">{isEn ? msg.sourceEn : msg.source}</p>
                  <p className="text-[10px] text-phosphor/60">{msg.sourceEn}</p>
                  <p className="mt-2 font-mono text-phosphor/85">
                    {isEn ? "Decrypted: " : "原文解密："}
                    {msg.decodedEn}
                  </p>
                  {!isEn ? <p className="mt-1 text-phosphor/90">{msg.decodedZh}</p> : null}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
