# Defy website — what changed (16 Oct 2026)

## Structure
- **First screen = the Defy game, unchanged.** `/` still opens on the landing ("Enter site" / "Defy my expectations") and the arcade game is the original code.
- **Choosing "Enter site" turns Defy into a proper website** with a sticky header: **Main · Platform · Clients · Team · Journal (blog) · Log in · Talk to us** and a "▶ Play" button that returns to the game.
  - Returning visitors in the same session, and anyone arriving via an internal link (`/#main`, `/#platform`, …), skip the landing.
  - The main-site content is in the HTML of `/` (not hidden), so search and AI crawlers can read it.
- **Journal (blog):** 16 languages — English `/blog/`, Français `/blog/fr/`, Deutsch `/blog/de/`, Español `/blog/es/`, Português (BR) `/blog/pt/`, Italiano `/blog/it/`, Nederlands `/blog/nl/`, Polski `/blog/pl/`, 简体中文 `/blog/zh/`, 繁體中文 `/blog/zh-hant/`, 日本語 `/blog/ja/`, 한국어 `/blog/ko/`, हिन्दी `/blog/hi/`, Bahasa Indonesia `/blog/id/`, Tiếng Việt `/blog/vi/`, ไทย `/blog/th/`. All 60 articles exist in every language (960 article pages). The 25 articles first written in Spanish, Portuguese, French or German keep their original text and URL; the other versions are translations of the English edition (Traditional Chinese is converted from Simplified with OpenCC s2twp). Every page has a compact language menu (globe button) linking all 16 versions, full hreflang clusters, per-language RSS feeds and per-language 1200×630 preview images. Articles D51–D60 form a series on agency AI adoption and include redrawn framework diagrams.
- **Log in:** the header button and `/login/` both go to https://cloud.defygroup.ai.
- **Founder portraits:** Ian and Alek are now on the same SOMIN-generated backdrop, with matched zoom, tone and red rim light (`/assets/img/founder-*.jpg|webp`).
- The base64 images that were inlined in `index.html` are now real files in `/assets/img/`, which makes the page much lighter.
- **Founders' pet projects** (brugge2026, cannes, cassidyswing, dickietour, eligodublin, hasbro, navarino, roadtoberkshire, twostoneshowdown) and `defy-deck-pipeline.html` are byte-for-byte unchanged and are not linked from the site, sitemap or llms files.

## Google Analytics
G-LPDJLDH8ZT (the exact snippet supplied) is on `/`, every blog hub, every article and `/login/`. Extra events: `enter_site`, `play_game`, `login_click`, `contact_click`, `blog_click`, `blog_filter`, `login_redirect`.

## SEO / AEO / GEO
- Every page has: title, meta description, canonical, robots (max-image-preview:large), Open Graph and Twitter cards with 1200×630 preview images (one per article and language, in Defy brand), hreflang clusters across languages with x-default = English, and favicons/app icons (`favicon.ico/.svg`, 16/32/48, apple-touch, 192/512) plus `site.webmanifest`.
- JSON-LD: Organization (founders), WebSite, three SoftwareApplications, FAQPage and a speakable WebPage on `/`. Each article has BlogPosting (citations, workTranslation/translationOfWork links, speakable), FAQPage and BreadcrumbList. Each hub has Blog and BreadcrumbList.
- Answer-first article layout: "The question behind this article" with a short answer, key takeaways, question-style H2s, one table, a numbered how-to, FAQ, sources and a "Why we wrote this" note.
- Files: `sitemap.xml` (hreflang + image entries), `robots.txt` (search + AI crawlers allowed, /login/ disallowed), RSS per language (`/blog/feed.xml`, `/blog/zh/feed.xml`, …), `llms.txt`, `llms-full.txt`, `ai.txt`, `humans.txt`, `.well-known/security.txt`.

## Domain assumption
All absolute URLs use **https://defygroup.ai**. If the site is served from another host (for example www.), search-and-replace that string before deploying. No CNAME file was added.

## Dates
All articles are dated 16 Oct 2026, the day they were produced. To stagger publication, change the dates in the article JSON and rebuild, or edit `datePublished` and the visible dates.

## Contact popups (11 Dec 2026)
- **Header "Book a demo" button.** The top-header button (renamed from "Talk to us", translated per language) (home, every blog hub and article in all 16 languages, /office) opens https://calendly.com/harry-defygroup/30min in an on-page popup.
- **Every other contact button = lead form.** "Start a conversation" and "Contact us" buttons (home closing CTA, blog closing band, each article's "How Defy helps" box and sidebar, /office panels) open the Talk-to-Defy lead form (defy-lead-form.vercel.app) in an on-page popup. Visitors stay on defygroup.ai; the form is embedded, not linked. The popup resizes to the form, closes with ×, Esc or a click outside, and sends the page URL as the referrer. Under the form, a "Rather pick a time? Book a demo" link opens the calendar.
- Footer email links stay plain `mailto:`. Without JavaScript, the header button falls back to the Calendly page and the others to email.
- Code: `/assets/js/defy-contact.js` (one script, no dependencies). Mark any element with `data-defy-lead` (form) or `data-defy-book` (calendar), plus optional `data-loc`, to reuse it. Deep links `#talk` and `#book` open the popups.
- New GA events: `lead_form_open`, `generate_lead` (form sent), `book_call_click`, `book_call_open`, `book_call_scheduled` (Calendly booking confirmed). `contact_click` is unchanged.

## 30 new articles for SMEs and enterprise teams (11 Dec 2026)
- **D61–D90**, 15 for SMEs (section "SME growth") and 15 for enterprise marketing teams ("Enterprise AI"), on recent AI marketing trends and how AI is changing marketing work. Topics were chosen from Google Ads Keyword Planner and Google Trends (e.g. AI agents for small business, AI CRM, AI customer segmentation, enterprise AI, agentic AI, generative/answer engine optimization, Model Context Protocol, AI governance, marketing mix modelling, zero-click search).
- Published every 3 days from 15 Sep to 11 Dec 2026. Every cited source is dated on or before its article's date.
- Bylines with Person schema and LinkedIn links: Prof. Aleks Farseev (co-founder & CTO), Dr. C. Daniel Onishchenko (Head of Research & Data Science), Harry Sharpe (Sales Executive), Kaitlin Khu (Operations).
- All 16 languages (480 pages), same template, GA, contact popups, canonical, hreflang, Open Graph/Twitter cards, BlogPosting + FAQPage + BreadcrumbList JSON-LD, speakable, answer-first layout, FAQ, sources.
- New hero images (`/assets/blog/hero/d61–d90`, made with ElevenLabs in the house style) and 480 share images (`/assets/blog/og/d61–d90-<lang>.jpg`).
- All 16 journal hubs: 90 articles, newest (D90) featured, new **SME growth** and **Enterprise AI** filters. RSS feeds, `sitemap.xml` (+480 URLs with hreflang and images), `llms.txt` and `llms-full.txt` updated.
