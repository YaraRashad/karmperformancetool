# Karm Performance Management Toolkit

Public website for Karm's free CSR Performance Management Toolkit. The page is bilingual (English and Arabic, including right-to-left layout) and explains the toolkit, the three performance pillars, and how to download the manual and template.

Live site: https://yararashad.github.io/karmperformancetool/

## What is on the page

- About, pillars, initiative, audience, and how-it-works sections
- Toolkit downloads (Excel template and PDF manual, English and Arabic files)
- English and Arabic training videos on YouTube, one embedded player for the language being viewed
- Feedback and FAQ
- Privacy notice: https://yararashad.github.io/karmperformancetool/privacy/ (Arabic: `?lang=ar`)
- Anchors: `#top` `#about` `#pillars` `#initiative` `#templates` `#training` `#feedback` `#faq`

The materials are free for non-commercial use under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/), with attribution to Karm. See `LICENSE`.

## Download access (honor system)

Downloads stay locked until the visitor opens the short Microsoft Form and comes back through the confirmation link.

1. The visitor chooses **Open access form**. The form opens in a new tab: https://forms.cloud.microsoft/r/hD98dw9DaA
2. After they submit, the form's confirmation link should send them to:

   `https://yararashad.github.io/karmperformancetool/?access=approved#templates`

3. A visit with `?access=approved` unlocks both files in that browser. The site does not receive the form answers and does not check them. Anyone who has the approved link can download. That is intentional: the form is how Karm hears who is using the toolkit, and the link is the key.

Feedback uses a separate form: https://forms.cloud.microsoft/r/bkr8FtmFyi — linked from the feedback section and the footer. The footer does not publish an email address.

Language: `?lang=ar` opens the Arabic page (shareable). `?lang=en` opens English. The choice is also stored in `localStorage` under `karm-lang`, and the address bar is updated when someone uses the language button. `?access=approved` and `?lang=ar` can be used together. The same query works on the privacy notice.

The site does not set cookies. The browser stores the language choice (`karm-lang`) and a local download count (`karm-toolkit-impact`). Those values stay on the device.

## Edit the site

You need Node.js 20 or newer.

```bash
npm install
npm run dev
```

`npm run dev` opens a local preview with refresh on save.

| Change | Where |
| --- | --- |
| Wording, navigation, FAQ | `src/content.js` |
| Layout or behaviour | `src/App.jsx` and `src/index.css` |
| Colours | `tailwind.config.js` |
| Logos, downloads, training thumbnails, favicon, share image | `public/` |
| Page title, description, Open Graph, hreflang | `index.html` |

Logo colours (`#A7D542` green, `#55C4EB` blue, `#FAA626` orange, `#F24B4B` red) stay on large headings that already meet WCAG AA and on decorative bars and dots. Small text and white text on buttons use the darker `*-ink` and `*-strong` shades in `tailwind.config.js`. Those shades are the same hues, darkened until normal text clears 4.5:1 and large text clears 3:1. Putting the bright logo colours back on small text or on white button labels will fail contrast again.

Inter is not used. It was named in the old font stack but never loaded. The site uses the visitor's system fonts, including fonts that cover Arabic.

## Build

```bash
npm run build
npm run preview
```

`npm run build` writes a static site to `dist/`. Asset URLs are relative, so the same folder works on the project Pages URL and on the local preview. `dist/` is not committed. GitHub Actions builds it on every push to `main`.

## Deploy (GitHub Pages)

The site is published by the workflow in `.github/workflows/pages.yml`. Pull requests only build. A push to `main` builds `dist/` and deploys it with GitHub Pages.

Pages is still set to deploy the files on the `main` branch directly. That setting will serve this repository's source, which is not the built site, so it has to change **before** this update is merged:

1. Open **Settings → Pages** for `YaraRashad/karmperformancetool`  
   https://github.com/YaraRashad/karmperformancetool/settings/pages
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.  
   Leave it there. Do not choose "Deploy from a branch".
3. Merge the pull request. The **Deploy GitHub Pages** workflow runs and publishes `dist/`.
4. If GitHub holds the first run for approval, open the **Actions** tab, approve **Deploy GitHub Pages**, and let it finish.

Switch the source first, then merge. The previous deployment stays up until the workflow publishes the new one. Merging first, while Source is still "Deploy from a branch", would replace the live site with the unbuilt project.

After that, every merge to `main` deploys on its own. No branch or folder setting to maintain.

## Files that are not the website

- `brand/` holds the full unused logo masters. They are not published.
- `public/sitemap.xml` lists the English and Arabic URLs. `public/robots.txt` allows crawling and points at that sitemap. On a project site, crawlers do not read those files from `https://yararashad.github.io/karmperformancetool/`. They look at the host root (`https://yararashad.github.io/robots.txt`), which this repository cannot control. The sitemap can still be submitted by hand (for example in Search Console).
