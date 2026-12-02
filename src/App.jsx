import { useEffect, useState } from "react";
import {
  content,
  feedbackUrl,
  karmWebsiteUrl,
  langKey,
  licenseUrl,
  logos,
  microsoftFormUrl,
  siteUrl,
  storageKey,
  templates,
  updatedISO,
  videos,
} from "./content.js";

const badgeClass = {
  red: "border-karm-red-ink text-karm-red-ink bg-red-50",
  green: "border-karm-green-ink text-karm-green-ink bg-lime-50",
  blue: "border-karm-blue-ink text-karm-blue-ink bg-sky-50",
  orange: "border-karm-orange-ink text-karm-orange-ink bg-orange-50",
};

const dotClass = ["bg-karm-red", "bg-karm-green", "bg-karm-blue", "bg-karm-orange"];
const aboutBadgeClass = ["bg-karm-red-ink", "bg-karm-blue-ink", "bg-karm-green-ink"];
const largeStepClass = ["text-karm-red", "text-karm-green-strong", "text-karm-blue-strong"];
const videoTagClass = ["bg-red-50 text-karm-red-ink", "bg-lime-50 text-karm-green-ink"];

function resolveLanguage() {
  const params = new URLSearchParams(window.location.search);
  const query = params.get("lang");
  if (query === "ar" || query === "en") return query;
  try {
    const saved = localStorage.getItem(langKey);
    if (saved === "ar" || saved === "en") return saved;
  } catch {
    return "en";
  }
  return "en";
}

function applyLanguage(language) {
  try {
    localStorage.setItem(langKey, language);
  } catch {
    /* private mode */
  }

  const url = new URL(window.location.href);
  if (language === "ar") url.searchParams.set("lang", "ar");
  else url.searchParams.delete("lang");
  window.history.replaceState(null, "", url);

  const onPrivacy = /\/privacy(?:\/|\/index\.html)?$/.test(window.location.pathname);
  const pageUrl = onPrivacy ? `${siteUrl}privacy/` : siteUrl;
  const share = language === "ar" ? `${pageUrl}?lang=ar` : pageUrl;

  document.documentElement.lang = language;
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  const title = onPrivacy ? content[language].privacyTitle : content[language].pageTitle;
  document.title = title;

  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) canonical.setAttribute("href", share);

  const ogUrl = document.querySelector('meta[property="og:url"]');
  if (ogUrl) ogUrl.setAttribute("content", share);
  const ogLocale = document.querySelector('meta[property="og:locale"]');
  if (ogLocale) ogLocale.setAttribute("content", language === "ar" ? "ar_EG" : "en_US");
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute("content", title);
  const twitterTitle = document.querySelector('meta[name="twitter:title"]');
  if (twitterTitle) twitterTitle.setAttribute("content", title);

  const skip = document.getElementById("skip-link");
  if (skip) skip.textContent = language === "ar" ? "تخطي إلى المحتوى" : "Skip to content";
}

function loadImpact() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved) return saved;
  } catch {
    return null;
  }

  return {
    downloads: 0,
    organizations: 0,
    templates: {},
    submissions: [],
  };
}

function localizeResource(resource, language) {
  return {
    ...resource,
    name: language === "ar" ? resource.nameAr : resource.name,
    description: language === "ar" ? resource.descriptionAr : resource.description,
    fileUrl: language === "ar" && resource.fileUrlAr ? resource.fileUrlAr : resource.fileUrl,
    downloadName: language === "ar" && resource.downloadNameAr ? resource.downloadNameAr : resource.downloadName,
  };
}

function PrivacyConsent({ copy, href }) {
  return (
    <p className="mt-3 text-sm leading-6 text-gray-600">
      {copy.privacyConsentLead}{" "}
      <a className="font-semibold text-karm-charcoal underline" href={href}>
        {copy.privacyConsentLink}
      </a>
      {copy.privacyConsentTail}
    </p>
  );
}

