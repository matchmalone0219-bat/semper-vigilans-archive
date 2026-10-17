import { useRef, type ReactElement } from "react";
import * as Dialog from "@radix-ui/react-dialog";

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
  const returnFocus = useRef<HTMLElement | null>(null);
  const overlay = <Dialog.Overlay className="fixed inset-0" />;
  const layer = (
    <Dialog.Content
      asChild
      ref={content}
      aria-modal="true"
      aria-label={label}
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
        if (!open) onClose();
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
