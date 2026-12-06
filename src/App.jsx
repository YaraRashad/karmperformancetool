import { Fragment, useEffect, useState } from "react";
import {
  content,
  feedbackUrl,
  karmWebsiteUrl,
  langKey,
  logos,
  microsoftFormUrl,
  siteUrl,
  storageKey,
  templates,
  unlockKey,
  updatedISO,
  videos,
} from "./content.js";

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

const arabicDigits = "٠١٢٣٤٥٦٧٨٩";

function stepLabel(index, isArabic) {
  const western = String(index + 1).padStart(2, "0");
  if (!isArabic) return western;
  return western.replace(/\d/g, (digit) => arabicDigits[digit]);
}

function displayTag(title) {
  if (/^[A-Z][A-Z\s]+$/.test(title)) {
    return title.charAt(0) + title.slice(1).toLowerCase();
  }
  return title;
}

function PillarRail({ pillars }) {
  return (
    <p className="pillar-rail">
      <a href="#pillars">
        {pillars.map(([title], index) => (
          <Fragment key={title}>
            {index > 0 ? <i aria-hidden="true">·</i> : null}
            <span>{displayTag(title)}</span>
          </Fragment>
        ))}
      </a>
    </p>
  );
}

function ClosingLine({ text, words }) {
  const pattern = new RegExp(`(${words.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
  return text.split(pattern).map((part, index) => (words.includes(part) ? <b key={index}>{part}</b> : <Fragment key={index}>{part}</Fragment>));
}

function TrainingPlayer({ video }) {
  const [started, setStarted] = useState(false);
  const videoId = video.embedUrl.split("/").filter(Boolean).pop();

  return (
    <div className="video">
      <div className="video-ratio">
        {started ? (
          <iframe
            src={`${video.embedUrl}?rel=0`}
            title={video.title}
            allowFullScreen
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <button type="button" className="video-poster" onClick={() => setStarted(true)}>
            <img
              src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
              alt=""
              onError={(event) => {
                event.currentTarget.hidden = true;
              }}
            />
            <span>{video.title}</span>
          </button>
        )}
      </div>
    </div>
  );
}

function closeMenu(event) {
  event.currentTarget.closest("details")?.removeAttribute("open");
}

function PrivacyConsent({ copy, href }) {
  return (
    <p className="small">
      {copy.privacyConsentLead}{" "}
      <a href={href}>{copy.privacyConsentLink}</a>
      {copy.privacyConsentTail}
    </p>
  );
}

function PillarCard({ title, subtitle, explanation, steps, index, copy, numeral }) {
  const [open, setOpen] = useState(true);
  const panelId = `pillar-panel-${index}`;

  return (
    <article>
      <span className="pillar-num">{numeral}</span>
      <p className="tag">{displayTag(title)}</p>
      <h3>{subtitle}</h3>
      <button
        type="button"
        className="more"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <span>{open ? copy.showLess : copy.learnMore}</span>
        <b aria-hidden="true" className={open ? "is-open" : undefined}>
          +
        </b>
      </button>
      <div id={panelId} hidden={!open}>
        <p className="explanation">{explanation}</p>
        <ol className="flow">
          {steps.map((step) => (
            <li key={step}>{step}</li>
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
  const [downloadsUnlocked] = useState(() => {
    const approved = new URLSearchParams(window.location.search).get("access") === "approved";
    if (approved) {
      try {
        localStorage.setItem(unlockKey, "1");
      } catch {
        /* private mode */
      }
      return true;
    }
    try {
      return localStorage.getItem(unlockKey) === "1";
    } catch {
      return false;
    }
  });

  const isArabic = language === "ar";
  const copy = content[language];
  const logo = logos[language];
  const onPrivacy = /\/privacy(?:\/|\/index\.html)?$/.test(window.location.pathname);
  const langQuery = language === "ar" ? "?lang=ar" : "";
  const heroNumerals = isArabic ? ["١", "٢", "٣"] : ["I", "II", "III"];
  const mark = publicAsset("assets/logo-ar-dark.png");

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
    <>
      <header className="mast">
        <div className="wrap mast-in">
          <a className="brand" href={homeUrl("#top")}>
            <img
              src={mark}
              alt={logo.alt}
              width={logo.width}
              height={logo.height}
              fetchPriority="high"
            />
          </a>
          <nav className="desktop-nav" aria-label={isArabic ? "التنقل الرئيسي" : "Primary"}>
            {copy.nav.map((item, index) => (
              <a key={copy.navLinks[index]} href={homeUrl(copy.navLinks[index])}>
                {item}
              </a>
            ))}
          </nav>
          <div className="act">
            <button
              type="button"
              className="lang"
              onClick={() => setLanguage(isArabic ? "en" : "ar")}
              aria-label={copy.languageName}
            >
              {copy.languageButton}
            </button>
            <a className="btn primary sm header-toolkit" href={homeUrl("#templates")}>
              {copy.getToolkit}
            </a>
            <details className="mobile-nav">
              <summary className="btn ghost sm">{copy.menu}</summary>
              <div className="mobile-links">
                <a href={homeUrl("#templates")} onClick={closeMenu}>
                  {copy.getToolkit}
                </a>
                {copy.nav.map((item, index) => (
                  <a key={copy.navLinks[index]} href={homeUrl(copy.navLinks[index])} onClick={closeMenu}>
                    {item}
                  </a>
                ))}
              </div>
            </details>
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        {onPrivacy ? (
          <article className="privacy">
            <p className="kicker">{copy.privacyLabel}</p>
            <h1 className="privacy-title">{copy.privacyTitle}</h1>
            <p className="meta">
              {copy.updatedLabel} <time dateTime={updatedISO}>{copy.updated}</time>
            </p>
            <div className="prose">
              {copy.privacyParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <a className="back-link" href={homeUrl("#top")}>
              {copy.privacyBack}
            </a>
          </article>
        ) : (
          <>
            <section id="top" className="hero">
              <div className="wrap hero-in">
                <div>
                  <p className="kicker">{copy.heroBadge}</p>
                  <h1>
                    {isArabic ? (
                      <>
                        {copy.heroTitle[0]} <em>{copy.heroTitle[1]}</em>.
                      </>
                    ) : (
                      <>
                        {copy.heroTitle[0]} <em>{copy.heroTitle[1]}</em> {copy.heroTitle[2]}{" "}
                        <em className="sage">{copy.heroTitle[3]}</em>.
                      </>
                    )}
                  </h1>
                  <p className="dek">{copy.heroText}</p>
                  <div className="row">
                    <a className="btn warm" href="#templates">
                      {copy.downloadTemplates}
                    </a>
                    <a className="btn ghost" href="#training">
                      {copy.watchTraining}
                    </a>
                    <a className="btn ghost" href="#templates">
                      {copy.downloadManual}
                    </a>
                  </div>
                </div>
                <aside className="card-hero">
                  <ol>
                    {copy.heroCards.map((item, index) => (
                      <li key={item}>
                        <span className="numeral">{heroNumerals[index]}</span>
                        <div>
                          <h3>{item}</h3>
                          <p>{copy.heroCardText[index]}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </aside>
              </div>
              <div className="wrap">
                <PillarRail pillars={copy.pillars} />
              </div>
            </section>

            <section id="about" className="sec">
              <div className="wrap two">
                <div>
                  <p className="kicker">{copy.aboutLabel}</p>
                  <h2>{copy.aboutTitle}</h2>
                  <p className="lead">{copy.aboutParagraphs[0]}</p>
                  <p className="body-copy">{copy.aboutParagraphs[1]}</p>
                </div>
                <div className="trio">
                  {copy.aboutCards.map(([title, text], index) => (
                    <article key={title}>
                      <span className="num">{stepLabel(index, isArabic)}</span>
                      <h3>{title}</h3>
                      <p>{text}</p>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            <section id="pillars" aria-labelledby="pillars-heading" className="sec band">
              <div className="wrap">
                <p className="kicker">{copy.pillarsLabel}</p>
                <h2 id="pillars-heading">{copy.pillarsTitle}</h2>
                <div className="pillars">
                  {copy.pillars.map(([title, subtitle, explanation, steps], index) => (
                    <PillarCard
                      key={title}
                      title={title}
                      subtitle={subtitle}
                      explanation={explanation}
                      steps={steps}
                      index={index}
                      copy={copy}
                      numeral={heroNumerals[index]}
                    />
                  ))}
                </div>
                <PillarRail pillars={copy.pillars} />
                <p className="closing">
                  <ClosingLine
                    text={copy.pillarsClosing}
                    words={isArabic ? ["المعرفة", "السلوك", "الملاحظات"] : ["knowledge", "attitude", "feedback"]}
                  />
                </p>
              </div>
            </section>

            <section id="initiative" className="sec">
              <div className="wrap two">
                <div>
                  <p className="kicker">{copy.initiativeLabel}</p>
                  <h2>{copy.initiativeTitle}</h2>
                </div>
                <div className="trio">
                  {copy.initiativeItems.map(([title, text], index) => (
                    <article key={title}>
                      <span className="num">{stepLabel(index, isArabic)}</span>
                      <h3>{title}</h3>
                      <p>{text}</p>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            <section className="sec cream">
              <div className="wrap">
                <p className="kicker">{copy.audienceLabel}</p>
                <h2>{copy.audienceTitle}</h2>
                <div className="quad stack">
                  {copy.audienceItems.map(([title, text]) => (
                    <article key={title}>
                      <h3>{title}</h3>
                      <p>{text}</p>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            <section className="sec">
              <div className="wrap">
                <p className="kicker">{copy.howLabel}</p>
                <h2>{copy.howTitle}</h2>
                <div className="trio stack">
                  {copy.howSteps.map(([title, text], index) => (
                    <article key={title}>
                      <span className="num">{stepLabel(index, isArabic)}</span>
                      <h3>{title}</h3>
                      <p>{text}</p>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            <section id="templates" className="sec cream">
              <div className="wrap">
                <p className="kicker">{copy.downloadsKicker}</p>
                <h2>{copy.templatesLabel}</h2>
                <p className="lead">{copy.templatesTitle}</p>
                <p className="note">{copy.accessNote}</p>
                {notice && (
                  <p className="note" role="status">
                    {notice}
                  </p>
                )}
                <div className="dl">
                  {localizedTemplates.map((template) => (
                    <article key={template.id}>
                      <span className="chip">{template.format}</span>
                      <h3>{template.name}</h3>
                      <p>{template.description}</p>
                      {downloadsUnlocked ? (
                        <a
                          className="btn primary block"
                          href={publicAsset(template.fileUrl)}
                          download={template.downloadName}
                          onClick={() => trackDownload(template)}
                        >
                          {copy.downloadNow}
                        </a>
                      ) : (
                        <>
                          <button type="button" className="btn primary block" onClick={openDownload}>
                            {copy.fillDownload}
                          </button>
                          <PrivacyConsent copy={copy} href={privacyUrl()} />
                        </>
                      )}
                    </article>
                  ))}
                </div>
                <div className="share">
                  <p>{copy.sharePrompt}</p>
                  <a
                    className="btn ghost"
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareTarget())}`}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    {copy.shareLinkedIn}
                  </a>
                  <button type="button" className="btn ghost" onClick={copyToolkitLink}>
                    {copy.copyLink}
                  </button>
                </div>
              </div>
            </section>

            <section id="training" className="sec">
              <div className="wrap two even">
                <div>
                  <p className="kicker">{copy.trainingKicker}</p>
                  <h2>{copy.trainingLabel}</h2>
                  <p className="lead">{copy.trainingTitle}</p>
                  <h3 className="video-title">{videos[language].title}</h3>
                  <a className="btn ghost" href={videos[language].watchUrl} target="_blank" rel="noopener noreferrer">
                    {copy.watchOnYouTube}
                  </a>
                </div>
                <TrainingPlayer key={language} video={videos[language]} />
              </div>
            </section>

            <section id="feedback" className="sec">
              <div className="wrap two even">
                <div>
                  <p className="kicker">{copy.feedbackLabel}</p>
                  <h2>{copy.feedbackTitle}</h2>
                </div>
                <div>
                  <p className="lead">{copy.feedbackText}</p>
                  <div className="actions">
                    <a className="btn warm" href={feedbackUrl} target="_blank" rel="noreferrer noopener">
                      {copy.feedbackButton}
                    </a>
                    <a className="btn ghost" href={karmWebsiteUrl} target="_blank" rel="noreferrer noopener">
                      {copy.karmWebsite}
                    </a>
                  </div>
                  <PrivacyConsent copy={copy} href={privacyUrl()} />
                </div>
              </div>
            </section>

            <section id="faq" className="sec">
              <div className="wrap two">
                <div>
                  <p className="kicker">{copy.faqLabel}</p>
                  <h2>{copy.faqTitle}</h2>
                </div>
                <div className="faq">
                  {copy.faqs.map(([question, answer]) => (
                    <article key={question}>
                      <h3>{question}</h3>
                      <p>{answer}</p>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="foot">
        <div className="wrap">
          <div className="foot-top">
            <img
              className="foot-logo"
              src={mark}
              alt={logo.alt}
              width={logo.width}
              height={logo.height}
            />
            <div>
              <p className="foot-title">{copy.footerText}</p>
              <p>{copy.footerNote}</p>
            </div>
          </div>
          <div className="foot-bot">
            <p>{copy.usageRights}</p>
            <p>
              {copy.updatedLabel} <time dateTime={updatedISO}>{copy.updated}</time>
            </p>
            <p className="foot-links">
              <a href={homeUrl("#feedback")}>{copy.feedbackLink}</a>
              <a href={privacyUrl()}>{copy.privacyFooterLink}</a>
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
