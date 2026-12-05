import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import Reveal from "@/components/Reveal";
import CtaBand from "@/components/CtaBand";
import CategoryCard from "@/components/CategoryCard";
import ShowcaseLightbox from "@/components/ShowcaseLightbox";
import JsonLd from "@/components/JsonLd";
import { getProduct, type Product } from "@/lib/products";
import { breadcrumbSchema, localeUrl, ORG_ID } from "@/lib/schema";

type TD = { t: string; d: string };
type Step = TD & { alt: string };
type KV = { k: string; v: string };
type Faq = { q: string; a: string };

const IMG = "/images/factory";
const HERO = `${IMG}/hero-half-round-stock.webp`;
/** Photos for the 10 process steps, in the order of factory.process.steps. */
const STEP_IMGS = [
  "raw-bamboo-yard",
  "sorting-by-diameter",
  "boiling-sterilizing",
  "sun-drying",
  "drying-oven",
  "carbonizing-kiln",
  "drilling-half-round",
  "wiring-fence-rolls",
  "packing-woven-bag",
  "container-loading",
];
const OFFICE_IMGS = ["office-entrance", "office-lounge", "office-meeting-corner", "office-garden"];
const QC_IMGS = ["qc-diameter", "qc-diameter-half-round", "qc-moisture", "qc-roll-unrolled", "qc-wire-binding", "qc-surface-flaming"];
const GALLERY_IMGS = [
  "raw-white-bamboo",
  "workers-wiring",
  "warehouse-black-rolls",
  "warehouse-edging",
  "warehouse-moso-poles",
  "black-and-natural-rolls",
  "packing-naked-film",
  "container-tonkin",
];
const MADE_HERE = ["bamboo-fencing-edging", "bamboo-fence-panels", "decor-moso-bamboo-poles"];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "factory.meta" });
  const canonical = locale === "en" ? "/factory" : `/${locale}/factory`;
  return {
    title: t("title"),
    description: t("description"),
    alternates: { canonical },
    openGraph: { url: canonical, images: [{ url: HERO }] },
  };
}

