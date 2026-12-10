import { BRUCE_JOURNALS } from "@/lib/cases";
import { useI18n } from "@/lib/i18n";
import { BRUCE_JOURNALS_EN } from "@/lib/i18n/cases-en";
import "./gotham-journal.css";

export function GothamJournal({ entryId, onEntry }: { entryId: string; onEntry: (id: string) => void }) {
  const { locale } = useI18n();
  const en = locale === "en";
  const entry = BRUCE_JOURNALS.find((item) => item.id === entryId) ?? BRUCE_JOURNALS[0]!;
  const translated = BRUCE_JOURNALS_EN[entry.id];
  return <section className="gotham-journal" aria-label={en ? "The Gotham Project journal" : "《哥谭项目》日记阅读"}>
    <nav aria-label={en ? "Journal entries" : "日记篇章"}>{BRUCE_JOURNALS.map((item) => <button key={item.id} type="button"
      aria-pressed={item.id === entry.id} onClick={() => onEntry(item.id)}>{item.date} · {en ? BRUCE_JOURNALS_EN[item.id]?.day ?? item.day : item.day}</button>)}</nav>
    <article id={entry.id} data-journal-entry={entry.id}>
      <header><p>{en ? translated?.day ?? entry.day : entry.day} · {entry.date}</p><h3>{en ? translated?.title ?? entry.title : entry.title}</h3></header>
      <div className="gotham-journal-pages">
        <section><h4>{en ? "Chinese voiceover" : "中文独白"}</h4><blockquote data-journal-language="zh">{entry.excerptZh}</blockquote></section>
        <section lang="en"><h4>{en ? "Original English" : "英文原文"}</h4><blockquote data-journal-language="en">{entry.excerptEn}</blockquote></section>
      </div>
      <footer><h4>{en ? "Scene context & analysis" : "背景场景剖析"}</h4><p>{en ? translated?.context ?? entry.context : entry.context}</p></footer>
    </article>
  </section>;
}
