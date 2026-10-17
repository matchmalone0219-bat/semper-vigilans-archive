import { createRouter } from "@tanstack/react-router";
import { AppErrorComponent, AppNotFound } from "@/lib/error-component";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  const basepath = import.meta.env.BASE_URL.replace(/\/$/, "");
  return createRouter({
    routeTree,
    scrollRestoration: true,
    basepath,
    defaultErrorComponent: AppErrorComponent,
    defaultNotFoundComponent: AppNotFound,
  });
}

// Register the router type with TanStack Router directly. The static (GitHub Pages /
// EdgeOne) build regenerates routeTree.gen.ts without TanStack Start's Register block,
// which otherwise leaves search/params types as `any` and fails `npm run typecheck`.
declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
