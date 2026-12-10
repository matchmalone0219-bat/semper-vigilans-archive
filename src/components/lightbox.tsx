import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import type { Still } from "@/lib/gallery";
import { cn } from "@/lib/cn";
import { ArchiveModal } from "@/components/archive-modal";
import "./exploration-feedback.css";

function motionAllowed() { return !window.matchMedia("(prefers-reduced-motion: reduce)").matches; }

export function Lightbox({
  items,
  index,
  onClose,
  onIndex,
  locale = "zh",
  thumbnail,
}: {
  locale?: "zh" | "en";
  thumbnail?: HTMLImageElement | null;
  items: Still[];
  index: number;
  onClose: () => void;
  onIndex: (next: number) => void;
}) {
  const isZh = locale === "zh";
  const item = items[index];
  const hasPrev = index > 0;
  const hasNext = index < items.length - 1;
  const touchStartX = useRef<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const feedback = thumbnail !== undefined;
  const origin = useRef(thumbnail);
  const imageRef = useRef<HTMLImageElement>(null);
  const imageMotion = useRef<Animation | null>(null);
  const closeTimer = useRef<number | null>(null);
  const closeRequested = useRef(false);
  const closeFinished = useRef(false);
  const [closing, setClosing] = useState(false);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const lastAnimatedSrc = useRef<string | null>(null);
  const previousIndex = useRef(index);
  const direction = useRef(0);
  const zoomPoint = useRef({ x: 0.5, y: 0.5 });
  if (index !== previousIndex.current) {
    direction.current = index > previousIndex.current ? 1 : -1;
    previousIndex.current = index;
  }
  const originTransform = useCallback(() => {
    const image = imageRef.current;
    const source = origin.current;
    if (!image || !source?.isConnected || !image.naturalWidth) return null;
    const from = source.getBoundingClientRect();
    const to = image.getBoundingClientRect();
    if (!from.width || !from.height || from.bottom <= 0 || from.top >= innerHeight) return null;
    const fit = Math.min(to.width / image.naturalWidth, to.height / image.naturalHeight);
    const scale = Math.min(from.width / (image.naturalWidth * fit), from.height / (image.naturalHeight * fit));
    return `translate(${from.x + from.width / 2 - to.x - to.width / 2}px, ${from.y + from.height / 2 - to.y - to.height / 2}px) scale(${scale})`;
  }, []);
  const revealImage = useCallback(() => {
    const image = imageRef.current;
    if (!feedback || !image?.naturalWidth || closeRequested.current) return;
    setLoadedSrc(image.getAttribute("src"));
    setFailedSrc(null);
    if (lastAnimatedSrc.current === item?.src) return;
    lastAnimatedSrc.current = item?.src ?? null;
    imageMotion.current?.cancel();
    if (!motionAllowed()) return;
    const from = direction.current ? `translateX(${direction.current * 28}px)` : originTransform() ?? "scale(0.98)";
    imageMotion.current = image.animate([
      { transform: from, opacity: direction.current ? 0 : 0.6 },
      { transform: "none", opacity: 1 },
    ], { duration: direction.current ? 180 : 320, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
  }, [feedback, item?.src, originTransform]);
  function finishClose() {
    if (closeFinished.current) return;
    closeFinished.current = true;
    if (closeTimer.current) clearTimeout(closeTimer.current);
    onClose();
  }
  function requestClose() {
    if (!feedback || !motionAllowed()) { onClose(); return; }
    if (closeRequested.current) return;
    closeRequested.current = true;
    setClosing(true);
    const image = imageRef.current;
    const current = image ? getComputedStyle(image) : null;
    const from = { transform: current?.transform ?? "none", opacity: current?.opacity ?? "1" };
    imageMotion.current?.cancel();
    const to = !isZoomed ? originTransform() : null;
    if (image?.naturalWidth) {
      imageMotion.current = image.animate([
        from,
        { transform: to ?? "scale(0.98)", opacity: to ? 0.4 : 0 },
      ], { duration: 240, easing: "cubic-bezier(0.4, 0, 0.8, 0.2)" });
      imageMotion.current.finished.then(finishClose).catch(() => {});
    }
    closeTimer.current = window.setTimeout(finishClose, 300);
  }
  function move(next: number) {
    if (closeRequested.current || isZoomed || next < 0 || next >= items.length) return;
    onIndex(next);
  }
  function toggleZoom(point = { x: 0.5, y: 0.5 }) {
    if (closeRequested.current || (feedback && !imageRef.current?.naturalWidth)) return;
    if (feedback) imageMotion.current?.cancel();
    zoomPoint.current = point;
    setIsZoomed(value => !value);
  }
  function zoomAt(event: React.MouseEvent<HTMLImageElement>) {
    if (!feedback || isZoomed) { toggleZoom(); return; }
    const image = event.currentTarget;
    if (!image.naturalWidth) return;
    const bounds = image.getBoundingClientRect();
    const fit = Math.min(bounds.width / image.naturalWidth, bounds.height / image.naturalHeight);
    const width = image.naturalWidth * fit, height = image.naturalHeight * fit;
    toggleZoom({
      x: Math.max(0, Math.min(1, (event.clientX - bounds.x - (bounds.width - width) / 2) / width)),
      y: Math.max(0, Math.min(1, (event.clientY - bounds.y - (bounds.height - height) / 2) / height)),
    });
  }
  useEffect(() => {
    if (imageRef.current?.complete) revealImage();
  }, [index, revealImage]);
  useEffect(() => () => {
    imageMotion.current?.cancel();
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);

  useEffect(() => {
    setIsZoomed(false);
  }, [index]);

  useLayoutEffect(() => {
    if (isZoomed && stageRef.current) {
      const stage = stageRef.current, image = imageRef.current;
      if (feedback && image) {
        stage.scrollLeft = image.offsetLeft + image.clientWidth * zoomPoint.current.x - stage.clientWidth / 2;
        stage.scrollTop = image.offsetTop + image.clientHeight * zoomPoint.current.y - stage.clientHeight / 2;
      } else {
        stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2;
        stage.scrollTop = (stage.scrollHeight - stage.clientHeight) / 2;
      }
    } else if (feedback && stageRef.current) {
      stageRef.current.scrollLeft = 0;
      stageRef.current.scrollTop = 0;
    }
  }, [feedback, isZoomed]);

  if (!item) return null;

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current =
      !isZoomed && e.touches.length === 1 ? (e.touches[0]?.clientX ?? null) : null;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (isZoomed) {
      touchStartX.current = null;
      return;
    }
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0]?.clientX ?? null;
    if (touchEndX === null) return;
    const diff = touchStartX.current - touchEndX;
    if (Math.abs(diff) > 40) {
      if (diff > 0 && hasNext) {
        move(index + 1);
      } else if (diff < 0 && hasPrev) {
        move(index - 1);
      }
    }
    touchStartX.current = null;
  }

  return (
    <ArchiveModal label={item.title} onClose={requestClose}>
    <div
      className={cn("archive-lightbox fixed inset-0 z-[120] flex flex-col bg-bg/95 backdrop-blur-md", feedback && "gallery-lightbox")}
      data-closing={closing}
      data-loading={feedback && loadedSrc !== item.src}
      onClickCapture={(event) => {
        if (closing) { event.preventDefault(); event.stopPropagation(); }
      }}
      onKeyDown={(event) => {
        if (closing && event.key !== "Tab") { event.preventDefault(); event.stopPropagation(); return; }
        const target = event.target;
        if (event.defaultPrevented || event.repeat || event.nativeEvent.isComposing || event.metaKey || event.ctrlKey || event.altKey ||
          (target instanceof HTMLElement && (target.isContentEditable || target.closest("input, textarea, select")))) return;
        const key = event.key.toLowerCase();
        if ((key === "arrowleft" || key === "a") && hasPrev && !isZoomed) {
          event.preventDefault();
          event.stopPropagation();
          move(index - 1);
        } else if ((key === "arrowright" || key === "d") && hasNext && !isZoomed) {
          event.preventDefault();
          event.stopPropagation();
          move(index + 1);
        } else if (key === "z") {
          event.preventDefault();
          event.stopPropagation();
          toggleZoom();
        }
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={() => {
        touchStartX.current = null;
      }}
    >
      {/* Top bar */}
      <div className="gallery-lightbox-chrome flex items-center justify-between border-b border-fg/10 bg-surface/60 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <span className="min-w-0 truncate font-display text-[11px] font-bold tracking-[0.24em] text-blood-text uppercase">
            GCPD ARCHIVE // STILL VIEWER
          </span>
          <span className="shrink-0 border border-fg/20 bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted">
            {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
          </span>
        </div>

        {/* Keyboard hints for desktop */}
        <div className="hidden items-center gap-3 font-mono text-[10px] text-faint md:flex">
          <span>
            <kbd className="border border-fg/20 px-1 py-0.5 text-muted">A</kbd> /{" "}
            <kbd className="border border-fg/20 px-1 py-0.5 text-muted">D</kbd>{" "}
            {isZh ? "切换" : "Browse"}
          </span>
          <span>·</span>
          <span>
            <kbd className="border border-fg/20 px-1 py-0.5 text-muted">Z</kbd>{" "}
            {isZh ? "缩放" : "Zoom"}
          </span>
          <span>·</span>
          <span>
            <kbd className="border border-fg/20 px-1 py-0.5 text-muted">ESC</kbd>{" "}
            {isZh ? "关闭" : "Close"}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleZoom()}
            className="grid size-11 shrink-0 place-items-center text-muted transition-colors hover:bg-surface hover:text-fg focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blood"
            aria-label={
              isZoomed ? (isZh ? "还原原始大小" : "Reset zoom") : isZh ? "放大查看" : "Zoom in"
            }
            title={
              isZoomed
                ? isZh
                  ? "还原原始大小 (Z)"
                  : "Reset zoom (Z)"
                : isZh
                  ? "放大查看细节 (Z)"
                  : "Zoom in (Z)"
            }
          >
            {isZoomed ? <ZoomOut className="size-5" /> : <ZoomIn className="size-5" />}
          </button>
          <button
            type="button"
            onClick={requestClose}
            data-modal-close
            className="grid size-11 shrink-0 place-items-center text-muted transition-colors hover:bg-surface hover:text-fg focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blood"
            aria-label={isZh ? "关闭" : "Close"}
          >
            <X className="size-5" />
          </button>
        </div>
      </div>

      {/* Main Image Stage */}
      <div
        ref={stageRef}
        data-zoomed={isZoomed}
        className={cn(
          "relative flex min-h-0 flex-1 items-center justify-center",
          feedback && "gallery-image-stage",
          isZoomed ? "overflow-auto p-4" : "overflow-hidden px-4 py-2 sm:px-16",
        )}
      >
        {hasPrev && !isZoomed ? (
          <button
            type="button"
            onClick={() => move(index - 1)}
            className="absolute left-2 z-10 grid size-11 place-items-center rounded-none bg-surface/60 text-muted backdrop-blur-sm transition-colors hover:bg-surface hover:text-fg sm:left-4"
            aria-label={isZh ? "上一张" : "Previous image"}
          >
            <ChevronLeft className="size-7" />
          </button>
        ) : null}
        <img
          key={item.src}
          ref={imageRef}
          onLoad={revealImage}
          onError={() => { if (feedback) setFailedSrc(item.src); }}
          src={item.src}
          alt={item.caption}
          onClick={zoomAt}
          className={cn(
            "select-none",
            feedback ? "gallery-lightbox-image" : "transition-all duration-200",
            isZoomed
              ? "my-auto h-auto max-h-none w-[170vw] max-w-[2200px] cursor-zoom-out object-contain sm:w-[130vw]"
              : "h-full w-full cursor-zoom-in object-contain",
          )}
          draggable={false}
        />
        {feedback && failedSrc === item.src ? <p role="status" className="absolute text-sm text-muted">{isZh ? "图片暂时无法显示" : "Image unavailable"}</p> : null}
        {hasNext && !isZoomed ? (
          <button
            type="button"
            onClick={() => move(index + 1)}
            className="absolute right-2 z-10 grid size-11 place-items-center rounded-none bg-surface/60 text-muted backdrop-blur-sm transition-colors hover:bg-surface hover:text-fg sm:right-4"
            aria-label={isZh ? "下一张" : "Next image"}
          >
            <ChevronRight className="size-7" />
          </button>
        ) : null}
      </div>

      {/* Bottom Caption Bar */}
      <div className="gallery-lightbox-chrome shrink-0 border-t border-fg/10 bg-surface/80 px-4 py-3.5 backdrop-blur-sm sm:px-6 sm:py-4">
        <div className="mx-auto max-w-3xl">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <h2 className="font-sans text-base font-bold tracking-tight text-fg sm:text-lg">
              {item.title}
            </h2>
            {item.source ? (
              <p className="font-mono text-[11px] tracking-wider text-faint uppercase">
                {isZh ? "信源" : "Source"} // {item.source}
              </p>
            ) : null}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-muted sm:text-sm">{item.caption}</p>
        </div>
      </div>
    </div>
    </ArchiveModal>
  );
}
