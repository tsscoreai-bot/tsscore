/* TSSCORE.AI — consent-aware GA4 conversion event tracking.
   Page views remain handled by the existing GA4 configuration.
   This file records useful CTA/form events only after analytics consent. */
(function () {
  'use strict';

  function hasAnalyticsConsent() {
    return /(?:^|;\\s*)tss_consent=granted/.test(document.cookie);
  }

  function sendEvent(name, params) {
    if (!hasAnalyticsConsent()) return;
    window.dataLayer = window.dataLayer || [];
    // Queue in the same format used by gtag(), including when gtag.js is still loading.
    window.dataLayer.push([ 'event', name, params || {} ]);
  }

  document.addEventListener('click', function (event) {
    var link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if (!link) return;

    var href = (link.getAttribute('href') || '').trim();
    if (!href) return;

    if (/^https?:\\/\\/(?:www\\.)?cal\\.com\\//i.test(href)) {
      sendEvent('book_meeting_click', { link_url: href, link_text: (link.textContent || '').trim().slice(0, 100) });
    } else if (/^https?:\\/\\/wa\\.me\\//i.test(href)) {
      sendEvent('contact_click', { contact_method: 'whatsapp', link_url: href });
    } else if (/^mailto:/i.test(href)) {
      sendEvent('contact_click', { contact_method: 'email' });
    }
  }, true);

  document.addEventListener('submit', function (event) {
    var form = event.target;
    if (!form || !form.matches || !form.matches('form')) return;
    sendEvent('contact_form_attempt', {
      form_id: form.id || 'unnamed_form',
      page_path: window.location.pathname
    });
  }, true);
})();
