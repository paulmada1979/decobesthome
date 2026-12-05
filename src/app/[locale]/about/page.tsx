import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import Reveal from "@/components/Reveal";
import CtaBand from "@/components/CtaBand";
/** Founder block on hold pending the owner's wording feedback — flip to true to restore. */
const SHOW_FOUNDER = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about.meta" });
  return { title: t("title"), description: t("description") };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("about");
  const tn = await getTranslations("nav");

  return (
    <>
      {/* PAGE HERO */}
      <section className="page-hero">
        <div className="bg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/about-hero-w.webp" alt={t("hero.imageAlt")} />
        </div>
        <div className="container inner">
          <p className="crumbs">
            <Link href="/">{tn("home")}</Link> &nbsp;/&nbsp; {t("hero.crumb")}
          </p>
          <p className="eyebrow" style={{ color: "var(--leaf)" }}>
            {t("hero.eyebrow")}
          </p>
          <h1
            className="display"
            style={{ color: "#fff", fontSize: "clamp(2.6rem,5.5vw,5rem)", maxWidth: "18ch" }}
          >
            {t("hero.title")}
          </h1>
        </div>
      </section>

      {/* STORY */}
      <section className="section">
        <div className="container split">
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
            <p className="muted pretty" style={{ marginTop: "16px" }}>
              {t("story.p3")}
            </p>
          </Reveal>
          <Reveal className="media square" delay={2}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/about-daybed.webp" alt={t("story.imageAlt")} />
          </Reveal>
        </div>
      </section>

      {/* FOUNDER — hidden pending the owner's feedback on wording/title.
          Flip SHOW_FOUNDER to true to bring it back; all 8-locale content
          stays in messages (about.founder). */}
      {SHOW_FOUNDER && (
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container split rev split--founder">
          <Reveal className="media tall">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/about/mindy.webp" alt={t("founder.imageAlt")} />
          </Reveal>
          <Reveal delay={1}>
            <p className="eyebrow">{t("founder.eyebrow")}</p>
            <h2 className="h2 balance" style={{ marginTop: "18px" }}>
              {t("founder.title")}
            </h2>
            <p className="lead pretty" style={{ marginTop: "20px" }}>
              {t("founder.p1")}
            </p>
            <p className="muted pretty" style={{ marginTop: "16px" }}>
              {t("founder.p2")}
            </p>
            <blockquote className="founder-quote">
              “{t("founder.quote")}”
              <footer>
                <strong>{t("founder.name")}</strong> · {t("founder.role")}
              </footer>
            </blockquote>
          </Reveal>
        </div>
      </section>
      )}

      {/* VALUES (DARK) */}
      <section className="section dark">
        <div className="container">
          <Reveal className="center" style={{ maxWidth: "60ch", marginInline: "auto" }}>
            <p className="eyebrow eyebrow--center" style={{ justifyContent: "center" }}>
              {t("values.eyebrow")}
            </p>
            <h2 className="h2 balance" style={{ marginTop: "16px" }}>
              {t("values.title")}
            </h2>
          </Reveal>
          <div className="grid" style={{ gridTemplateColumns: "repeat(3,1fr)", marginTop: "clamp(40px,5vw,64px)" }}>
            {[0, 1, 2].map((i) => (
              <Reveal key={i} delay={i}>
                <div className="pill">{t(`values.items.${i}.pill`)}</div>
                <h3 className="h3" style={{ marginTop: "16px" }}>
                  {t(`values.items.${i}.t`)}
                </h3>
                <p className="muted" style={{ marginTop: "10px" }}>
                  {t(`values.items.${i}.d`)}
                </p>
              </Reveal>
            ))}
          </div>
          <Reveal className="stats" style={{ marginTop: "clamp(40px,5vw,64px)" }}>
            <div className="stat">
              <div className="n">12</div>
              <div className="l">{t("values.stats.ranges")}</div>
            </div>
            <div className="stat">
              <div className="n">
                100<span className="u">%</span>
              </div>
              <div className="l">{t("values.stats.materials")}</div>
            </div>
            <div className="stat">
              <div className="n">2</div>
              <div className="l">{t("values.stats.bases")}</div>
            </div>
            <div className="stat">
              <div className="n">OEM</div>
              <div className="l">{t("values.stats.oem")}</div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* PROCESS */}
      <section className="section">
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
          <Reveal as="ul" className="flist" style={{ maxWidth: "none" }}>
            {["01", "02", "03", "04", "05"].map((num, i) => (
              <li key={num}>
                <span className="ic" style={{ fontFamily: "var(--serif)", fontSize: "1.4rem" }}>
                  {num}
                </span>
                <div>
                  <div className="t">{t(`process.items.${i}.t`)}</div>
                  <div className="d">{t(`process.items.${i}.d`)}</div>
                </div>
              </li>
            ))}
          </Reveal>
          <Reveal style={{ marginTop: "28px" }}>
            <Link className="btn btn-ghost" href="/factory">
              {t("process.factoryCta")} <span className="arr">→</span>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* CTA BAND */}
      <CtaBand ns="about" />
    </>
  );
}
