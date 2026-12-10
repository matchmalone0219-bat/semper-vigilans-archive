/**
 * Mount once in `__root.tsx` so the Grok preview chrome can drive navigation
 * (and later receive registered routes). Noops without loading the bridge chunk
 * (or its `zod` dependency) when the app is not embedded in an iframe.
 */

import { useEffect } from "react";
import { useRouter } from "@tanstack/react-router";

export function PreviewHostBridge() {
  const router = useRouter();

  useEffect(() => {
    if (typeof window === "undefined" || window.parent === window) return;
    let active = true;
    let dispose: (() => void) | undefined;

    void import("@/lib/preview-host-bridge").then(
      ({ collectRoutePathsFromTree, installPreviewHostBridge }) => {
        if (!active) return;
        dispose = installPreviewHostBridge({
          navigate: (path) => {
            router.history.push(path);
          },
          getRoutePaths: () => collectRoutePathsFromTree(router.routeTree),
        });
      },
    );

    return () => {
      active = false;
      dispose?.();
    };
  }, [router]);

  return null;
}
