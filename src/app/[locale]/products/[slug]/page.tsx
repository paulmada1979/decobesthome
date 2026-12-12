import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { products, listedProducts, getProduct } from "@/lib/products";
import { reedVariants } from "@/lib/reedVariants";
import { variantHrefForCard } from "@/lib/bambooVariants";
import { company } from "@/lib/site";
import Reveal from "@/components/Reveal";
import ProductGallery from "@/components/ProductGallery";
import ShowcaseLightbox from "@/components/ShowcaseLightbox";
import BannerStrip, { type BannerStripItem } from "@/components/BannerStrip";
import Chips from "@/components/Chips";
import QuoteButton from "@/components/QuoteButton";

import CtaBand from "@/components/CtaBand";
import JsonLd from "@/components/JsonLd";
import { productSchema, breadcrumbSchema, localeUrl } from "@/lib/schema";
export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  const tn = await getTranslations({ locale, namespace: "products.names" });
  const td = await getTranslations({ locale, namespace: "products.detail" });
  const tm = await getTranslations({ locale, namespace: "meta" });
  const lead = td(`items.${product.id}.lead`);
  const tail = tm("descTag");
  // Optional SEO-only description (search snippet), so the visible lead can stay as is.
  const descKey = `items.${product.id}.metaDescription`;
  const description = td.has(descKey)
    ? td(descKey)
    : lead.length < 110 && lead.length + tail.length + 1 <= 160 ? `${lead} ${tail}` : lead;
  // Optional per-product SEO title (set where we target a specific head term);
  // falls back to the standard "<name> · <Wholesale>" pattern.
  const titleKey = `items.${product.id}.metaTitle`;
  const path = `/products/${slug}`;
  const canonical = locale === "en" ? path : `/${locale}${path}`;
  return {
    title: td.has(titleKey) ? td(titleKey) : `${tn(product.id)} · ${tm("titleTag")}`,
    description,
    alternates: { canonical },
    openGraph: { url: canonical },
  };
}

const ArrowOut = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <path
      d="M7 17L17 7M17 7H8M17 7v9"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

type Block = { p: string } | { h2: string } | { h3: string } | { ul: string[] };
type Variation = { img: string; title: string; desc: string; href?: string };

/** Watermarked banner of a product page, for the category-page banner strip. */
function stripBanner(href: string): string | undefined {
  if (href === "/products/split-bamboo-slat-fence") return "/images/split-slat/banner-2026.webp";
  const m = href.match(/^\/products\/([^/]+)\/([^/]+)$/);
  if (!m) return undefined;
  return m[1] === "reed-fencing" ? `/images/reed/v/${m[2]}-banner.webp` : `/images/bamboo/v/${m[2]}-banner.webp`;
}