function PillarCard({ title, subtitle, explanation, steps, index, copy, isArabic }) {
  const [open, setOpen] = useState(false);
  const panelId = `pillar-panel-${index}`;

  return (
    <article className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
      <div aria-hidden="true" className={`mb-6 h-1.5 w-12 rounded-full ${dotClass[index]}`}></div>
      <h3 className="text-xl font-black text-karm-charcoal">{title}</h3>
      <p className="mt-3 text-lg italic leading-7 text-gray-600">{subtitle}</p>
      <button
        type="button"
        className="pillar-toggle-btn mt-6"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <span>{open ? copy.showLess : copy.learnMore}</span>
        <span aria-hidden="true" className={open ? "pillar-plus is-open" : "pillar-plus"}>
          +
        </span>
      </button>
      <div id={panelId} hidden={!open} className="mt-4 border-t border-gray-100 pt-5">
        <p className="leading-7 text-gray-600">{explanation}</p>
        <ol className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-3 text-sm font-bold text-karm-charcoal">
          {steps.map((step, stepIndex) => (
            <li key={`${index}-${stepIndex}`} className="flex items-center gap-2">
              {stepIndex > 0 && (
                <span aria-hidden="true" className="text-gray-600">
                  {isArabic ? "←" : "→"}
                </span>
              )}
              <span className="rounded-md bg-gray-50 px-2 py-1">{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </article>
  );
}

export default function App() {
  const [language, setLanguage] = useState(resolveLanguage);
  const [impact, setImpact] = useState(loadImpact);
  const [notice, setNotice] = useState("");
  const [downloadsUnlocked] = useState(
    () => new URLSearchParams(window.location.search).get("access") === "approved",
  );

  const isArabic = language === "ar";
  const copy = content[language];
  const logo = logos[language];
  const onPrivacy = /\/privacy(?:\/|\/index\.html)?$/.test(window.location.pathname);
  const langQuery = language === "ar" ? "?lang=ar" : "";

  function homeUrl(hash = "#top") {
    if (!onPrivacy) return hash;
    return `../${langQuery}${hash}`;
  }

  function privacyUrl() {
    return onPrivacy ? `./${langQuery}` : `privacy/${langQuery}`;
  }

  function publicAsset(path) {
    return onPrivacy ? `../${path}` : path;
  }
  const localizedTemplates = templates.map((template) => localizeResource(template, language));
  const sectionLabelClass = isArabic ? "tracking-normal" : "uppercase tracking-[0.2em]";

  useEffect(() => {
    applyLanguage(language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(impact));
  }, [impact]);

  useEffect(() => {
    if (downloadsUnlocked) setNotice(copy.unlockedNotice);
  }, [downloadsUnlocked, copy.unlockedNotice]);

  function shareTarget() {
    return language === "ar" ? `${siteUrl}?lang=ar` : siteUrl;
  }

  function openDownload() {
    setNotice(copy.formRedirectNotice);
    window.open(microsoftFormUrl, "_blank", "noopener,noreferrer");
  }

  function trackDownload(template) {
    setImpact((current) => ({
      ...current,
      downloads: current.downloads + 1,
      templateCounts: {
        ...current.templateCounts,
        [template.id]: (current.templateCounts?.[template.id] || 0) + 1,
      },
    }));
  }

  function copyToolkitLink() {
    const url = shareTarget();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(
        () => setNotice(copy.copied),
        () => setNotice(url),
      );
      return;
    }
    setNotice(url);
  }

  return (
    <div className={isArabic ? "text-right" : "text-left"}>
      <header className="site-header sticky top-0 z-30 border-b border-gray-100 bg-white/90 backdrop-blur">
        <nav aria-label={isArabic ? "التنقل الرئيسي" : "Primary"} className="relative mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <a href={homeUrl("#top")}>
            <img
              src={publicAsset(logo.src)}
              alt={logo.alt}
              width={logo.width}
              height={logo.height}
              className="site-logo"
              fetchPriority="high"
            />
          </a>
          <div className="desktop-nav text-sm font-medium text-gray-600">
            {copy.nav.map((item, index) => (
              <a key={copy.navLinks[index]} className="hover:text-karm-red-ink" href={homeUrl(copy.navLinks[index])}>
                {item}
              </a>
            ))}
          </div>
          <div className="header-actions flex items-center gap-3">
            <button
              type="button"
              onClick={() => setLanguage(isArabic ? "en" : "ar")}
              aria-label={copy.languageName}
              className="h-11 px-2 text-sm font-bold text-karm-charcoal underline-offset-4 transition hover:text-karm-red-ink hover:underline"
            >
              {copy.languageButton}
            </button>
            <a
              href={homeUrl("#templates")}
              className="header-toolkit flex h-11 items-center justify-center rounded-full bg-karm-charcoal px-5 text-sm font-semibold text-white shadow-soft transition hover:bg-gray-700"
            >
              {copy.getToolkit}
            </a>
            <details className="mobile-nav">
              <summary>{copy.menu}</summary>
              <div className="mobile-links">
                {copy.nav.map((item, index) => (
                  <a
                    key={copy.navLinks[index]}
                    href={homeUrl(copy.navLinks[index])}
                    onClick={(event) => event.currentTarget.closest("details").removeAttribute("open")}
                  >
                    {item}
                  </a>
                ))}
              </div>
            </details>
          </div>
        </nav>
      </header>

      <main id="main" tabIndex={-1}>
        {onPrivacy ? (
          <article className="mx-auto max-w-3xl px-5 py-16 lg:px-8">
            <p className={`text-sm font-black ${sectionLabelClass} text-karm-red-ink`}>{copy.privacyLabel}</p>
            <h1 className="privacy-title mt-4 max-w-3xl font-black text-karm-charcoal">{copy.privacyTitle}</h1>
            <p className="mt-4 text-sm text-gray-600">
              {copy.updatedLabel} <time dateTime={updatedISO}>{copy.updated}</time>
            </p>
            <div className="mt-8 space-y-6 text-lg leading-8 text-gray-600">
              {copy.privacyParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <p className="mt-10">
              <a className="font-semibold text-karm-charcoal underline" href={homeUrl("#top")}>
                {copy.privacyBack}
              </a>
            </p>
          </article>
        ) : (
        <>
        <section id="top" className="relative overflow-hidden border-b border-gray-100">
          <div className="hero-layout mx-auto grid min-h-[calc(100svh-96px)] max-w-7xl items-center gap-12 px-5 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
            <div>
              <div className="mb-7 inline-flex items-center gap-3 text-sm font-semibold text-gray-600">
                <span className="h-2.5 w-2.5 rounded-full bg-karm-red"></span>
                {copy.heroBadge}
              </div>
              <h1 className="max-w-4xl text-5xl font-black leading-[1.02] tracking-normal text-karm-charcoal md:text-7xl">
                {isArabic ? (
                  <>
                    {copy.heroTitle[0]} <span className="text-karm-green-strong">{copy.heroTitle[1]}</span>.
                  </>
                ) : (
                  <>
                    {copy.heroTitle[0]} <span className="text-karm-red">{copy.heroTitle[1]}</span> {copy.heroTitle[2]}{" "}
                    <span className="text-karm-green-strong">{copy.heroTitle[3]}</span>.
                  </>
                )}
              </h1>
              <p className="mt-7 max-w-2xl text-lg leading-8 text-gray-600">{copy.heroText}</p>
              <div className="hero-actions mt-9 flex flex-col gap-3 sm:flex-row">
                <a href="#templates" className="rounded-full bg-karm-red-ink px-7 py-4 text-center text-sm font-bold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-[#be2e2e]">
                  {copy.downloadTemplates}
                </a>
                <a href="#training" className="rounded-full border border-gray-300 px-7 py-4 text-center text-sm font-bold text-karm-charcoal transition hover:border-karm-blue-ink hover:text-karm-blue-ink">
                  {copy.watchTraining}
                </a>
                <a href="#templates" className="rounded-full border border-karm-blue-ink bg-white px-7 py-4 text-center text-sm font-bold text-karm-blue-ink transition hover:bg-karm-blue-ink hover:text-white">
                  {copy.downloadManual}
                </a>
              </div>
            </div>

            <div className="relative pb-12">
              <div className="absolute right-2 top-0 h-24 w-24 rounded-full bg-karm-blue/20"></div>
              <div className="absolute bottom-6 left-0 h-20 w-20 rounded-full bg-karm-green/25"></div>
              <div className="relative mx-auto max-w-lg rounded-[2rem] border border-gray-100 bg-white p-6 shadow-soft">
                <div className="flex items-center border-b border-gray-100 pb-5">
                  <img src={publicAsset(logo.src)} alt="" width={logo.width} height={logo.height} className="h-auto w-full max-w-[380px]" />
                </div>
                <div className="grid gap-4 pt-6">
                  {copy.heroCards.map((item, index) => (
                    <div key={item} className="flex items-center gap-4 border-b border-gray-100 px-1 py-4 last:border-b-0">
                      <div className={`h-3 w-3 shrink-0 rounded-full ${dotClass[index]}`}></div>
                      <div>
                        <p className="font-bold text-karm-charcoal">{item}</p>
                        <p className="text-sm text-gray-600">{copy.heroCardText[index]}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
            <div>
              <div className="mb-7 flex items-center gap-4">
                <p className={`text-sm font-black ${sectionLabelClass} text-karm-red-ink`}>{copy.aboutLabel}</p>
                <span className="hidden h-px w-16 bg-karm-red sm:block"></span>
              </div>
              <h2 className="max-w-xl text-4xl font-black leading-tight tracking-normal text-karm-charcoal md:text-5xl">
                {copy.aboutTitle}
              </h2>
              <div className="mt-7 max-w-3xl space-y-6 text-lg leading-8 text-gray-600">
                {copy.aboutParagraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
            <div className="grid gap-5">
              {copy.aboutCards.map(([title, text], index) => (
                <article key={title} className="rounded-lg border border-gray-200 bg-gray-50 p-6 shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-black text-white ${aboutBadgeClass[index]}`}>
                      0{index + 1}
                    </div>
                    <h3 className="min-w-0 text-xl font-black text-karm-charcoal">{title}</h3>
                  </div>
                  <p className="mt-3 leading-7 text-gray-600">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="pillars" aria-labelledby="pillars-heading" className="border-y border-gray-100 bg-gray-50 px-5 py-20 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <p className={`text-sm font-black ${sectionLabelClass} text-karm-red-ink`}>{copy.pillarsLabel}</p>
            <h2 id="pillars-heading" className="mt-4 text-4xl font-black text-karm-charcoal">
              {copy.pillarsTitle}
            </h2>
            <div className="mt-10 grid items-start gap-6 lg:grid-cols-3">
              {copy.pillars.map(([title, subtitle, explanation, steps], index) => (
                <PillarCard
                  key={title}
                  title={title}
                  subtitle={subtitle}
                  explanation={explanation}
                  steps={steps}
                  index={index}
                  copy={copy}
                  isArabic={isArabic}
                />
              ))}
            </div>
            <p className="mt-8 max-w-4xl text-lg leading-8 text-gray-600">{copy.pillarsClosing}</p>
          </div>
        </section>

        <section id="initiative" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className={`text-sm font-black ${sectionLabelClass} text-karm-red-ink`}>{copy.initiativeLabel}</p>
              <h2 className="mt-4 text-4xl font-black tracking-normal text-karm-charcoal">{copy.initiativeTitle}</h2>
            </div>
            <div className="grid gap-5 md:grid-cols-3">
              {copy.initiativeItems.map(([title, text], index) => (
                <article key={title} className="border-t-4 border-gray-200 pt-5">
                  <span className={`text-3xl font-black ${largeStepClass[index]}`}>0{index + 1}</span>
                  <h3 className="mt-5 text-xl font-black text-karm-charcoal">{title}</h3>
                  <p className="mt-3 leading-7 text-gray-600">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-gray-50 py-16">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <p className={`text-sm font-black ${sectionLabelClass} text-karm-blue-ink`}>{copy.audienceLabel}</p>
            <h2 className="mt-4 max-w-3xl text-4xl font-black tracking-normal text-karm-charcoal">{copy.audienceTitle}</h2>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {copy.audienceItems.map(([title, text], index) => (
                <article key={title} className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
                  <div className={`mb-5 h-2 w-14 rounded-full ${dotClass[index]}`}></div>
                  <h3 className="text-xl font-black text-karm-charcoal">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-gray-600">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
          <div className="mb-10 max-w-3xl">
            <p className={`text-sm font-black ${sectionLabelClass} text-karm-orange-ink`}>{copy.howLabel}</p>
            <h2 className="mt-4 text-4xl font-black tracking-normal text-karm-charcoal">{copy.howTitle}</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {copy.howSteps.map(([title, text], index) => (
              <article key={title} className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <span className={`text-4xl font-black ${largeStepClass[index]}`}>0{index + 1}</span>
                <h3 className="mt-6 text-xl font-black text-karm-charcoal">{title}</h3>
                <p className="mt-3 leading-7 text-gray-600">{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="templates" className="bg-gray-50 py-20">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className={`text-sm font-black ${sectionLabelClass} text-karm-green-ink`}>{copy.templatesLabel}</p>
                <h2 className="mt-4 max-w-3xl text-4xl font-black tracking-normal text-karm-charcoal">{copy.templatesTitle}</h2>
                <p className="mt-4 max-w-2xl leading-7 text-gray-600">{copy.accessNote}</p>
              </div>
              {notice && (
                <p className="max-w-sm rounded-2xl border border-karm-green/40 bg-white px-5 py-4 text-sm font-semibold text-gray-600 shadow-sm">
                  {notice}
                </p>
              )}
            </div>
            <div className="mt-10 grid max-w-5xl gap-5 md:grid-cols-2">
              {localizedTemplates.map((template) => (
                <article key={template.id} className="flex min-h-[280px] flex-col justify-between rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                  <div>
                    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-black ${badgeClass[template.color]}`}>
                      {template.format}
                    </span>
                    <h3 className="mt-6 text-2xl font-black text-karm-charcoal">{template.name}</h3>
                    <p className="mt-4 leading-7 text-gray-600">{template.description}</p>
                  </div>
                  {downloadsUnlocked ? (
                    <a
                      href={publicAsset(template.fileUrl)}
                      download={template.downloadName}
                      onClick={() => trackDownload(template)}
                      className="mt-8 rounded-full bg-karm-red-ink px-5 py-3 text-center text-sm font-bold text-white transition hover:bg-[#be2e2e]"
                    >
                      {copy.downloadNow}
                    </a>
                  ) : (
                    <div className="mt-8">
                      <button
                        type="button"
                        onClick={openDownload}
                        className="w-full rounded-full bg-karm-charcoal px-5 py-3 text-sm font-bold text-white transition hover:bg-gray-700"
                      >
                        {copy.fillDownload}
                      </button>
                      <PrivacyConsent copy={copy} href={privacyUrl()} />
                    </div>
                  )}
                </article>
              ))}
            </div>
            <div className="mt-8 flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-5 shadow-sm md:flex-row md:items-center md:justify-between">
              <p className="font-bold text-karm-charcoal">{copy.sharePrompt}</p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareTarget())}`}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="rounded-full border border-karm-blue-ink px-5 py-3 text-center text-sm font-bold text-karm-blue-ink transition hover:bg-karm-blue-ink hover:text-white"
                >
                  {copy.shareLinkedIn}
                </a>
                <button
                  type="button"
                  onClick={copyToolkitLink}
                  className="rounded-full border border-gray-300 px-5 py-3 text-sm font-bold text-karm-charcoal transition hover:border-karm-red-ink hover:text-karm-red-ink"
                >
                  {copy.copyLink}
                </button>
              </div>
            </div>
          </div>
        </section>

        <section id="training" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
          <div className="mb-10 max-w-3xl">
            <p className={`text-sm font-black ${sectionLabelClass} text-karm-blue-ink`}>{copy.trainingLabel}</p>
            <h2 className="mt-4 text-4xl font-black tracking-normal text-karm-charcoal">{copy.trainingTitle}</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {videos.map((video, index) => (
              <a
                key={video.id}
                href={video.url}
                target="_blank"
                rel="noreferrer noopener"
                className="group block overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="video-ratio relative flex items-center justify-center overflow-hidden bg-karm-charcoal">
                  <img
                    src={publicAsset(video.thumbnail)}
                    alt={isArabic ? video.altAr : video.alt}
                    width={video.width}
                    height={video.height}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-karm-charcoal/10"></div>
                  <span className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-lg ring-4 ring-white/40 transition group-hover:scale-105">
                    <span className="play-glyph" aria-hidden="true"></span>
                  </span>
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between gap-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-black ${videoTagClass[index]}`}>{isArabic ? video.tagAr : video.tag}</span>
                    <span className="text-sm font-semibold text-gray-600">{isArabic ? video.lengthAr : video.length}</span>
                  </div>
                  <h3 className="mt-5 text-xl font-black text-karm-charcoal">{isArabic ? video.titleAr : video.title}</h3>
                </div>
              </a>
            ))}
          </div>
        </section>

        <section id="feedback" className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
          <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm md:flex md:items-center md:justify-between md:gap-8">
            <div className="max-w-2xl">
              <p className={`text-sm font-black ${sectionLabelClass} text-karm-green-ink`}>{copy.feedbackLabel}</p>
              <h2 className="mt-3 text-3xl font-black tracking-normal text-karm-charcoal">{copy.feedbackTitle}</h2>
              <p className="mt-3 leading-7 text-gray-600">{copy.feedbackText}</p>
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-start md:mt-0">
              <div className="max-w-xs">
                <a
                  href={feedbackUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="block rounded-full bg-karm-charcoal px-6 py-3 text-center text-sm font-bold text-white transition hover:bg-gray-700"
                >
                  {copy.feedbackButton}
                </a>
                <PrivacyConsent copy={copy} href={privacyUrl()} />
              </div>
              <a
                href={karmWebsiteUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="rounded-full border border-gray-300 px-6 py-3 text-center text-sm font-bold text-karm-charcoal transition hover:border-karm-red-ink hover:text-karm-red-ink"
              >
                {copy.karmWebsite}
              </a>
            </div>
          </div>
        </section>

        <section id="faq" className="bg-gray-50 py-20">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="mb-10 max-w-3xl">
              <p className={`text-sm font-black ${sectionLabelClass} text-karm-red-ink`}>{copy.faqLabel}</p>
              <h2 className="mt-4 text-4xl font-black tracking-normal text-karm-charcoal">{copy.faqTitle}</h2>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              {copy.faqs.map(([question, answer], index) => (
                <article key={question} className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                  <div className={`mb-4 h-2 w-16 rounded-full ${dotClass[index]}`}></div>
                  <h3 className="text-xl font-black text-karm-charcoal">{question}</h3>
                  <p className="mt-3 leading-7 text-gray-600">{answer}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        </>
        )}
      </main>

      <footer className="border-t border-gray-100">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-10 lg:px-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-4">
              <img src={publicAsset(logo.src)} alt={logo.alt} width={logo.width} height={logo.height} className="footer-logo" />
              <span className="font-semibold text-karm-charcoal">{copy.footerText}</span>
            </div>
            <p className="max-w-md text-sm text-gray-600">{copy.footerNote}</p>
          </div>
          <div className="flex flex-col gap-2 border-t border-gray-100 pt-5 text-sm text-gray-600 md:flex-row md:flex-wrap md:items-center md:gap-x-5">
            <p>© 2026 {copy.copyrightName}</p>
            <p>
              {copy.licenseLead}{" "}
              <a className="font-semibold text-karm-charcoal underline" href={licenseUrl} target="_blank" rel="noreferrer noopener">
                CC BY-NC 4.0
              </a>
              . {copy.licenseNote}
            </p>
            <p>
              {copy.updatedLabel} <time dateTime={updatedISO}>{copy.updated}</time>
            </p>
            <a className="font-semibold text-karm-charcoal underline" href={homeUrl("#feedback")}>
              {copy.feedbackLink}
            </a>
            <a className="font-semibold text-karm-charcoal underline" href={privacyUrl()}>
              {copy.privacyFooterLink}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
