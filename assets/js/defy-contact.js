/* Defy contact popups
 *
 * - Any element with [data-defy-lead] opens the "Talk to Defy" lead form
 *   (https://defy-lead-form.vercel.app) in an on-page popup instead of following its href.
 * - Any element with [data-defy-book] opens the Calendly 30-minute call booking in an on-page popup.
 *
 * Both are progressive: without JavaScript the links still work (mailto: and the Calendly page).
 * Optional attribute data-loc="…" is sent as the click location.
 *
 * Analytics: events go to the dataLayer through window.defyTrack (assets/js/defy-analytics.js),
 * and Google Tag Manager (GTM-WFZD3C46) forwards them to GA4. Event names:
 *   lead_form_open, generate_lead (key event), demo_open, demo_time_selected,
 *   book_demo (key event), popup_close
 */
(function () {
  'use strict';
  if (window.__defyContact) return;
  window.__defyContact = true;

  var LEAD_ORIGIN = 'https://defy-lead-form.vercel.app';
  var LEAD_URL = LEAD_ORIGIN + '/';
  var CAL_ORIGIN = 'https://calendly.com';
  var CAL_URL = 'https://calendly.com/harry-defygroup/30min';

  // UI strings for the popup chrome, by <html lang>. The lead form itself is English.
  var T = {
    en: { close: 'Close', alt: 'Rather pick a time?', book: 'Book a demo', leadTitle: 'Talk to Defy', calTitle: 'Book a demo with Defy' },
    fr: { close: 'Fermer', alt: 'Vous préférez choisir un créneau ?', book: 'Demander une démo', leadTitle: 'Parler à Defy', calTitle: 'Demander une démo de Defy' },
    de: { close: 'Schließen', alt: 'Lieber direkt einen Termin wählen?', book: 'Demo buchen', leadTitle: 'Mit Defy sprechen', calTitle: 'Defy-Demo buchen' },
    es: { close: 'Cerrar', alt: '¿Prefieres elegir una hora?', book: 'Reservar demo', leadTitle: 'Habla con Defy', calTitle: 'Reserva una demo de Defy' },
    pt: { close: 'Fechar', alt: 'Prefere escolher um horário?', book: 'Agendar demo', leadTitle: 'Fale com a Defy', calTitle: 'Agende uma demo da Defy' },
    it: { close: 'Chiudi', alt: 'Preferisci scegliere un orario?', book: 'Prenota una demo', leadTitle: 'Parla con Defy', calTitle: 'Prenota una demo di Defy' },
    nl: { close: 'Sluiten', alt: 'Liever zelf een tijd kiezen?', book: 'Demo plannen', leadTitle: 'Praat met Defy', calTitle: 'Plan een Defy-demo' },
    pl: { close: 'Zamknij', alt: 'Wolisz wybrać termin?', book: 'Umów demo', leadTitle: 'Porozmawiaj z Defy', calTitle: 'Umów demo Defy' },
    'zh-hans': { close: '关闭', alt: '想直接选个时间？', book: '预约演示', leadTitle: '联系 Defy', calTitle: '预约 Defy 演示' },
    'zh-hant': { close: '關閉', alt: '想直接選個時間？', book: '預約演示', leadTitle: '聯絡 Defy', calTitle: '預約 Defy 演示' },
    ja: { close: '閉じる', alt: '日時を選んで予約しますか？', book: 'デモを予約', leadTitle: 'Defy に相談する', calTitle: 'Defy のデモを予約' },
    ko: { close: '닫기', alt: '시간을 직접 고르시겠어요?', book: '데모 예약', leadTitle: 'Defy에 문의하기', calTitle: 'Defy 데모 예약' },
    hi: { close: 'बंद करें', alt: 'सीधे समय चुनना चाहते हैं?', book: 'डेमो बुक करें', leadTitle: 'Defy से बात करें', calTitle: 'Defy डेमो बुक करें' },
    id: { close: 'Tutup', alt: 'Lebih suka memilih waktu?', book: 'Pesan demo', leadTitle: 'Bicara dengan Defy', calTitle: 'Pesan demo Defy' },
    vi: { close: 'Đóng', alt: 'Bạn muốn tự chọn giờ?', book: 'Đặt lịch demo', leadTitle: 'Trò chuyện với Defy', calTitle: 'Đặt lịch demo Defy' },
    th: { close: 'ปิด', alt: 'อยากเลือกเวลาเองไหม?', book: 'จองเดโม', leadTitle: 'คุยกับ Defy', calTitle: 'จองเดโม Defy' }
  };
  var lang = (document.documentElement.lang || 'en').toLowerCase();
  var t = T[lang] || T[lang.split('-')[0]] || (lang === 'zh' ? T['zh-hans'] : null) || T.en;

  function ga(name, params) {
    try {
      if (typeof window.defyTrack === 'function') { window.defyTrack(name, params || {}); return; }
      var o = { event: name, location: undefined, method: undefined, popup: undefined, completed: undefined };
      params = params || {};
      for (var k in params) if (Object.prototype.hasOwnProperty.call(params, k)) o[k] = params[k];
      (window.dataLayer = window.dataLayer || []).push(o);
    } catch (e) {}
  }

  /* ---------- styles (injected once) ---------- */
  var css = '' +
    '.dfy-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(10,10,10,.72);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);' +
      'display:flex;opacity:0;visibility:hidden;transition:opacity .28s cubic-bezier(.22,1,.36,1),visibility 0s linear .28s;overscroll-behavior:contain}' +
    '.dfy-ov.open{opacity:1;visibility:visible;transition:opacity .28s cubic-bezier(.22,1,.36,1)}' +
    '.dfy-x{position:fixed;top:14px;right:14px;z-index:2;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(10,10,10,.55);' +
      'color:#fff;font:400 26px/1 system-ui,-apple-system,sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;transition:background .16s,border-color .16s}' +
    '.dfy-x:hover,.dfy-x:focus-visible{background:#cc0000;border-color:#cc0000;outline:none}' +
    /* lead form: transparent iframe sized to its content, inside a scrolling overlay */
    '.dfy-lead{overflow-y:auto;-webkit-overflow-scrolling:touch}' +
    '.dfy-lead .dfy-in{margin:auto;width:100%;max-width:640px;padding:8px 0 32px;transform:translateY(14px);transition:transform .52s cubic-bezier(.22,1,.36,1)}' +
    '.dfy-lead.open .dfy-in{transform:none}' +
    '.dfy-lead iframe{display:block;width:100%;height:900px;border:0;background:transparent;color-scheme:light}' +
    '.dfy-alt{margin:-28px auto 0;text-align:center;color:rgba(255,255,255,.78);font:400 14px/1.5 "DM Sans",-apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif;padding:0 16px}' +
    '.dfy-alt button{all:unset;cursor:pointer;color:#fff;font-weight:600;border-bottom:1px solid rgba(255,255,255,.5);margin-left:6px}' +
    '.dfy-alt button:hover,.dfy-alt button:focus-visible{border-color:#fff}' +
    '.dfy-lead.sent .dfy-alt button{color:#fff;background:#cc0000;border:0;padding:10px 18px;border-radius:6px;display:inline-block;margin:10px 0 0}' +
    '.dfy-lead.sent .dfy-alt span{display:block}' +
    /* calendly */
    '.dfy-cal{align-items:center;justify-content:center;padding:16px}' +
    '.dfy-cal .dfy-in{position:relative;width:min(1000px,100%);height:min(720px,calc(100dvh - 32px));background:#fff;border-radius:10px;overflow:hidden;' +
      'box-shadow:0 24px 64px rgba(0,0,0,.35);transform:translateY(14px) scale(.985);transition:transform .52s cubic-bezier(.22,1,.36,1)}' +
    '.dfy-cal.open .dfy-in{transform:none}' +
    '.dfy-cal iframe{display:block;width:100%;height:100%;border:0}' +
    '.dfy-spin{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none}' +
    '.dfy-spin:after{content:"";width:28px;height:28px;border-radius:50%;border:3px solid rgba(204,0,0,.18);border-top-color:#cc0000;animation:dfy-r .8s linear infinite}' +
    '.dfy-ready .dfy-spin{display:none}' +
    '.dfy-lead .dfy-spin{position:fixed}' +
    '@keyframes dfy-r{to{transform:rotate(360deg)}}' +
    '@media(max-width:640px){.dfy-cal{padding:0}.dfy-cal .dfy-in{width:100%;height:100%;height:100dvh;border-radius:0}.dfy-cal .dfy-x{top:8px;right:8px}}' +
    '@media(prefers-reduced-motion:reduce){.dfy-ov,.dfy-ov .dfy-in{transition:none!important}.dfy-spin:after{animation-duration:2s}}' +
    'html.dfy-lock,html.dfy-lock body{overflow:hidden!important}';

  var styled = false;
  function injectStyles() {
    if (styled) return;
    styled = true;
    var s = document.createElement('style');
    s.id = 'defy-contact-css';
    s.textContent = css;
    document.head.appendChild(s);
  }

  /* ---------- generic modal ---------- */
  var current = null;      // the open modal
  var lastFocus = null;    // element to return focus to

  function makeModal(kind, title) {
    injectStyles();
    var ov = document.createElement('div');
    ov.className = 'dfy-ov dfy-' + kind;
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', title);
    var x = document.createElement('button');
    x.type = 'button';
    x.className = 'dfy-x';
    x.setAttribute('aria-label', t.close);
    x.innerHTML = '&times;';
    x.addEventListener('click', close);
    var inner = document.createElement('div');
    inner.className = 'dfy-in';
    var spin = document.createElement('div');
    spin.className = 'dfy-spin';
    ov.appendChild(x);
    ov.appendChild(spin);
    ov.appendChild(inner);
    // a click on the dimmed area (not on the content) closes the popup
    ov.addEventListener('mousedown', function (e) {
      if (e.target === ov || (kind === 'lead' && e.target === inner)) ov.__downOutside = true;
    });
    ov.addEventListener('click', function (e) {
      if (ov.__downOutside && (e.target === ov || (kind === 'lead' && e.target === inner))) close();
      ov.__downOutside = false;
    });
    document.body.appendChild(ov);
    return { el: ov, inner: inner, x: x };
  }

  function show(m) {
    if (current && current !== m) hide(current);
    current = m;
    lastFocus = document.activeElement;
    document.documentElement.classList.add('dfy-lock');
    // force a frame so the transition runs
    void m.el.offsetWidth;
    m.el.classList.add('open');
    setTimeout(function () { try { m.x.focus({ preventScroll: true }); } catch (e) { m.x.focus(); } }, 30);
  }

  function hide(m) {
    m.el.classList.remove('open');
  }

  function close() {
    if (!current) return;
    ga('popup_close', {
      popup: current === cal ? 'demo' : 'lead',
      location: current.loc || '',
      completed: current === cal ? (cal.booked ? 'yes' : 'no') : (leadSent ? 'yes' : 'no')
    });
    hide(current);
    current = null;
    document.documentElement.classList.remove('dfy-lock');
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  }

  document.addEventListener('keydown', function (e) {
    if (!current) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'Tab') {
      // keep focus inside the popup (close button, iframe, alt link)
      var f = current.el.querySelectorAll('button, iframe');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- lead form ---------- */
  var lead = null;
  var leadSent = false;

  function buildLead() {
    if (lead) return lead;
    lead = makeModal('lead', t.leadTitle);
    var f = document.createElement('iframe');
    f.title = t.leadTitle;
    f.src = LEAD_URL;
    // send the full page URL as the referrer so the lead records where it came from
    f.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
    f.setAttribute('allowtransparency', 'true');
    f.addEventListener('load', function () { lead.el.classList.add('dfy-ready'); });
    lead.iframe = f;
    lead.inner.appendChild(f);

    var alt = document.createElement('p');
    alt.className = 'dfy-alt';
    alt.innerHTML = '<span></span><button type="button"></button>';
    alt.querySelector('span').textContent = t.alt;
    alt.querySelector('button').textContent = t.book + ' →';
    alt.querySelector('button').addEventListener('click', function () {
      openBook(leadSent ? 'lead_form_success' : 'lead_form');
    });
    lead.inner.appendChild(alt);
    return lead;
  }

  function openLead(loc) {
    var m = buildLead();
    if (leadSent) {
      // a fresh, empty form for the next enquiry
      leadSent = false;
      m.el.classList.remove('sent', 'dfy-ready');
      m.iframe.src = LEAD_URL;
    }
    m.loc = loc || '';
    show(m);
    ga('lead_form_open', { location: m.loc });
  }

  /* ---------- calendly ---------- */
  var cal = null;

  function calSrc(loc) {
    var q = [
      'embed_domain=' + encodeURIComponent(location.hostname || 'defygroup.ai'),
      'embed_type=PopupText',
      'hide_gdpr_banner=1',
      'utm_source=defygroup.ai',
      'utm_medium=website',
      'utm_campaign=book_a_call'
    ];
    if (loc) q.push('utm_content=' + encodeURIComponent(loc));
    return CAL_URL + '?' + q.join('&');
  }

  function openBook(loc) {
    if (!cal) {
      cal = makeModal('cal', t.calTitle);
      var f = document.createElement('iframe');
      f.title = t.calTitle;
      f.setAttribute('allow', 'payment');
      f.addEventListener('load', function () { cal.el.classList.add('dfy-ready'); });
      cal.iframe = f;
      cal.inner.appendChild(f);
    }
    if (!cal.iframe.src || cal.loc !== loc || cal.booked) {
      cal.el.classList.remove('dfy-ready');
      cal.iframe.src = calSrc(loc);
      cal.booked = false;
    }
    cal.loc = loc;
    show(cal);
    ga('demo_open', { location: loc || '' });
  }

  /* ---------- messages from the embedded pages ---------- */
  window.addEventListener('message', function (e) {
    var d = e.data;
    if (e.origin === LEAD_ORIGIN && d && typeof d === 'object' && lead) {
      if (typeof d.defyLeadFormHeight === 'number' && d.defyLeadFormHeight > 0) {
        lead.iframe.style.height = Math.ceil(d.defyLeadFormHeight) + 'px';
        lead.el.classList.add('dfy-ready');
      }
      if (d.defyLeadFormSubmitted) {
        leadSent = true;
        lead.el.classList.add('sent');
        ga('generate_lead', { location: lead.loc || '', method: 'lead_form' });
      }
    }
    if (e.origin === CAL_ORIGIN && d && typeof d.event === 'string' && d.event.indexOf('calendly.') === 0) {
      if (d.event === 'calendly.date_and_time_selected') {
        ga('demo_time_selected', { location: (cal && cal.loc) || '' });
      }
      if (d.event === 'calendly.event_scheduled') {
        if (cal) cal.booked = true;
        ga('book_demo', { location: (cal && cal.loc) || '', method: 'calendly' });
      }
    }
  });

  /* ---------- wiring ---------- */
  function onClick(e) {
    if (e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('[data-defy-lead],[data-defy-book]');
    if (!a) return;
    e.preventDefault();
    var loc = a.getAttribute('data-loc') || '';
    if (a.hasAttribute('data-defy-book')) {
      openBook(loc);
    } else {
      openLead(loc);
    }
  }
  document.addEventListener('click', onClick);

  // warm up the connection when someone is about to click
  var warmed = {};
  function warm(origin) {
    if (warmed[origin]) return;
    warmed[origin] = true;
    var l = document.createElement('link');
    l.rel = 'preconnect';
    l.href = origin;
    document.head.appendChild(l);
  }
  function onIntent(e) {
    var a = e.target.closest && e.target.closest('[data-defy-lead],[data-defy-book]');
    if (!a) return;
    warm(a.hasAttribute('data-defy-book') ? CAL_ORIGIN : LEAD_ORIGIN);
  }
  document.addEventListener('pointerover', onIntent, { passive: true });
  document.addEventListener('focusin', onIntent);

  // public API, e.g. DefyContact.openLead('custom') from other scripts
  window.DefyContact = { openLead: openLead, openBook: openBook, close: close };

  // deep links: /#talk opens the form, /#book opens the calendar
  function fromHash() {
    var h = (location.hash || '').toLowerCase();
    if (h === '#talk' || h === '#contact') openLead('deeplink');
    else if (h === '#book' || h === '#book-a-call') openBook('deeplink');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fromHash);
  else fromHash();
})();
