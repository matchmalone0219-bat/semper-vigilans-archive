import { TriangleAlert } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function AppErrorComponent() {
  const { locale } = useI18n();
  const isZh = locale === "zh";
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 bg-bg px-6 text-center text-fg" aria-labelledby="archive-error-title">
      <span className="text-muted" aria-hidden="true">
        <TriangleAlert className="size-10" strokeWidth={1.5} />
      </span>
      <div role="alert">
        <h1 id="archive-error-title" className="font-sans text-2xl font-black tracking-tight">
          {isZh ? "档案中断" : "Archive Interrupted"}
        </h1>
        <p className="mt-3 max-w-md text-sm text-muted">
          {isZh ? "这一页暂时无法显示。可以重新载入，或返回档案首页。" : "This page could not be displayed. Reload it or return to the archive home."}
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => window.location.reload()} className="inline-flex min-h-11 items-center justify-center border border-fg/30 bg-elevated px-5 py-2 text-sm font-semibold hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fg">
          {isZh ? "重新载入" : "Reload Page"}
        </button>
        <a href={import.meta.env.BASE_URL} className="inline-flex min-h-11 items-center justify-center px-5 py-2 text-sm underline underline-offset-4 hover:text-blood-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fg">
          {isZh ? "返回档案首页" : "Archive Home"}
        </a>
      </div>
    </main>
  );
}

export function AppNotFound() {
  const { locale } = useI18n();
  const isZh = locale === "zh";
  return (
    <main className="flex min-h-[70svh] flex-col items-center justify-center gap-4 px-6 pt-24 text-center text-fg" aria-labelledby="archive-missing-title">
      <p className="font-display text-sm font-semibold tracking-[0.3em] text-blood-text">404</p>
      <h1 id="archive-missing-title" className="font-sans text-2xl font-black tracking-tight">
        {isZh ? "没有这份档案" : "No Such Record"}
      </h1>
      <p className="max-w-md text-sm text-muted">
        {isZh ? "这个地址不存在，可能已被移动或输入有误。可以搜索档案，或返回首页。" : "This address does not exist. It may have moved or been mistyped. Search the archive or return home."}
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <a href={`${import.meta.env.BASE_URL}search`} className="inline-flex min-h-11 items-center justify-center border border-fg/30 bg-elevated px-5 py-2 text-sm font-semibold hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fg">
          {isZh ? "搜索档案" : "Search the Archive"}
        </a>
        <a href={import.meta.env.BASE_URL} className="inline-flex min-h-11 items-center justify-center px-5 py-2 text-sm underline underline-offset-4 hover:text-blood-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fg">
          {isZh ? "返回档案首页" : "Archive Home"}
        </a>
      </div>
    </main>
  );
}
