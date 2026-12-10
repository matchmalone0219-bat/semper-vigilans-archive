import { ArchiveExplorer } from "@/components/archive-explorer";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, MapPin, Shuffle } from "lucide-react";
import { PLACE_MAP, PLACES } from "@/lib/places";
import { getPerson } from "@/lib/people";
import { STATUS_LABEL } from "@/lib/relations";
import { cn } from "@/lib/cn";
import { pageTitle } from "@/lib/film";
import { CITIES } from "@/lib/craft";
import { ARKHAM_SCENE } from "@/lib/cases";
import { ArkhamSceneBody } from "@/components/case-file-article";
import { useI18n } from "@/lib/i18n";
import { ARKHAM_SCENE_EN } from "@/lib/i18n/cases-en";
import { getLocalizedPlace, PLACES_EN } from "@/lib/i18n/places-en";
import { PEOPLE_EN } from "@/lib/i18n/people-en";

export const Route = createFileRoute("/places/$id")({
  head: ({ params }) => {
    const place = PLACE_MAP[params.id];
    return { meta: [{ title: pageTitle(place?.name ?? "地点", PLACES_EN[params.id]?.name) }] };
  },
  component: PlacePage,
});

function PlacePage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { locale, t } = useI18n();
  const rawPlace = PLACE_MAP[id];

  if (!rawPlace) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <p className="font-display text-sm font-semibold tracking-[0.28em] text-blood uppercase">
          Missing
        </p>
        <h1 className="mt-3 font-sans text-4xl font-black tracking-tight">
          {locale === "zh" ? "没有这个地点" : "Location Not Found"}
        </h1>
        <p className="mt-4">
          <Link to="/places" className="text-fg underline-offset-4 hover:underline">
            {locale === "zh" ? "回到地点" : "Return to Locations"}
          </Link>
        </p>
      </main>
    );
  }

  const place = getLocalizedPlace(rawPlace, locale);
  const aboveGround = rawPlace.beneath ? PLACE_MAP[rawPlace.beneath] : undefined;
  const undergroundPlaces = PLACES.filter((entry) => entry.beneath === rawPlace.id);
  const below = rawPlace.above ? PLACE_MAP[rawPlace.above] : undefined;
  const upperPlaces = PLACES.filter((entry) => entry.above === rawPlace.id);
  const people = rawPlace.people.map((pid) => getPerson(pid)).filter(Boolean);
  const placeIndex = PLACES.findIndex((p) => p.id === rawPlace.id);
  const previous = PLACES[(placeIndex - 1 + PLACES.length) % PLACES.length];
  const next = PLACES[(placeIndex + 1) % PLACES.length];
  const prevName = locale === "zh" ? previous.name : (PLACES_EN[previous.id]?.name ?? previous.name);
  const nextName = locale === "zh" ? next.name : (PLACES_EN[next.id]?.name ?? next.name);

  const openRandomPlace = () => {
    const choices = PLACES.filter((entry) => entry.id !== rawPlace.id);
    const random = choices[Math.floor(Math.random() * choices.length)];
    if (random) void navigate({ to: "/places/$id", params: { id: random.id } });
  };

  const filmingLocations = CITIES.flatMap((city) =>
    city.pins
      .filter((pin) => pin.placeId === rawPlace.id)
      .map((pin) => ({ ...pin, cityName: city.city, cityEn: city.cityEn })),
  );

  return (
    <main className="archive-refined archive-detail-page">
      <header className="relative isolate overflow-hidden border-b border-fg/10">
        <img src={place.image} alt="" className="absolute inset-0 size-full object-cover opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/70 to-bg/40" />
        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-24">
          <p className="font-display text-sm font-semibold tracking-[0.28em] text-blood uppercase">
            {place.status} · {place.nameEn}
          </p>
          <h1 className="mt-4 font-sans text-4xl font-black tracking-tight [overflow-wrap:anywhere] sm:text-6xl">
            {place.name}
          </h1>
          <p className="mt-3 text-lg text-muted">{place.also}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-faint">
            <span>
              <Link to="/places" className="hover:text-fg">
                {locale === "zh" ? "地点" : "Locations"}
              </Link>
              <span className="mx-2">/</span>
              <span>{place.works}</span>
            </span>
            <span className="text-fg/20">|</span>
            <Link
              to="/craft"
              hash="map"
              className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-blood"
            >
              <MapPin className="size-3.5" />
              {locale === "zh" ? "英国取景巡礼地图" : "UK Filming Location Map"}
            </Link>
          </div>
        </div>
      </header>

      <nav
        aria-label={locale === "zh" ? "地点档案浏览" : "Location dossier navigation"}
        className="archive-dossier-nav border-b border-fg/10 bg-surface/50"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-2 px-4 sm:grid-cols-[1fr_auto_1fr] sm:px-6">
          <Link
            to="/places/$id"
            params={{ id: previous.id }}
            className="archive-row-link flex min-w-0 items-center gap-3 py-4 pr-4"
          >
            <ArrowLeft className="size-4 shrink-0" />
            <span className="min-w-0">
              <span className="block text-xs tracking-[0.12em] text-faint uppercase">
                {locale === "zh" ? "上一地点" : "Previous"}
              </span>
              <span className="block font-sans text-sm font-black">{prevName}</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={openRandomPlace}
            className="archive-row-link order-3 col-span-2 flex min-h-11 items-center justify-center gap-2 border-t border-fg/10 px-6 py-3 text-xs tracking-[0.16em] text-muted uppercase sm:order-none sm:col-span-1 sm:border-t-0"
          >
            <Shuffle className="size-4" />
            {locale === "zh" ? "随机地点" : "Random Place"}
          </button>
          <Link
            to="/places/$id"
            params={{ id: next.id }}
            className="archive-row-link flex min-w-0 items-center justify-end gap-3 py-4 pl-4 text-right"
          >
            <span className="min-w-0">
              <span className="block text-xs tracking-[0.12em] text-faint uppercase">
                {locale === "zh" ? "下一地点" : "Next"}
              </span>
              <span className="block font-sans text-sm font-black">{nextName}</span>
            </span>
            <ArrowRight className="size-4 shrink-0" />
          </Link>
        </div>
      </nav>

      <div className="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:px-6 sm:py-16">
        <ArchiveExplorer key={rawPlace.id} origin={`place:${rawPlace.id}`} />
        <section className="max-w-3xl space-y-5">
          {place.body.map((p) => (
            <p key={p.slice(0, 20)} className="text-pretty leading-relaxed text-muted">
              {p}
            </p>
          ))}
        </section>

        {aboveGround || undergroundPlaces.length > 0 ? (
          <section>
            <h2 className="font-display text-sm font-semibold tracking-[0.28em] text-blood uppercase">
              {locale === "zh" ? "地上与地下" : "Above and Below Ground"}
            </h2>
            <div className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
              {(aboveGround ? [aboveGround] : undergroundPlaces).map((entry) => {
                const related = getLocalizedPlace(entry, locale);
                return (
                  <Link key={entry.id} to="/places/$id" params={{ id: entry.id }} className="archive-record archive-row-link block min-w-0 py-5 [overflow-wrap:anywhere]">
                    <span className="block text-xs text-blood">
                      {aboveGround ? (locale === "zh" ? "上方建筑" : "Building Above") : (locale === "zh" ? "正下方的地下空间" : "Directly Beneath")}
                    </span>
                    <span className="mt-2 block font-sans text-lg font-black">{related.name}</span>
                    <span className="mt-1 block text-sm text-muted">{related.also}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        ) : null}

        {below || upperPlaces.length > 0 ? (
          <section>
            <h2 className="font-display text-sm font-semibold tracking-[0.28em] text-blood uppercase">
              {locale === "zh" ? "楼内空间" : "Within the Building"}
            </h2>
            <div className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
              {(below ? [below] : upperPlaces).map((entry) => (
                <Link key={entry.id} to="/places/$id" params={{ id: entry.id }} className="archive-record archive-row-link block min-w-0 py-5 [overflow-wrap:anywhere]">
                  <span className="block text-xs text-blood">{below ? (locale === "zh" ? "下方场所" : "Venue Below") : (locale === "zh" ? "顶部豪宅" : "Penthouse Above")}</span>
                  <span className="mt-2 block font-sans text-lg font-black">{getLocalizedPlace(entry, locale).name}</span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {people.length > 0 ? (
          <section>
            <h2 className="font-display text-sm font-semibold tracking-[0.28em] text-blood uppercase">
              {locale === "zh" ? "相关人物" : "Connected Characters"}
            </h2>
            <ul className="mt-6 grid gap-x-8 sm:grid-cols-2">
              {people.map((p) => {
                if (!p) return null;
                const enPerson = PEOPLE_EN[p.id];
                const pName = locale === "zh" ? p.name : (enPerson?.name ?? p.name);
                const pSub = locale === "zh" ? p.sub : (enPerson?.sub ?? p.sub);
                const pStatus = locale === "zh" ? STATUS_LABEL[p.status] : t.meta.status[p.status];

                return (
                  <li key={p.id} className="archive-record min-w-0">
                    <Link
                      to="/people/$id"
                      params={{ id: p.id }}
                      className="archive-row-link flex h-full min-w-0 items-center gap-4 py-5"
                    >
                      {p.portrait ? (
                        <img
                          src={p.portrait.src}
                          alt=""
                          className={cn(
                            "size-16 shrink-0 object-cover",
                            (p.status === "dead" || p.status === "rumor") && "grayscale",
                          )}
                        />
                      ) : null}
                      <span className="min-w-0 [overflow-wrap:anywhere]">
                        <p className="font-display text-xs font-semibold tracking-[0.12em] text-faint uppercase">
                          {pStatus}
                        </p>
                        <p className="mt-1 font-sans text-xl font-black tracking-tight">{pName}</p>
                        <p className="text-sm text-muted">{pSub}</p>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        {filmingLocations.length > 0 ? (
          <section>
            <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="font-display text-sm font-semibold tracking-[0.28em] text-blood uppercase">
                {locale === "zh" ? "英国实景取景巡礼" : "UK Real-World Filming Locations"}
              </h2>
              <Link
                to="/craft"
                hash="map"
                className="archive-row-link inline-flex min-h-11 items-center gap-1 text-xs text-muted"
              >
                <MapPin className="size-3.5" />
                {locale === "zh" ? "查看完整巡礼地图" : "View Full Location Map"}
              </Link>
            </div>
            <ul className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
              {filmingLocations.map((loc) => (
                <li
                  key={loc.id}
                  className="archive-record min-w-0"
                >
                  <Link to="/craft" hash={loc.id} className="archive-row-link group block h-full py-5 [overflow-wrap:anywhere]">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <span className="font-display text-xs font-semibold tracking-wider text-blood uppercase">
                        {locale === "zh" ? `${loc.cityName} · ${loc.cityEn}` : loc.cityEn}
                      </span>
                      <span className="font-mono text-xs text-faint">{loc.work}</span>
                    </div>
                    <h3 className="mt-2 font-sans text-lg font-black tracking-tight group-hover:text-blood">
                      {locale === "zh" ? loc.name : loc.nameEn}
                      {locale === "zh" ? (
                        <span className="ml-2 text-sm font-normal text-muted">({loc.nameEn})</span>
                      ) : null}
                    </h3>
                    <p className="mt-1 font-mono text-xs text-faint">
                      {locale === "zh" ? `戏中设定：${loc.filmAs}` : `Depicted As: ${loc.filmAs}`}
                    </p>
                    <p className="mt-3 line-clamp-3 text-pretty text-xs leading-relaxed text-muted">
                      {loc.body}
                    </p>
                    <p className="mt-3 text-xs leading-relaxed text-faint">📍 {loc.visit}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {rawPlace.id === "arkham" ? (
          <section id="arkham-interrogation" className="scroll-mt-24 border-t border-fg/10 pt-12 sm:pt-16">
            <div className="border-b border-blood/40 pb-4">
              <p className="font-display text-sm font-semibold tracking-[0.28em] text-blood-text uppercase">
                Deleted Scene · Arkham Dossier
              </p>
              <h2 className="mt-2 font-sans text-2xl font-black tracking-tight sm:text-3xl">
                {locale === "zh" ? ARKHAM_SCENE.title : ARKHAM_SCENE_EN.title}
              </h2>
              <p className="mt-2 text-sm text-muted">
                {locale === "zh"
                  ? `${ARKHAM_SCENE.titleEn} · ${ARKHAM_SCENE.actors}`
                  : ARKHAM_SCENE_EN.actors}
              </p>
            </div>
            {/* The dossier image above already shows Arkham, so the scene is told without its still. */}
            <div className="mt-6">
              <ArkhamSceneBody isEn={locale !== "zh"} layout="stacked" image={false} />
            </div>
          </section>
        ) : null}

        <p className="text-sm text-faint">
          {locale === "zh" ? (
            <>
              城里的事先按发生顺序写在{" "}
              <Link to="/recap" hash="gotham-timeline" className="text-fg underline-offset-4 hover:underline">
                哥谭时间轴
              </Link>
              。
            </>
          ) : (
            <>
              Chronological narrative events are documented across the{" "}
              <Link to="/recap" hash="gotham-timeline" className="text-fg underline-offset-4 hover:underline">
                Gotham Timeline
              </Link>
              .
            </>
          )}
        </p>
      </div>
    </main>
  );
}
