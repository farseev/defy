/* Defy analytics
 *
 * Every page loads Google Tag Manager (GTM-WFZD3C46). GTM sends the GA4 page view
 * (G-LPDJLDH8ZT) and forwards the events below to GA4 with their parameters.
 * This script only pushes events to the dataLayer; it never loads a tag itself.
 *
 *   defyTrack('event_name', { param: value })   push one event (also used by other scripts)
 *
 * Events sent from here (the popups and the homepage game add their own, see
 * defy-contact.js and index.html):
 *   page_context        on load: page_type, content_language, article_* (no GA4 event, sets parameters)
 *   journal_view        a journal hub (/blog/, /blog/<lang>/) is viewed
 *   article_view        an article is viewed
 *   article_read        article read: 75% of the article scrolled AND 30 s of active time (key event)
 *   journal_browse      second journal page in a session, sent once per session (key event)
 *   journal_filter      a hub filter chip is used
 *   article_click       a card on a hub or in "More from the journal" is clicked
 *   language_switch     a language is chosen in the article language menu
 *   faq_open            an FAQ answer is opened
 *   email_click         a mailto: link is clicked (key event)
 *   login_click         a link to the Defy platform (cloud.defygroup.ai) is clicked
 *   section_view        a homepage section is seen (platform, clients, team, faq, contact)
 */
