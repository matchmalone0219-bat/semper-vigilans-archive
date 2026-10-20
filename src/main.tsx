import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { getRouter } from "./router";

// Static HTML supplies metadata before JavaScript loads; HeadContent owns it after mounting.
for (const tag of document.head.querySelectorAll('title, meta[name="description"], meta[property^="og:"], meta[name="twitter:card"], link[rel="canonical"]')) {
  tag.remove();
}

createRoot(document.getElementById("root")!).render(
  <RouterProvider router={getRouter()} />,
);
