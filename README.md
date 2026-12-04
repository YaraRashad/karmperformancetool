# Karm Performance Management Toolkit

Public website for Karm's free CSR Performance Management Toolkit. The page is bilingual (English and Arabic, including right-to-left layout) and explains the toolkit, the three performance pillars, and how to download the manual and template.

Live site: https://performancetoolkit.karmsolar.com/

## What is on the page

- About, pillars, initiative, audience, and how-it-works sections
- Toolkit downloads (Excel template and PDF manual, English and Arabic files)
- English and Arabic training videos on YouTube, one embedded player for the language being viewed
- Feedback and FAQ
- Privacy notice: https://performancetoolkit.karmsolar.com/privacy/ (Arabic: `?lang=ar`)
- Anchors: `#top` `#about` `#pillars` `#initiative` `#templates` `#training` `#feedback` `#faq`

The materials are free for internal use by any organization, with credit to Karm. Not for resale.

## Download access (honor system)

Downloads stay locked until the visitor opens the short Microsoft Form and comes back through the confirmation link.

1. The visitor chooses **Open access form**. The form opens in a new tab: https://forms.cloud.microsoft/r/hD98dw9DaA
2. After they submit, the form's confirmation link should send them to:

   `https://performancetoolkit.karmsolar.com/?access=approved#templates`

3. A visit with `?access=approved` unlocks both files in that browser and remembers the approval in `localStorage` (`karm-downloads-unlocked`), so a later visit without the query stays unlocked. The site does not receive the form answers and does not check them. Anyone who has the approved link can download. That is intentional: the form is how Karm hears who is using the toolkit, and the link is the key. Clicking **Open access form** does not unlock the files by itself.

Feedback uses a separate form: https://forms.cloud.microsoft/r/bkr8FtmFyi — linked from the feedback section and the footer. The footer does not publish an email address.

Language: `?lang=ar` opens the Arabic page (shareable). `?lang=en` opens English. The choice is also stored in `localStorage` under `karm-lang`, and the address bar is updated when someone uses the language button. `?access=approved` and `?lang=ar` can be used together. The same query works on the privacy notice.

The site does not set cookies. The browser stores the language choice (`karm-lang`), whether downloads were unlocked (`karm-downloads-unlocked`), and a local download count (`karm-toolkit-impact`). Those values stay on the device.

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
| Colours and type | `src/index.css` and `src/fonts.css` |
| Logos, downloads, training thumbnails, favicon, share image | `public/` |
| Page title, description, Open Graph, hreflang | `index.html` |

The page background is paper `#FBFAF8`. Subtle sections use stone `#F3F2F0`. The pillars band and the footer use stone `#EDECE9`. Rules are `#DDDBD7`. Ink is `#1F1D1A`, terracotta `#C8553D`, sage `#5A6554`, and umber `#3F3A34`. Terracotta stays exact on large type and the short rules. Small terracotta text and the white label on the terracotta button use a slightly deeper shade of the same hue so they clear WCAG AA.

Headings are Newsreader. Body text is Source Serif Pro. Labels, navigation, and buttons are Libre Franklin. Arabic headings and interface text use IBM Plex Sans Arabic, and Arabic body text uses Noto Naskh Arabic. The files are self-hosted woff2 subsets in `src/fonts.css`.

## Build

```bash
npm run build
npm run preview
```

`npm run build` writes a static site to `dist/`. Asset URLs are relative (`base: "./"`), so the same folder works at https://performancetoolkit.karmsolar.com/ and on the local preview. `dist/` is not committed. GitHub Actions builds it on every push to `main`.

## Deploy (GitHub Pages)

The site is published by the workflow in `.github/workflows/pages.yml`. Pull requests only build. A push to `main` builds `dist/` and deploys it with GitHub Pages.

Pages source is already **GitHub Actions**, and the custom domain is https://performancetoolkit.karmsolar.com/. Leave that source as it is. Do not switch it back to "Deploy from a branch", and do not add a `CNAME` file: the Actions deployment does not need one.

Every merge to `main` deploys on its own. GitHub redirects the previous project Pages address to the custom domain.

## Files that are not the website

- `brand/` holds the full unused logo masters. They are not published.
- `public/sitemap.xml` lists the English and Arabic URLs. `public/robots.txt` allows crawling and points at that sitemap. Both are served from the custom-domain root: https://performancetoolkit.karmsolar.com/robots.txt and https://performancetoolkit.karmsolar.com/sitemap.xml.