export default async function FactoryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("factory");
  const tn = await getTranslations("nav");
  const tp = await getTranslations("products.names");
  const tt = await getTranslations("products.tags");

  const steps = t.raw("process.steps") as Step[];
  const qcItems = t.raw("qc.items") as TD[];
  const qcLabels = t.raw("qc.photos") as string[];
  const capRows = t.raw("capacity.rows") as string[][];
  const capCols = t.raw("capacity.cols") as string[];
  const terms = t.raw("capacity.terms") as KV[];
  const markets = t.raw("markets.items") as { n: string; l: string }[];
  const green = t.raw("green.items") as TD[];
  const officeLabels = t.raw("office.labels") as string[];
  const galleryLabels = t.raw("gallery.labels") as string[];
  const faqs = t.raw("faq.items") as Faq[];
  const madeHere = MADE_HERE.map((s) => getProduct(s)).filter(Boolean) as Product[];

  const pageUrl = localeUrl(locale, "/factory");
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      name: t("meta.title"),
      description: t("meta.description"),
      url: pageUrl,
      image: localeUrl("en", HERO),
      about: { "@id": ORG_ID },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    breadcrumbSchema([
      { name: tn("home"), url: localeUrl(locale, "/") },
      { name: t("hero.crumb"), url: pageUrl },
    ]),
  ];

  return (
    <>
      <JsonLd data={jsonLd} />

      {/* PAGE HERO */}
      <section className="page-hero">
        <div className="bg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={HERO} alt={t("hero.imageAlt")} />
        </div>
        <div className="container inner">
          <p className="crumbs">
            <Link href="/">{tn("home")}</Link> &nbsp;/&nbsp; {t("hero.crumb")}
          </p>
          <p className="eyebrow" style={{ color: "var(--leaf)" }}>
            {t("hero.eyebrow")}
          </p>
          <h1 className="display" style={{ color: "#fff", fontSize: "clamp(2.6rem,5.5vw,5rem)", maxWidth: "16ch" }}>
            {t("hero.title")}
          </h1>
          <p className="lead" style={{ color: "rgba(246,243,236,.9)", maxWidth: "56ch", marginTop: "18px" }}>
            {t("hero.lead")}
          </p>
        </div>
      </section>

      {/* INTRO + STATS */}
      <section className="section">
        <div className="container split">
          <Reveal>
            <p className="eyebrow">{t("intro.eyebrow")}</p>
            <h2 className="h2 balance" style={{ marginTop: "18px" }}>
              {t("intro.title")}
            </h2>
            <p className="lead pretty" style={{ marginTop: "20px" }}>
              {t("intro.p1")}
            </p>
            <p className="muted pretty" style={{ marginTop: "16px" }}>
              {t("intro.p2")}
            </p>
            <p className="muted pretty" style={{ marginTop: "16px" }}>
              {t("intro.p3")}
            </p>
          </Reveal>
          <Reveal className="media" delay={2}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${IMG}/warehouse-natural-rolls.webp`} alt={t("story.imageAlt")} />
          </Reveal>
        </div>
        <div className="container">
          <Reveal className="stats" style={{ marginTop: "clamp(40px,5vw,64px)" }}>
            <div className="stat">
              <div className="n">2017</div>
              <div className="l">{t("stats.since")}</div>
            </div>
            <div className="stat">
              <div className="n">10,000</div>
              <div className="l">{t("stats.area")}</div>
            </div>
            <div className="stat">
              <div className="n">≈ 36</div>
              <div className="l">{t("stats.team")}</div>
            </div>
            <div className="stat">
              <div className="n">≈ 300</div>
              <div className="l">{t("stats.containers")}</div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* HEAD OFFICE (Xiamen) */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal style={{ maxWidth: "62ch" }}>
            <p className="eyebrow">{t("office.eyebrow")}</p>
            <h2 className="h2" style={{ marginTop: "14px", fontSize: "clamp(1.7rem,3vw,2.4rem)" }}>
              {t("office.title")}
            </h2>
            <p className="lead pretty" style={{ marginTop: "12px" }}>
              {t("office.lead")}
            </p>
          </Reveal>
          <Reveal delay={1}>
            <ShowcaseLightbox images={OFFICE_IMGS.map((f, i) => ({ src: `${IMG}/${f}.webp`, label: officeLabels[i] }))} />
          </Reveal>
        </div>
      </section>

      {/* PROCESS */}
      <section className="section" style={{ background: "var(--bone-2)" }}>
        <div className="container">
          <div className="sec-head">
            <Reveal>
              <p className="eyebrow">{t("process.eyebrow")}</p>
              <h2 className="h2 balance" style={{ marginTop: "14px" }}>
                {t("process.title")}
              </h2>
            </Reveal>
            <Reveal as="p" className="muted measure-sm" delay={1}>
              {t("process.lead")}
            </Reveal>
          </div>
          <ol className="factory-steps">
            {steps.map((s, i) => (
              <Reveal as="li" key={i} delay={i % 2}>
                <div className="ph">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img loading="lazy" src={`${IMG}/${STEP_IMGS[i]}.webp`} alt={s.alt} />
                </div>
                <div className="body">
                  <span className="num">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="h4">{s.t}</h3>
                  <p className="muted pretty">{s.d}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* QUALITY CONTROL */}
      <section className="section">
        <div className="container">
          <Reveal style={{ maxWidth: "62ch" }}>
            <p className="eyebrow">{t("qc.eyebrow")}</p>
            <h2 className="h2" style={{ marginTop: "14px", fontSize: "clamp(1.7rem,3vw,2.4rem)" }}>
              {t("qc.title")}
            </h2>
            <p className="lead pretty" style={{ marginTop: "12px" }}>
              {t("qc.lead")}
            </p>
          </Reveal>
          <Reveal as="div" className="grade-grid" delay={1}>
            {qcItems.map((o, i) => (
              <div className="grade-card" key={o.t}>
                <div className="num">{String(i + 1).padStart(2, "0")}</div>
                <h3 className="h4">{o.t}</h3>
                <p className="muted">{o.d}</p>
              </div>
            ))}
          </Reveal>
          <Reveal delay={1}>
            <ShowcaseLightbox images={QC_IMGS.map((f, i) => ({ src: `${IMG}/${f}.webp`, label: qcLabels[i] }))} />
          </Reveal>
        </div>
      </section>

      {/* CAPACITY + TERMS */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal style={{ maxWidth: "62ch" }}>
            <p className="eyebrow">{t("capacity.eyebrow")}</p>
            <h2 className="h2" style={{ marginTop: "14px", fontSize: "clamp(1.7rem,3vw,2.4rem)" }}>
              {t("capacity.title")}
            </h2>
            <p className="lead pretty" style={{ marginTop: "12px" }}>
              {t("capacity.lead")}
            </p>
          </Reveal>
          <Reveal as="div" className="size-chart-wrap" delay={1}>
            <table className="size-chart">
              <thead>
                <tr>
                  {capCols.map((c) => (
                    <th key={c}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {capRows.map((row, i) => (
                  <tr key={i}>
                    {row.map((cell, j) => (
                      <td key={j}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
          <Reveal style={{ maxWidth: "960px" }}>
            <table className="spec" style={{ marginTop: "28px" }}>
              <tbody>
                {terms.map((row) => (
                  <tr key={row.k}>
                    <th>{row.k}</th>
                    <td>{row.v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
        </div>
      </section>

      {/* MARKETS (DARK) */}
      <section className="section dark">
        <div className="container">
          <Reveal className="center" style={{ maxWidth: "60ch", marginInline: "auto" }}>
            <p className="eyebrow eyebrow--center" style={{ justifyContent: "center" }}>
              {t("markets.eyebrow")}
            </p>
            <h2 className="h2 balance" style={{ marginTop: "16px" }}>
              {t("markets.title")}
            </h2>
            <p className="muted" style={{ marginTop: "14px" }}>
              {t("markets.lead")}
            </p>
          </Reveal>
          <Reveal className="stats" style={{ marginTop: "clamp(40px,5vw,64px)" }}>
            {markets.map((m) => (
              <div className="stat" key={m.l}>
                <div className="n">
                  {m.n}
                  <span className="u">%</span>
                </div>
                <div className="l">{m.l}</div>
              </div>
            ))}
          </Reveal>
          <p className="muted center" style={{ marginTop: "18px", fontSize: ".86rem" }}>
            {t("markets.note")}
          </p>
        </div>
      </section>

      {/* STORY */}
      <section className="section">
        <div className="container split rev">
          <Reveal className="media" delay={1}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img loading="lazy" src={`${IMG}/warehouse-black-rolls-2.webp`} alt={galleryLabels[2]} />
          </Reveal>
          <Reveal>
            <p className="eyebrow">{t("story.eyebrow")}</p>
            <h2 className="h2 balance" style={{ marginTop: "18px" }}>
              {t("story.title")}
            </h2>
            <p className="lead pretty" style={{ marginTop: "20px" }}>
              {t("story.p1")}
            </p>
            <p className="muted pretty" style={{ marginTop: "16px" }}>
              {t("story.p2")}
            </p>
          </Reveal>
        </div>
      </section>

      {/* SUSTAINABILITY */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal style={{ maxWidth: "62ch" }}>
            <p className="eyebrow">{t("green.eyebrow")}</p>
            <h2 className="h2" style={{ marginTop: "14px", fontSize: "clamp(1.7rem,3vw,2.4rem)" }}>
              {t("green.title")}
            </h2>
          </Reveal>
          <Reveal as="ul" className="flist" style={{ maxWidth: "none" }}>
            {green.map((g, i) => (
              <li key={i}>
                <span className="ic" style={{ fontFamily: "var(--serif)", fontSize: "1.4rem" }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <div className="t">{g.t}</div>
                  <div className="d">{g.d}</div>
                </div>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      {/* GALLERY */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal style={{ maxWidth: "62ch" }}>
            <p className="eyebrow">{t("gallery.eyebrow")}</p>
            <h2 className="h2" style={{ marginTop: "14px", fontSize: "clamp(1.7rem,3vw,2.4rem)" }}>
              {t("gallery.title")}
            </h2>
          </Reveal>
          <Reveal delay={1}>
            <ShowcaseLightbox
              images={GALLERY_IMGS.map((f, i) => ({ src: `${IMG}/${f}.webp`, label: galleryLabels[i] }))}
            />
          </Reveal>
        </div>
      </section>

      {/* MADE HERE */}
      <section className="section" style={{ background: "var(--bone-2)" }}>
        <div className="container">
          <Reveal style={{ maxWidth: "62ch" }}>
            <p className="eyebrow">{t("links.eyebrow")}</p>
            <h2 className="h2" style={{ marginTop: "14px", fontSize: "clamp(1.7rem,3vw,2.4rem)" }}>
              {t("links.title")}
            </h2>
          </Reveal>
          <div className="cards" style={{ marginTop: "clamp(28px,3vw,42px)" }}>
            {madeHere.map((p, i) => (
              <Reveal key={p.id} delay={i % 3}>
                <CategoryCard product={p} index={i} name={tp(p.id)} tagLabel={p.tag ? tt(p.tag) : undefined} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section">
        <div className="container">
          <Reveal style={{ maxWidth: "62ch" }}>
            <p className="eyebrow">{t("faq.eyebrow")}</p>
            <h2 className="h2" style={{ marginTop: "14px", fontSize: "clamp(1.8rem,3vw,2.6rem)" }}>
              {t("faq.title")}
            </h2>
          </Reveal>
          <Reveal as="div" className="faq-list" delay={1}>
            {faqs.map((f) => (
              <div className="faq-item" key={f.q}>
                <h3 className="h4">{f.q}</h3>
                <p className="muted pretty">{f.a}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <CtaBand ns="factory" />
    </>
  );
}