function renderBlock(block: Block, i: number): ReactNode {
  if ("h2" in block) return <h2 key={i} className="h3">{block.h2}</h2>;
  if ("h3" in block) return <h3 key={i} className="h4">{block.h3}</h3>;
  if ("ul" in block)
    return (
      <ul key={i}>
        {block.ul.map((li, j) => (
          <li key={j}>{li}</li>
        ))}
      </ul>
    );
  return <p key={i}>{block.p}</p>;
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("products.detail");
  const tn = await getTranslations("products.names");
  const tr = await getTranslations("products.reed");

  const name = tn(product.id);
  const heroImage = product.heroImage || product.gallery?.[0] || product.image || "/images/natural-bamboo-fence-1.webp";
  const galleryImages = product.gallery ?? (product.image ? [product.image] : []);
  const spec = t.raw(`items.${product.id}.spec`) as { k: string; v: string }[];
  const tc = await getTranslations("products.index.hero");
  const pageUrl = localeUrl(locale, `/products/${product.slug}`);
  const jsonLd = [
    productSchema({
      name,
      description: `${t(`items.${product.id}.lead`)} ${t(`items.${product.id}.desc`)}`,
      url: pageUrl,
      images: [heroImage, ...galleryImages],
      properties: spec,
    }),
    breadcrumbSchema([
      { name: tc("crumbHome"), url: localeUrl(locale, "/") },
      { name: tc("crumb"), url: localeUrl(locale, "/products") },
      { name, url: pageUrl },
    ]),
  ];

  const related = (
    product.related
      ? product.related.map((id) => products.find((p) => p.id === id)).filter((p): p is (typeof products)[number] => Boolean(p))
      : listedProducts.filter((p) => p.id !== product.id).slice(0, 3)
  )
    .map((p) => ({ ...p, order: products.findIndex((x) => x.id === p.id) + 1 }));

  // Category pages: tighter vertical rhythm and full-width text (no narrow column).
  const sec = product.categoryLayout ? "section section--cat" : "section";
  const textWidth = product.categoryLayout ? "none" : undefined;

  const variationsSection = product.hasVariations ? (
    <section
      className={sec}
      style={{
        background: "var(--bone-2)",
        // When the range sits first (right under the spec), tighten the top gap.
        ...(product.variationsFirst && !product.categoryLayout ? { paddingTop: "clamp(28px, 4vw, 56px)" } : {}),
      }}
    >
      <div className="container">
        <Reveal style={{ maxWidth: textWidth ?? "60ch" }}>
          <p className="eyebrow">{t(`items.${product.id}.variations.eyebrow`)}</p>
          <h2 className="h2" style={{ marginTop: "14px", fontSize: "clamp(1.8rem,3vw,2.6rem)" }}>
            {t(`items.${product.id}.variations.title`)}
          </h2>
          <p className="lead pretty" style={{ marginTop: "14px" }}>
            {t(`items.${product.id}.variations.lead`)}
          </p>
        </Reveal>
        <Reveal as="div" className="var-grid" delay={1}>
          {(t.raw(`items.${product.id}.variations.items`) as Variation[])
            .filter((v) => !product.hiddenVariations?.includes(v.img))
            .map((raw) => {
            const v = { ...raw, href: raw.href ?? variantHrefForCard(product.slug, raw.img) };
            const inner = (
              <>
                <div className="ph">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img loading="lazy" src={`/images/${product.variationDir}/${v.img}`} alt={v.title} />
                </div>
                <div className="body">
                  <h3 className="h4">{v.title}</h3>
                  <p className="muted">{v.desc}</p>
                </div>
              </>
            );
            return v.href ? (
              <Link className="var-card var-card--link" href={v.href} key={v.img}>
                {inner}
              </Link>
            ) : (
              <div className="var-card" key={v.img}>
                {inner}
              </div>
            );
          })}
        </Reveal>
      </div>
    </section>
  ) : null;

  // Extra variation groups shown right under the main range (e.g. reed curtains on the blinds page).
  const extraVariationSections = (product.extraVariations ?? []).map((g) => (
    <section
      className={sec}
      key={g.key}
      style={{ background: "var(--bone-2)", paddingTop: "clamp(8px, 1.5vw, 20px)" }}
    >
      <div className="container">
        <Reveal style={{ maxWidth: textWidth ?? "60ch" }}>
          <p className="eyebrow">{t(`items.${product.id}.${g.key}.eyebrow`)}</p>
          <h2 className="h2" style={{ marginTop: "14px", fontSize: "clamp(1.8rem,3vw,2.6rem)" }}>
            {t(`items.${product.id}.${g.key}.title`)}
          </h2>
          <p className="lead pretty" style={{ marginTop: "14px" }}>
            {t(`items.${product.id}.${g.key}.lead`)}
          </p>
        </Reveal>
        <Reveal as="div" className="var-grid" delay={1}>
          {(t.raw(`items.${product.id}.${g.key}.items`) as Variation[]).map((v) => (
            <div className="var-card" key={v.img}>
              <div className="ph">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img loading="lazy" src={`/images/${g.dir}/${v.img}`} alt={v.title} />
              </div>
              <div className="body">
                <h3 className="h4">{v.title}</h3>
                <p className="muted">{v.desc}</p>
              </div>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  ));

  const infoBlock = (
    <>
      <div className="pill">{t(`items.${product.id}.pill`)}</div>
      <h2 className="h2" style={{ fontSize: "clamp(1.9rem,3vw,2.6rem)", marginTop: "16px" }}>
        {t(`items.${product.id}.name`)}
      </h2>
      <p className="muted pretty" style={{ marginTop: "14px" }}>
        {t(`items.${product.id}.desc`)}
      </p>
  
      {product.hasDetail && (
        <>
          <h4 className="h4" style={{ marginTop: "28px" }}>
            {t(`items.${product.id}.finishLabel`)}
          </h4>
          <Chips options={t.raw(`items.${product.id}.finishes`) as string[]} defaultActive={0} />
          <h4 className="h4" style={{ marginTop: "22px" }}>
            {t(`items.${product.id}.heightLabel`)}
          </h4>
          <Chips options={t.raw(`items.${product.id}.heights`) as string[]} defaultActive={1} />
        </>
      )}
  
      <div style={{ display: "flex", gap: "14px", flexWrap: "wrap", marginTop: "30px" }}>
        <QuoteButton className="btn btn-leaf btn-lg" product={name}>
          {t("ctaQuote")} <span className="arr">→</span>
        </QuoteButton>
        <a className="btn btn-ghost btn-lg" href={`mailto:${company.email}`}>
          {t("ctaEmail")}
        </a>
      </div>
    </>
  );

  const specTable = (
    <table className="spec" style={{ marginTop: product.categoryLayout ? 0 : "34px" }}>
      <tbody>
        {spec.map((row) => (
          <tr key={row.k}>
            <th>{row.k}</th>
            <td>{row.v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  // Category pages: one linked banner per product page, in card order.
  const stripItems: BannerStripItem[] = product.categoryLayout && product.hasVariations
    ? (t.raw(`items.${product.id}.variations.items`) as Variation[])
        .filter((v) => !product.hiddenVariations?.includes(v.img))
        .flatMap((v) => {
          const href = v.href ?? variantHrefForCard(product.slug, v.img);
          const src = href ? stripBanner(href) : undefined;
          return href && src ? [{ href, src, name: v.title }] : [];
        })
    : [];

  // Category pages (fence rolls, panels, reed): the range comes first, then the
  // general info + specs, then the photos as a small lightbox gallery.
  const overviewSection = product.categoryLayout ? (
    <section className={sec}>
      <div className="container">
        <div className="split" style={{ alignItems: "flex-start" }}>
          <Reveal>{infoBlock}</Reveal>
          <Reveal delay={1}>{specTable}</Reveal>
        </div>
        {stripItems.length > 0 ? (
          <Reveal delay={1} style={{ marginTop: "clamp(36px,4vw,56px)" }}>
            <p className="eyebrow">{t("strip.eyebrow")}</p>
            <h2 className="h2" style={{ marginTop: "14px", fontSize: "clamp(1.6rem,2.6vw,2.2rem)" }}>
              {t("strip.title")}
            </h2>
            <p className="muted" style={{ marginTop: "10px" }}>{t("strip.lead")}</p>
            <BannerStrip items={stripItems} prevLabel={t("strip.prev")} nextLabel={t("strip.next")} />
          </Reveal>
        ) : galleryImages.length > 0 && (
          <Reveal delay={1}>
            <ShowcaseLightbox
              images={galleryImages.map((src, i) => ({ src, label: `${name} · ${i + 1}` }))}
            />
          </Reveal>
        )}
      </div>
    </section>
  ) : null;

  const colorsSection = product.colors ? (
    <section className={sec} style={{ paddingTop: 0 }}>
      <div className="container">
        <Reveal style={{ maxWidth: "60ch" }}>
          <p className="eyebrow">{t(`items.${product.id}.colors.eyebrow`)}</p>
          <h2 className="h2" style={{ marginTop: "14px", fontSize: "clamp(1.7rem,3vw,2.4rem)" }}>
            {t(`items.${product.id}.colors.title`)}
          </h2>
          <p className="lead pretty" style={{ marginTop: "14px" }}>
            {t(`items.${product.id}.colors.lead`)}
          </p>
        </Reveal>
        <Reveal delay={1}>
          <ShowcaseLightbox
            images={product.colors.map((c) => ({
              src: `/images/${product.variationDir}/${c.img}`,
              label: t(`items.${product.id}.colors.labels.${c.key}`),
            }))}
          />
        </Reveal>
      </div>
    </section>
  ) : null;

  return (
    <>
      <JsonLd data={jsonLd} />
      {/* PAGE HERO */}
      <section className="page-hero">
        <div className="bg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={heroImage} alt={name} />
        </div>
        <div className="container inner">
          <p className="crumbs">
            <Link href="/">{t("crumbHome")}</Link> &nbsp;/&nbsp;{" "}
            <Link href="/products">{t("crumbProducts")}</Link> &nbsp;/&nbsp; {name}
          </p>
          <p className="eyebrow" style={{ color: "var(--leaf)" }}>
            {t(`items.${product.id}.eyebrow`)}
          </p>
          <h1
            className="display"
            style={{ color: "#fff", fontSize: "clamp(2.6rem,5vw,4.6rem)", maxWidth: "16ch" }}
          >
            {name}
          </h1>
          <p className="lead" style={{ color: "rgba(246,243,236,.9)", maxWidth: "54ch", marginTop: "18px" }}>
            {t(`items.${product.id}.lead`)}
          </p>
        </div>
      </section>

      {/* CATEGORY: range first, then info + gallery */}
      {product.categoryLayout && variationsSection}
      {overviewSection}

      {/* PRODUCT DETAIL */}
      {!product.categoryLayout && (
      <section className="section">
        <div className="container split" style={{ alignItems: "flex-start" }}>
          <Reveal>
            {galleryImages.length > 0 ? (
              <ProductGallery images={galleryImages} alt={name} fit={product.galleryFit} />
            ) : (
              <div className="media" style={{ display: "grid", placeItems: "center", aspectRatio: "4 / 3.2", background: "var(--bone-2)" }}>
                <span style={{ fontSize: "5rem", opacity: 0.5 }}>{product.icon}</span>
              </div>
            )}
          </Reveal>

          <Reveal delay={1}>
            {infoBlock}
            {specTable}
          </Reveal>
        </div>
      </section>
      )}

      {/* VARIATIONS (moved above About for flagged products) */}
      {product.variationsFirst && !product.categoryLayout && variationsSection}
      {product.variationsFirst && !product.categoryLayout && extraVariationSections}

      {/* COLOURS */}
      {colorsSection}

      {/* ABOUT (long-form) */}
      {product.hasAbout && (
        <section className={sec} style={{ paddingTop: 0 }}>
          <div className="container">
            <Reveal as="div" className="article" style={{ marginInline: 0, maxWidth: textWidth }}>
              <p className="eyebrow">{t(`items.${product.id}.about.eyebrow`)}</p>
              <h2 className="h2" style={{ marginTop: "14px", marginBottom: "4px", fontSize: "clamp(1.7rem,3vw,2.4rem)" }}>
                {t(`items.${product.id}.about.title`)}
              </h2>
              {(t.raw(`items.${product.id}.about.body`) as Block[]).map(renderBlock)}
            </Reveal>
          </div>
        </section>
      )}

      {/* SHOWCASE ("in real spaces") */}
      {product.showcasePhotos && (
        <section className={sec} style={{ paddingTop: 0 }}>
          <div className="container">
            <Reveal style={{ maxWidth: textWidth ?? "62ch" }}>
              <p className="eyebrow">{t(`items.${product.id}.showcase.eyebrow`)}</p>
              <h2 className="h2" style={{ marginTop: "14px", fontSize: "clamp(1.7rem,3vw,2.4rem)" }}>
                {t(`items.${product.id}.showcase.title`)}
              </h2>
              <p className="lead pretty" style={{ marginTop: "12px" }}>
                {t(`items.${product.id}.showcase.lead`)}
              </p>
              {product.id === "reed-fencing" && (
                <p className="muted" style={{ marginTop: "10px", fontSize: ".9rem" }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ verticalAlign: "-2px", marginRight: "6px" }}>
                    <path d="M21 21l-4.3-4.3M11 18a7 7 0 100-14 7 7 0 000 14zM11 8v6M8 11h6" stroke="var(--leaf)" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                  {t(`items.${product.id}.showcase.hint`)}
                </p>
              )}
            </Reveal>
            {product.id === "reed-fencing" ? (
              <Reveal delay={1}>
                <ShowcaseLightbox
                  images={[
                    ...product.showcasePhotos.map((src, i) => ({
                      src,
                      label: `${name} · ${i + 1}`,
                    })),
                    ...reedVariants.map((v) => ({
                      src: v.hero,
                      label: tr(`variants.${v.id}.name`),
                    })),
                  ]}
                />
              </Reveal>
            ) : (
              <Reveal delay={1}>
                <ShowcaseLightbox
                  layout="grid"
                  images={product.showcasePhotos.map((src, i) => ({ src, label: `${name} · ${i + 1}` }))}
                />
              </Reveal>
            )}
          </div>
        </section>
      )}

      {/* GRADES & PACKING */}
      {product.hasGrades && (
        <section className="section" style={{ background: "var(--bone-2)" }}>
          <div className="container">
            <Reveal style={{ maxWidth: "70ch" }}>
              <p className="eyebrow">{t(`items.${product.id}.grades.eyebrow`)}</p>
              <h2 className="h2" style={{ marginTop: "14px", fontSize: "clamp(1.8rem,3vw,2.6rem)" }}>
                {t(`items.${product.id}.grades.title`)}
              </h2>
              <p className="lead pretty" style={{ marginTop: "16px" }}>
                {t(`items.${product.id}.grades.intro`)}
              </p>
            </Reveal>
            <Reveal as="div" className="grade-grid" delay={1}>
              {(t.raw(`items.${product.id}.grades.items`) as { name: string; desc: string }[]).map(
                (g, i) => (
                  <div className="grade-card" key={g.name}>
                    <div className="num">{String(i + 1).padStart(2, "0")}</div>
                    <h3 className="h4">{g.name}</h3>
                    <p className="muted">{g.desc}</p>
                  </div>
                ),
              )}
            </Reveal>
            <Reveal as="p" delay={2} style={{ marginTop: "26px" }}>
              <strong>{t(`items.${product.id}.grades.packingTitle`)}: </strong>
              <span className="muted">{t(`items.${product.id}.grades.packing`)}</span>
            </Reveal>
            {product.gradePhotos && (
              <Reveal as="div" className="photo-strip" delay={2}>
                {product.gradePhotos.map((src, i) => (
                  <div className="ph" key={src}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img loading="lazy" src={src} alt={`${name} ${i + 1}`} />
                  </div>
                ))}
              </Reveal>
            )}
          </div>
        </section>
      )}

      {/* SIZE CHART */}
      {product.sizeChart && (
        <section className={sec}>
          <div className="container">
            <Reveal style={{ maxWidth: textWidth ?? "62ch" }}>
              <p className="eyebrow">{t(`items.${product.id}.sizeChart.eyebrow`)}</p>
              <h2 className="h2" style={{ marginTop: "14px", fontSize: "clamp(1.7rem,3vw,2.4rem)" }}>
                {t(`items.${product.id}.sizeChart.title`)}
              </h2>
              <p className="lead pretty" style={{ marginTop: "12px" }}>
                {t(`items.${product.id}.sizeChart.lead`)}
              </p>
            </Reveal>
            <Reveal as="div" className="size-chart-wrap" delay={1}>
              <table className="size-chart">
                <thead>
                  <tr>
                    <th>{t(`items.${product.id}.sizeChart.colLength`)}</th>
                    <th>{t(`items.${product.id}.sizeChart.colDiameter`)}</th>
                  </tr>
                </thead>
                <tbody>
                  {product.sizeChart.map((row) => (
                    <tr key={row.len}>
                      <td>{row.len}</td>
                      <td>{row.dia}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Reveal>
            <p className="muted" style={{ marginTop: "14px", fontSize: ".86rem" }}>
              {t(`items.${product.id}.sizeChart.note`)}
            </p>
          </div>
        </section>
      )}

      {/* VARIATIONS (default position, unless moved above About) */}
      {!product.variationsFirst && !product.categoryLayout && variationsSection}
      {!product.variationsFirst && !product.categoryLayout && extraVariationSections}

      {/* RELATED */}
      <section className={sec} style={product.hasVariations ? undefined : { background: "var(--bone-2)" }}>
        <div className="container">
          <div className="sec-head">
            <Reveal>
              <p className="eyebrow">{t("related.eyebrow")}</p>
              <h2 className="h2" style={{ marginTop: "14px", fontSize: "clamp(1.8rem,3vw,2.8rem)" }}>
                {t("related.title")}
              </h2>
            </Reveal>
            <Reveal as="span" delay={1}>
              <Link className="btn btn-ghost" href="/products">
                {t("related.all")} <span className="arr">→</span>
              </Link>
            </Reveal>
          </div>
          <Reveal className="cards">
            {related.map((p) => (
              <Link key={p.id} className="card" href={`/products/${p.slug}`}>
                <div className={`ph${p.image ? "" : " is-ph"}`}>
                  {p.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.image} alt={tn(p.id)} />
                  ) : (
                    <span className="ph-mark" style={{ fontSize: "3rem" }}>
                      {p.icon}
                    </span>
                  )}
                </div>
                <div className="body">
                  <div>
                    <div className="num">{String(p.order).padStart(2, "0")}</div>
                    <div className="h4">{tn(p.id)}</div>
                  </div>
                  <span className="go">
                    <ArrowOut />
                  </span>
                </div>
              </Link>
            ))}
          </Reveal>
        </div>
      </section>

      {/* CTA BAND */}
      <CtaBand ns="products.detail" />
    </>
  );
}