(function () {
  'use strict';
  if (window.__defyAnalytics) return;
  window.__defyAnalytics = true;

  var dl = window.dataLayer = window.dataLayer || [];
  var ctx = {};            // page parameters added to every event

  // Every event parameter GTM forwards to GA4. Each push resets all of them, because GTM's
  // data layer remembers values from earlier pushes and would otherwise leak them into later events.
  var PARAMS = ['location', 'method', 'game_source', 'game_score', 'game_total', 'game_time_sec', 'percent',
    'section', 'popup', 'completed', 'filter_category', 'link_url', 'link_text', 'language_to', 'faq_question',
    'engaged_seconds', 'journal_pages'];

  function track(name, params) {
    try {
      var o = { event: name };
      var k;
      for (k = 0; k < PARAMS.length; k++) o[PARAMS[k]] = undefined;
      for (k in ctx) if (Object.prototype.hasOwnProperty.call(ctx, k)) o[k] = ctx[k];
      params = params || {};
      for (k in params) if (Object.prototype.hasOwnProperty.call(params, k) && params[k] !== undefined && params[k] !== null) o[k] = params[k];
      dl.push(o);
    } catch (e) {}
  }
  window.defyTrack = track;

  // Old inline calls of the form gtag('event', name, params) keep working through the same path.
  if (typeof window.gtag !== 'function' || window.gtag.__defyShim) {
    var shim = function (cmd, name, params) { if (cmd === 'event') track(name, params); };
    shim.__defyShim = true;
    window.gtag = shim;
  }

  function ss(k, v) {
    try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; }
  }
  function txt(el, n) { return ((el && (el.textContent || '')) + '').replace(/\s+/g, ' ').trim().slice(0, n || 100); }

  /* ---------- page context ---------- */
  var path = location.pathname.replace(/index\.html$/, '');
  var lang = (document.documentElement.lang || 'en').toLowerCase();
  var LANGS = 'fr|de|es|pt|it|nl|pl|zh|zh-hant|ja|ko|hi|id|vi|th';
  var isHub = new RegExp('^/blog/(' + LANGS + ')?/?$').test(path);
  var posting = null;
  try {
    var ld = document.querySelectorAll('script[type="application/ld+json"]');
    for (var i = 0; i < ld.length && !posting; i++) {
      var d = JSON.parse(ld[i].textContent);
      var items = d['@graph'] || (Array.isArray(d) ? d : [d]);
      for (var j = 0; j < items.length; j++) if (items[j] && items[j]['@type'] === 'BlogPosting') { posting = items[j]; break; }
    }
  } catch (e) {}

  var pageType = path === '/' ? 'home'
    : path.indexOf('/office') === 0 ? 'office'
    : isHub ? 'journal_hub'
    : (posting && path.indexOf('/blog/') === 0) ? 'article'
    : path.indexOf('/blog/') === 0 ? 'journal_other'
    : 'other';

  ctx.page_type = pageType;
  ctx.content_language = lang;

  if (pageType === 'article') {
    var og = document.querySelector('meta[property="og:image"]');
    var m = og && /\/og\/(d\d+)-/i.exec(og.getAttribute('content') || '');
    ctx.article_id = m ? m[1].toUpperCase() : (path.split('/').filter(Boolean).pop() || '');
    ctx.article_section = (posting.articleSection || '') + '';
    var au = posting.author;
    if (Array.isArray(au)) au = au[0];
    ctx.article_author = (au && au.name) || '';
    ctx.article_published = ((posting.datePublished || '') + '').slice(0, 10);
  }
  dl.push({ event: 'page_context', page_type: ctx.page_type, content_language: ctx.content_language,
    article_id: ctx.article_id, article_section: ctx.article_section, article_author: ctx.article_author });

  /* ---------- journal ---------- */
  if (pageType === 'journal_hub' || pageType === 'article') {
    if (pageType === 'journal_hub') track('journal_view');
    else track('article_view');

    // second journal page in the same session = the visitor is browsing the journal
    var n = parseInt(ss('defy_journal_pages') || '0', 10) + 1;
    ss('defy_journal_pages', String(n));
    if (n >= 2 && !ss('defy_journal_browse')) {
      ss('defy_journal_browse', '1');
      track('journal_browse', { journal_pages: n });
    }
  }

  if (pageType === 'article') {
    // article_read: 75% of the article body scrolled past and 30 s of visible time on the page
    var body = document.querySelector('article') || document.body;
    var active = 0, deep = false, sent = false, last = Date.now();
    function check() {
      if (sent) return;
      if (deep && active >= 30000) { sent = true; track('article_read', { engaged_seconds: Math.round(active / 1000) }); }
    }
    setInterval(function () {
      var now = Date.now();
      if (document.visibilityState === 'visible') active += Math.min(now - last, 2000);
      last = now;
      check();
    }, 1000);
    var onScroll = function () {
      if (deep) return;
      var r = body.getBoundingClientRect();
      var seen = (window.innerHeight - r.top) / Math.max(r.height, 1);
      if (seen >= 0.75) { deep = true; check(); }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- homepage sections ---------- */
  if (pageType === 'home' && 'IntersectionObserver' in window) {
    var SECTIONS = ['platform', 'clients', 'team', 'faq', 'contact'];
    var seenSec = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var id = en.target.id;
        if (en.isIntersecting && !seenSec[id]) { seenSec[id] = true; track('section_view', { section: id }); io.unobserve(en.target); }
      });
    }, { threshold: 0.4 });
    var watch = function () {
      SECTIONS.forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
  }

  /* ---------- clicks ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;

    var chip = t.closest('.chip[data-cat]');
    if (chip) { track('journal_filter', { filter_category: chip.getAttribute('data-cat') }); return; }

    var a = t.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var loc = a.getAttribute('data-loc') || '';
    if (a.hasAttribute('data-defy-lead') || a.hasAttribute('data-defy-book')) return; // tracked by defy-contact.js

    if (/^mailto:/i.test(href)) {
      track('email_click', { location: loc || (a.closest('footer') ? 'footer' : 'page'), link_text: href.replace(/^mailto:/i, '').split('?')[0] });
      return;
    }
    if (/^https?:\/\/cloud\.defygroup\.ai/i.test(href)) {
      track('login_click', { location: loc || (a.closest('footer') ? 'footer' : (a.closest('header') ? 'header' : 'page')) });
      return;
    }
    if (a.closest('.lsw')) {
      var to = (a.getAttribute('hreflang') || '').toLowerCase();
      if (to && to !== lang) track('language_switch', { language_to: to });
      return;
    }
    if (a.classList.contains('card') || a.classList.contains('card-f')) {
      var where = a.closest('.related') ? 'related' : (a.classList.contains('card-f') ? 'hub_featured' : 'hub');
      var h = a.querySelector('h2,h3');
      track('article_click', { location: where, link_url: href, link_text: txt(h, 100) });
    }
  }, true);

  /* ---------- FAQ ---------- */
  // Answers that are already open when the page loads count only after a close and reopen.
  document.querySelectorAll('details[open]').forEach(function (d) { d.__defyInitOpen = true; });
  document.addEventListener('toggle', function (e) {
    var d = e.target;
    if (!d || d.tagName !== 'DETAILS' || d.classList.contains('lsw')) return;
    if (!d.open) { d.__defyClosed = true; return; }
    if (d.__defyInitOpen && !d.__defyClosed) return;
    track('faq_open', { faq_question: txt(d.querySelector('summary'), 100) });
  }, true);
})();
