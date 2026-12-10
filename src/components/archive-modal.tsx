import { useEffect, useRef, type ReactElement } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import "./archive-modal.css";

export function ArchiveModal({
  label,
  onClose,
  children,
  portal = true,
}: {
  label: string;
  onClose: () => void;
  children: ReactElement;
  portal?: boolean;
}) {
  const content = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const closing = useRef(false);
  const closeTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  function hasCustomMotion(el: HTMLElement | null) {
    return (
      !el ||
      el.classList.contains("archive-lightbox") ||
      el.classList.contains("gallery-lightbox") ||
      el.classList.contains("reading-archive-dialog")
    );
  }

  function requestClose() {
    if (closing.current) return;
    const el = content.current;
    const reduced =
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (hasCustomMotion(el) || reduced) {
      onClose();
      return;
    }
    closing.current = true;
    overlayRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 150,
      easing: "ease-in",
      fill: "forwards",
    });
    const anim = el!.animate(
      [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: "translateY(6px) scale(0.99)" },
      ],
      { duration: 150, easing: "ease-in", fill: "forwards" },
    );
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      if (closeTimer.current) {
        clearTimeout(closeTimer.current);
        closeTimer.current = null;
      }
      onClose();
    };
    anim.finished.then(finish).catch(finish);
    closeTimer.current = window.setTimeout(finish, 180);
  }

  const overlay = <Dialog.Overlay ref={overlayRef} className="archive-modal-overlay fixed inset-0" />;
  const layer = (
    <Dialog.Content
      asChild
      ref={content}
      className="archive-modal-content"
      aria-modal="true"
      aria-label={label}
      onClickCapture={(event) => {
        const target = event.target as HTMLElement | null;
        const isBackdrop = Boolean(target?.hasAttribute("data-modal-backdrop"));
        if (!isBackdrop && !target?.closest("[data-modal-close]")) return;
        const el = content.current;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (hasCustomMotion(el) || reduced) return;
        event.preventDefault();
        event.stopPropagation();
        requestClose();
      }}
      onOpenAutoFocus={(event) => {
        event.preventDefault();
        returnFocus.current =
          document.activeElement instanceof HTMLElement ? document.activeElement : null;
        const target =
          content.current?.querySelector<HTMLElement>("[data-modal-close]") ?? content.current;
        target?.focus({ preventScroll: true });
      }}
      onCloseAutoFocus={(event) => {
        event.preventDefault();
        // Closing can race with the action that closed it (e.g. resuming a saved
        // reading position focuses the restored heading). If focus has already
        // moved somewhere deliberate outside the dialog, leave it there.
        const current = document.activeElement;
        if (
          current instanceof HTMLElement &&
          current !== document.body &&
          current.isConnected &&
          !content.current?.contains(current)
        ) {
          return;
        }
        const previous = returnFocus.current;
        if (
          previous?.isConnected &&
          !previous.closest("[inert]") &&
          !previous.matches(":disabled")
        ) {
          previous.focus({ preventScroll: true });
        }
      }}
    >
      {children}
    </Dialog.Content>
  );

  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) requestClose();
      }}
    >
      {portal ? (
        <Dialog.Portal>
          {overlay}
          {layer}
        </Dialog.Portal>
      ) : (
        <>
          {overlay}
          {layer}
        </>
      )}
    </Dialog.Root>
  );
}
