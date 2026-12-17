/* =====================================================================
   Site Chrome — Header/Footer JavaScript
   - Theme-Switch: Header-Textfarbe wechselt zwischen hell und dunkel,
     basierend auf data-theme der gerade sichtbaren Sektion.
   - Dropdown: Fotografie-Untermenü öffnet sich per Hover (Desktop)
     und per Klick/Tap (Touch + Mobile).
   - Mobile Overlay: Menü-Toggle öffnet/schließt das Vollbild-Menü.
   - Aktiver Zustand: data-current auf <header data-current="..."> wird
     auf passende Nav-Links und Submenu-Links übertragen.
   ===================================================================== */

(function () {
  'use strict';

  function ready(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn, { once: true });
    } else { fn(); }
  }

  /* ---------- Headlines: nie mitten im Wort umbrechen ----------------
     Grosse Versal-Headlines duerfen nicht "GROSSFORM / AT" umbrechen. CSS
     trennt Headlines nicht mehr automatisch (site-readability.css). Passt ein
     einzelnes Wort trotzdem nicht in die Spalte, wird nur diese Headline
     schrittweise verkleinert, bis es passt (maximal auf 55 %). Gemessen wird
     erst nach dem Laden der Schriften und erneut bei Groessenaenderungen. */
  (function () {
    const selector = 'h1:not(.sr-only), h2, h3, .hero-title, .local-title, .pd-title, .hero-mr__title, .lp-display, .display';
    function fit(el) {
      if (el.dataset.fitSize) { el.style.fontSize = ''; el.style.maxWidth = ''; delete el.dataset.fitSize; }
      if (!el.isConnected || el.offsetWidth === 0) return;
      el.classList.add('mr-fit-measure');
      const overflow = function () { return el.scrollWidth / Math.max(1, el.clientWidth); };
      if (overflow() <= 1.002) { el.classList.remove('mr-fit-measure'); return; }
      el.dataset.fitSize = '1';
      const base = parseFloat(getComputedStyle(el).fontSize);
      /* Maximalbreite in ch/em schrumpft mit der Schrift mit: dann hilft
         Verkleinern nicht – stattdessen die Maximalbreite aufheben. */
      const before = overflow();
      el.style.fontSize = (base * 0.9).toFixed(2) + 'px';
      if (overflow() >= before - 0.004) {
        el.style.fontSize = '';
        el.style.maxWidth = 'none';
      }
      let size = parseFloat(getComputedStyle(el).fontSize);
      const min = base * 0.55;
      let steps = 0;
      while (overflow() > 1.002 && size > min && steps < 16) {
        size *= 0.94;
        el.style.fontSize = size.toFixed(2) + 'px';
        steps++;
      }
      el.classList.remove('mr-fit-measure');
    }
    function fitAll() {
      document.querySelectorAll(selector).forEach(fit);
    }
    window.mrFitHeadlines = fitAll;
    let timer = 0;
    function queue() {
      clearTimeout(timer);
      timer = setTimeout(fitAll, 120);
    }
    ready(function () {
      fitAll();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
      window.addEventListener('resize', queue, { passive: true });
    });
  })();

  function parseSrcset(srcset) {
    if (!srcset) return [];
    return srcset
      .split(',')
      .map(function (candidate) {
        const value = candidate.trim();
        if (!value) return null;
        const descriptor = value.match(/\s+(\d+(?:\.\d+)?[wx])$/);
        const url = descriptor ? value.slice(0, descriptor.index).trim() : value;
        const width = descriptor && descriptor[1].endsWith('w') ? parseInt(descriptor[1], 10) : 0;
        return url ? { url: url, width: width } : null;
      })
      .filter(Boolean);
  }

  function absoluteImageUrl(url) {
    try {
      return new URL(url, document.baseURI).href;
    } catch (_) {
      return url || '';
    }
  }

  function pushUniqueImageUrl(items, seen, url, currentUrl) {
    if (!url) return;
    const absolute = absoluteImageUrl(url);
    if (!absolute || absolute === currentUrl || seen.has(absolute)) return;
    seen.add(absolute);
    items.push(url);
  }

  function collectImageFallbacks(image) {
    const currentUrl = absoluteImageUrl(image.currentSrc || image.src || '');
    const seen = new Set();
    const fallbacks = [];

    pushUniqueImageUrl(fallbacks, seen, image.getAttribute('data-img-fallback'), currentUrl);
    pushUniqueImageUrl(fallbacks, seen, image.getAttribute('data-full'), currentUrl);
    pushUniqueImageUrl(fallbacks, seen, image.getAttribute('data-src'), currentUrl);
    pushUniqueImageUrl(fallbacks, seen, image.getAttribute('src'), currentUrl);

    const ownCandidates = parseSrcset(image.getAttribute('srcset') || image.getAttribute('data-srcset') || '')
      .sort(function (a, b) { return (a.width || 0) - (b.width || 0); });
    ownCandidates.forEach(function (candidate) {
      pushUniqueImageUrl(fallbacks, seen, candidate.url, currentUrl);
    });

    if (image.parentElement && image.parentElement.tagName === 'PICTURE') {
      image.parentElement.querySelectorAll('source').forEach(function (source) {
        parseSrcset(source.getAttribute('srcset') || source.getAttribute('data-srcset') || '')
          .sort(function (a, b) { return (a.width || 0) - (b.width || 0); })
          .forEach(function (candidate) {
            pushUniqueImageUrl(fallbacks, seen, candidate.url, currentUrl);
          });
      });
    }

    return fallbacks;
  }

  function disableResponsiveImageSelection(image) {
    if (image.hasAttribute('srcset')) {
      image.dataset.originalSrcset = image.dataset.originalSrcset || image.getAttribute('srcset') || '';
      image.removeAttribute('srcset');
    }

    if (!image.parentElement || image.parentElement.tagName !== 'PICTURE') return;
    image.parentElement.querySelectorAll('source').forEach(function (source, index) {
      if (source.hasAttribute('srcset')) {
        source.dataset.originalSrcset = source.dataset.originalSrcset || source.getAttribute('srcset') || '';
        source.removeAttribute('srcset');
      }
      if (source.hasAttribute('data-srcset')) {
        source.dataset.originalDataSrcset = source.dataset.originalDataSrcset || source.getAttribute('data-srcset') || '';
        source.removeAttribute('data-srcset');
      }
      source.dataset.imageRecoverySource = String(index);
    });
  }

  function markImageLoaded(image) {
    if (!image || image.naturalWidth <= 0) return;
    image.classList.add('is-loaded');
    image.removeAttribute('data-img-broken');
    delete image.dataset.imgRecovering;
  }

  function recoverImage(image) {
    if (!image || image.tagName !== 'IMG') return false;
    if (!image.getAttribute('src') && !image.getAttribute('srcset')) return false;
    if (!image.__mrImageFallbacks) {
      image.__mrImageFallbacks = collectImageFallbacks(image);
    }

    const queue = image.__mrImageFallbacks;
    const attempt = Number(image.dataset.imgRecoveryAttempt || '0');
    const next = queue[attempt];

    if (next) {
      image.dataset.imgRecoveryAttempt = String(attempt + 1);
      image.dataset.imgRecovering = '1';
      image.removeAttribute('data-img-broken');
      disableResponsiveImageSelection(image);
      image.src = next;
      return true;
    }

    image.dataset.imgBroken = 'true';
    image.classList.add('is-loaded');
    return false;
  }

  function watchImage(image) {
    if (!image || image.tagName !== 'IMG' || image.dataset.imgWatch === '1') return;
    image.dataset.imgWatch = '1';
    image.addEventListener('load', function () {
      if (image.getAttribute('src') || image.getAttribute('srcset')) markImageLoaded(image);
    });
    image.addEventListener('error', function () {
      if (image.getAttribute('src') || image.getAttribute('srcset')) recoverImage(image);
    });

    if (!image.getAttribute('src') && !image.getAttribute('srcset')) return;
    if (!image.complete) return;
    if (image.naturalWidth > 0) markImageLoaded(image);
    else recoverImage(image);
  }

  document.addEventListener('error', function (event) {
    const target = event.target;
    if (target && target.tagName === 'IMG' && target.dataset.imgWatch !== '1') recoverImage(target);
  }, true);

  ready(function () {
    document.querySelectorAll('img').forEach(watchImage);
    if ('MutationObserver' in window) {
      new MutationObserver(function (mutations) {
        mutations.forEach(function (mutation) {
          mutation.addedNodes.forEach(function (node) {
            if (!node || node.nodeType !== 1) return;
            if (node.tagName === 'IMG') watchImage(node);
            if (node.querySelectorAll) node.querySelectorAll('img').forEach(watchImage);
          });
        });
      }).observe(document.documentElement, { childList: true, subtree: true });
    }

    (function () {
      const images = Array.from(document.querySelectorAll('img[data-src]'));
      if (images.length === 0) return;

      function load(image) {
        if (image.dataset.src) {
          image.src = image.dataset.src;
          delete image.dataset.src;
        }
        if (image.dataset.srcset) {
          image.srcset = image.dataset.srcset;
          delete image.dataset.srcset;
        }
      }

      if (!('IntersectionObserver' in window)) {
        images.forEach(load);
        return;
      }

      const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          observer.unobserve(entry.target);
          load(entry.target);
        });
      }, { rootMargin: '1000px 0px' });

      images.forEach(function (image) {
        observer.observe(image);
      });
    })();

    const bar = document.getElementById('topbar');
    if (!bar) return;

    const pagePath = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const hasInlineInquiry = !!document.querySelector('section[data-contact-section]');

    function pageIntent() {
      const title = (document.querySelector('h1')?.textContent || document.title || '').replace(/\s+/g, ' ').trim();
      const base = {
        key: 'projekt',
        label: 'Projekt',
        title: 'Der naechste Schritt bleibt klein.',
        lead: 'Ein kurzer Kontext reicht: Motiv, Ziel, Zeitraum und gewuenschte Nutzung. Daraus entsteht ein klares Rueckfrage- oder Angebotsfenster.',
        cards: [
          ['Passend fuer', 'Marke, Sammlung oder Privatprojekt', 'Wenn Bilder nicht nur dokumentieren, sondern Wert, Haltung oder Verkauf staerken sollen.'],
          ['Ergebnis', 'Bildserie statt Zufallstreffer', 'Planung, Licht, Auswahl und Uebergabe werden auf die spaetere Nutzung abgestimmt.'],
          ['Naechster Schritt', 'Kurze Anfrage, dann Klarheit', 'Du musst noch kein fertiges Konzept haben. Wir klaeren Umfang, Ort und Ablauf gemeinsam.']
        ]
      };

      if (/automobil|automotive|autofotografie|fahrzeugfotografie|autohaus|autoverkauf/.test(pagePath)) {
        return Object.assign({}, base, {
          key: 'automobil',
          label: 'Automobil',
          title: 'Fuer Verkauf, Showroom und Kampagne.',
          cards: [
            ['Passend fuer', 'Fahrzeugverkauf, Showroom, Marke', 'Exterieur, Interieur und Details werden als verwertbare Bildserie geplant.'],
            ['Wichtig', 'Wert sichtbar machen', 'Lack, Linien, Zustand und Nutzung brauchen klare Motive statt beliebiger Fahrzeugbilder.'],
            ['Naechster Schritt', 'Fahrzeug, Ziel, Zeitfenster', 'Diese drei Angaben reichen fuer eine erste Einschaetzung und den passenden Ablauf.']
          ]
        });
      }
      if (/sportwagen|performance-car|exotic-car|supersportwagen/.test(pagePath)) {
        return Object.assign({}, base, {
          key: 'sportwagen',
          label: 'Sportwagen',
          title: 'Fuer Verkauf, Sammlung und Markenwirkung.',
          cards: [
            ['Passend fuer', 'Sportwagen & Performance Cars', 'Hero-Motive, Detailserien und komplette Sets fuer Verkauf, Sammlung, Social oder Kampagne.'],
            ['Wichtig', 'Linie, Licht und Material', 'Lack, Form und Innenraum brauchen kontrollierte Perspektiven statt schneller Schnappschuesse.'],
            ['Naechster Schritt', 'Fahrzeug, Ort, Zeitfenster', 'Diese drei Angaben reichen fuer eine erste Einschaetzung und einen sinnvollen Ablauf.']
          ]
        });
      }
      if (/oldtimer|classic-car|youngtimer|sammlerfahrzeug/.test(pagePath)) {
        return Object.assign({}, base, {
          key: 'oldtimer',
          label: 'Oldtimer',
          title: 'Fuer Fahrzeuge mit Geschichte und Wert.',
          cards: [
            ['Passend fuer', 'Sammlung, Verkauf oder Dokumentation', 'Die Serie zeigt Zustand, Charakter und Details ohne Auktionskatalog-Kaelte.'],
            ['Wichtig', 'Authentizitaet vor Effekt', 'Licht und Location sollen Herkunft und Material staerken, nicht ueberdecken.'],
            ['Naechster Schritt', 'Fahrzeug, Standort, Ziel', 'Mehr braucht es fuer die erste Klaerung meist nicht.']
          ]
        });
      }
      if (/motorrad|bike|biker|custom-bike/.test(pagePath)) {
        return Object.assign({}, base, {
          key: 'motorrad',
          label: 'Motorrad',
          title: 'Fuer Haltung, Linie und Maschine.',
          cards: [
            ['Passend fuer', 'Bike, Custom Build oder Portrait', 'Motorrad, Fahrer und Material werden als zusammenhaengende Geschichte gedacht.'],
            ['Wichtig', 'Form und Koerpersprache', 'Die Bildserie braucht Rhythmus: Totale, Details, Haltung, Bewegung.'],
            ['Naechster Schritt', 'Bike, Stil, Zeitfenster', 'Kurze Eckdaten reichen fuer eine erste Richtung.']
          ]
        });
      }
      if (/portrait|business-portrait|headshot|personal-branding|unternehmensportrait|pressefoto/.test(pagePath)) {
        return Object.assign({}, base, {
          key: 'portrait',
          label: 'Portrait',
          title: 'Fuer Praesenz ohne generische Posen.',
          cards: [
            ['Passend fuer', 'Personal Branding, Presse, Team', 'Portraits werden auf Rolle, Kontext und spaetere Nutzung abgestimmt.'],
            ['Wichtig', 'Fuehrung statt Pose', 'Licht, Hintergrund und Ablauf geben Sicherheit, ohne die Person zu glatt zu machen.'],
            ['Naechster Schritt', 'Person, Ziel, Ort', 'Damit laesst sich der Rahmen schnell klaeren.']
          ]
        });
      }
      if (/landschaft|wandbilder|naturfotografie|fine-art-prints/.test(pagePath)) {
        return Object.assign({}, base, {
          key: 'landschaft',
          label: 'Landschaft',
          title: 'Fuer Prints, Raeume und ruhige Bildwirkung.',
          cards: [
            ['Passend fuer', 'Fine-Art, Wandbild, Serie', 'Motiv, Format und Material werden zusammen gedacht.'],
            ['Wichtig', 'Raum, Format, Abstand', 'Ein gutes Wandbild entsteht nicht nur im Motiv, sondern im Zusammenspiel mit dem Ort.'],
            ['Naechster Schritt', 'Raum oder Motividee', 'Ein Foto, Mass oder Raumkontext reicht fuer den Einstieg.']
          ]
        });
      }
      if (/webdesign|videografie|werbetechnik|druck|grossformat|fotolabor|viola|leistungen|weitere-dienstleistungen/.test(pagePath)) {
        return Object.assign({}, base, {
          key: 'zusatzleistung',
          label: 'Zusatzleistung',
          title: 'Wenn Bild, Print und Auftritt zusammenpassen sollen.',
          cards: [
            ['Passend fuer', 'Print, Web, Video oder Ausstattung', 'Sinnvoll, wenn die fotografische Sprache auch im Material oder digitalen Auftritt weitergehen soll.'],
            ['Wichtig', 'Ein Ansprechpartner', 'Ablauf, Bildsprache und Partner werden gemeinsam koordiniert.'],
            ['Naechster Schritt', 'Ziel, Medium, Timing', 'Damit laesst sich schnell klaeren, welche Leistung passt.']
          ]
        });
      }
      if (/blog|journal/.test(pagePath)) {
        return Object.assign({}, base, {
          key: 'journal',
          label: 'Journal',
          title: 'Aus dem Thema kann direkt ein Projekt werden.',
          cards: [
            ['Passend fuer', 'Aehnliche Bildsprache', 'Wenn der Artikel eine Richtung trifft, laesst sich daraus ein konkretes Shooting entwickeln.'],
            ['Wichtig', 'Kontext statt fertiges Briefing', 'Ein paar Stichpunkte reichen, um Motiv, Nutzung und Aufwand einzuordnen.'],
            ['Naechster Schritt', 'Kurz anfragen', 'Ich melde mich mit Rueckfragen oder einem sinnvollen naechsten Schritt.']
          ]
        });
      }
      if (/ueber-mich/.test(pagePath)) {
        return Object.assign({}, base, {
          key: 'about',
          label: 'Haltung',
          title: 'Wenn die Haltung passt, klaeren wir das Projekt.',
          cards: [
            ['Passend fuer', 'Menschen mit konkreter Bildabsicht', 'Nicht jedes Motiv braucht Laerm. Viele brauchen Ruhe, Praezision und Richtung.'],
            ['Wichtig', 'Direkte Abstimmung', 'Du sprichst direkt mit Matthias, nicht mit einer anonymen Produktionsschicht.'],
            ['Naechster Schritt', 'Idee kurz skizzieren', 'Ein Absatz reicht, um den Rahmen zu pruefen.']
          ]
        });
      }
      if (pagePath === 'index.html' || pagePath === '') {
        return Object.assign({}, base, {
          key: 'home',
          label: 'Fotografie',
          title: 'Schnell erkennen, ob der Stil passt.',
          lead: 'Die Seite ist gross und visuell. Diese Kurzstrecke ordnet ein, wofuer die Arbeit am haeufigsten angefragt wird.',
          cards: [
            ['Automotive', 'Verkauf, Sammlung, Kampagne', 'Fahrzeuge als Wertobjekt, Marke oder Editorial-Motiv.'],
            ['Portrait', 'Praesenz ohne generische Posen', 'Menschen, Teams und Rollen mit ruhiger Fuehrung.'],
            ['Print & Raum', 'Fine-Art und Wandbilder', 'Bild, Format, Material und Raum zusammen gedacht.']
          ]
        });
      }
      return base;
    }

    function inquiryHref() {
      return hasInlineInquiry ? '#anfrage' : '/contact.html#anfrage';
    }

    function trackConversionEvent(name, detail) {
      const payload = Object.assign({
        event: name,
        page: pagePath,
        path: location.pathname,
        title: document.title,
        intent: pageIntent().key
      }, detail || {});
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(payload);
      document.dispatchEvent(new CustomEvent('mr:conversion', { detail: payload }));
    }

    /* Platzierung einer CTA ableiten (Hero/Sticky/Exit/Footer/Nav/Contact),
       damit sich auswerten laesst, welche Position konvertiert. */
    function ctaPlacement(el) {
      if (!el || !el.closest) return 'body';
      if (el.closest('.mr-sticky-cta') || el.getAttribute('data-cta-role') === 'mobile-sticky') return 'sticky';
      if (el.closest('.mr-exit-cta')) return 'exit';
      if (el.closest('.topbar, header')) return 'header';
      if (el.closest('.mr-contact, [data-contact-section]')) return 'contact';
      if (el.closest('.mr-footer, footer')) return 'footer';
      if (el.closest('.hero, #hero, .hero-stage, [data-hero]')) return 'hero';
      return 'body';
    }

    /* ---------- Mobile quick CTA -----------------------------------------
       The desktop header CTA is hidden on small screens to keep the menu
       usable. Add a compact sticky action so mobile visitors can start an
       inquiry without opening navigation first.
       --------------------------------------------------------------------- */
    (function () {
      const source = bar.querySelector('.topbar__cta');
      if (!source || document.querySelector('.mr-sticky-cta') || document.querySelector('[data-mobile-cta]')) return;
      const sticky = document.createElement('a');
      sticky.className = 'mr-sticky-cta';
      sticky.href = source.getAttribute('href') || '/contact.html#anfrage';
      sticky.textContent = source.textContent || 'Projekt anfragen';
      sticky.setAttribute('aria-label', sticky.textContent);
      sticky.setAttribute('data-cta-role', 'mobile-sticky');
      // Eigene Landmark, damit der fixe Button nicht außerhalb jeder Region liegt (axe: region).
      const stickyRegion = document.createElement('div');
      stickyRegion.setAttribute('role', 'region');
      stickyRegion.setAttribute('aria-label', 'Schnellkontakt');
      stickyRegion.appendChild(sticky);
      document.body.appendChild(stickyRegion);

      let stickyThreshold = window.innerHeight * 0.62;
      let stickyRaf = 0;

      function syncStickyVisibility() {
        stickyRaf = 0;
        sticky.classList.toggle('is-visible', window.scrollY > stickyThreshold);
      }

      function queueStickyVisibility() {
        if (stickyRaf) return;
        stickyRaf = requestAnimationFrame(syncStickyVisibility);
      }

      queueStickyVisibility();
      window.addEventListener('scroll', queueStickyVisibility, { passive: true });
      window.addEventListener('resize', function () {
        stickyThreshold = window.innerHeight * 0.62;
        queueStickyVisibility();
      }, { passive: true });
    })();

    /* ---------- Stuck header background on scroll -------------------------
       On mobile the header is flush to the top edge and transparent at
       scroll-top; once the page scrolls it gains a blurred, legible bar.
       (CSS scopes the visible effect to <=980px; the class is harmless on
       desktop.) ----------------------------------------------------------- */
    (function () {
      let stuckRaf = 0;
      function syncStuck() {
        stuckRaf = 0;
        bar.classList.toggle('is-stuck', window.scrollY > 8);
      }
      function queueStuck() {
        if (stuckRaf) return;
        stuckRaf = requestAnimationFrame(syncStuck);
      }
      syncStuck();
      window.addEventListener('scroll', queueStuck, { passive: true });
    })();

    /* ---------- Conversion intent tracking -------------------------------
       The site currently has no analytics stack in the markup. This creates a
       clean event surface for future GA4/Plausible/etc. without coupling the
       UI to a vendor: clicks push into dataLayer and dispatch mr:conversion.
       --------------------------------------------------------------------- */
    (function () {
      document.addEventListener('click', function (e) {
        const el = e.target.closest && e.target.closest('a,button');
        if (!el) return;
        const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
        const href = el.getAttribute && (el.getAttribute('href') || '');
        const isCta = /anfrag|kontakt|projekt|mailto:|tel:|portfolio|arbeiten ansehen/i.test(text + ' ' + href);
        if (!isCta) return;
        const role = el.getAttribute('data-cta-role') || (el.className || '').toString().replace(/\s+/g, '.').slice(0, 80) || el.tagName.toLowerCase();
        try {
          sessionStorage.setItem('mr:lastCta', JSON.stringify({
            text: text,
            href: href,
            role: role,
            page: pagePath,
            at: Date.now()
          }));
        } catch (err) {}
        trackConversionEvent('cta_click', { text: text, href: href, role: role, placement: ctaPlacement(el) });
      }, { capture: true });
    })();

    /* ---------- Decision strip — REMOVED 2026-05-27
       The "Schnell erkennen, ob der Stil passt." / "Fuer X..." / "Der naechste
       Schritt bleibt klein." block has been retired on request — the page
       compositions (hero → topic chapters → portfolio → contact) carry the
       qualification work on their own. pageIntent() is still used by exit-CTA
       and the conversion-event tracker, so the function stays in place.
       --------------------------------------------------------------------- */

    /* ---------- Exit CTA for non-form pages -------------------------------
       Journal/About/Portfolio pages often educate or build trust but do not
       carry the inline inquiry form. Give them a compact, page-specific exit
       step before the footer. Legal pages stay untouched.
       --------------------------------------------------------------------- */
    (function () {
      if (hasInlineInquiry || document.querySelector('.mr-exit-cta')) return;
      if (/datenschutz|impressum/.test(pagePath)) return;
      const footer = document.querySelector('.mr-footer, footer');
      if (!footer) return;
      const intent = pageIntent();
      const section = document.createElement('section');
      section.className = 'mr-exit-cta';
      section.setAttribute('data-header-theme', 'light');
      section.setAttribute('aria-label', 'Naechster Schritt');
      section.innerHTML =
        '<div class="mr-exit-cta__inner">' +
          '<p class="mr-exit-cta__eyebrow">' + intent.label + '</p>' +
          '<h2>' + intent.title + '</h2>' +
          '<p>' + intent.lead + '</p>' +
          '<div class="mr-exit-cta__actions">' +
            '<a class="mr-exit-cta__primary" data-cta-role="exit-cta-primary" href="/contact.html#anfrage">Projekt anfragen</a>' +
            '<a class="mr-exit-cta__secondary" data-cta-role="exit-cta-secondary" href="/portfolio.html">Arbeiten ansehen</a>' +
          '</div>' +
        '</div>';
      footer.insertAdjacentElement('beforebegin', section);
    })();

    /* ---------- Theme switch ---------------------------------------------
       Probe the element that is currently sitting directly under the header.
       This is bullet-proof: regardless of section height, the bar adopts
       the theme of whatever data-theme section is at the top of the viewport.
       (IntersectionObserver with band + ratio drifts on tall/short sections.)
       --------------------------------------------------------------------- */
    (function () {
      let last = null;
      let raf = 0;
      const themeColorMeta = document.querySelector('meta[name="theme-color"]');

      function probe() {
        raf = 0;
        // Use the actual on-screen bottom of the header, not offsetHeight.
        // (header is position:fixed with top:18, so offsetHeight alone misses the offset.)
        const rect = bar.getBoundingClientRect();
        const baseY = Math.ceil(rect.bottom) + 4;
        const cx = Math.round(window.innerWidth / 2);
        // Probe several (x, y) combinations. The y-cascade matters: pages where
        // <main> has top padding will resolve to a bare <main> at baseY, so we
        // step further down until we hit a themed section.
        const ys = [baseY, baseY + 40, baseY + 80, baseY + 140, baseY + 220];
        const xs = [cx, cx - 120, cx + 120, 40, window.innerWidth - 40];
        let theme = null;
        outer: for (let j = 0; j < ys.length; j++) {
          for (let i = 0; i < xs.length; i++) {
            const el = document.elementFromPoint(xs[i], ys[j]);
            if (!el) continue;
            // Skip anything that lives inside the topbar itself
            if (bar.contains(el)) continue;
            // Accept both data-theme (used on index.html) and data-header-theme
            // (used on every other page). Whichever ancestor we hit first wins.
            const sec = el.closest('[data-theme],[data-header-theme]');
            if (sec) {
              const t = sec.dataset.theme || sec.dataset.headerTheme;
              if (t) { theme = t; break outer; }
            }
          }
        }
        if (!theme || theme === last) return;
        last = theme;
        bar.classList.toggle('theme-light', theme === 'light');
        // Adressleisten-Tint (mobil) folgt der sichtbaren Sektion
        if (themeColorMeta) themeColorMeta.setAttribute('content', theme === 'light' ? '#f3f5ef' : '#020306');
      }
      function schedule() {
        if (raf) return;
        raf = requestAnimationFrame(probe);
      }

      // Initial pass after layout settles
      requestAnimationFrame(probe);
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule);
      // Re-probe after images/fonts load (header height can change)
      window.addEventListener('load', function () { last = null; schedule(); });
    })();

    /* ---------- Active state — auto-detected from location.pathname ----- */
    (function () {
      const mobileMenu = document.getElementById('mobile-menu');
      const path = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

      // Explicit pathname → nav key map
      const map = {
        'index.html':                                   'home',
        '':                                             'home',
        'portfolio.html':                               'portfolio',
        'ueber-mich.html':                              'ueber-mich',
        'blog.html':                                    'blog',
        'leistungen.html':                              'leistungen',
        'contact.html':                                 'kontakt',
        'automobil-fotografie-duesseldorf.html':        'fotografie:automobil',
        'sportwagen-fotografie-duesseldorf.html':       'fotografie:sportwagen',
        'oldtimer-fotografie-duesseldorf.html':         'fotografie:oldtimer',
        'motorrad-fotografie-duesseldorf.html':         'fotografie:motorrad',
        'portraitfotografie-duesseldorf.html':          'fotografie:portrait',
        'landschaftsfotografie-duesseldorf.html':       'fotografie:landschaft'
      };
      let current = map[path] || '';
      if (!current) {
        if (/^(automobil-fotografie|automotive-fotografie|autofotografie|fahrzeugfotografie|autohaus-fotografie|autoverkauf-fotos)-/.test(path)) current = 'fotografie:automobil';
        else if (/^(sportwagen-fotografie|sportwagen-shooting|sportwagen-fotoshooting|performance-car-fotografie|exotic-car-fotografie|supersportwagen-fotografie)-/.test(path)) current = 'fotografie:sportwagen';
        else if (/^(oldtimer-fotografie|classic-car-fotografie|oldtimer-shooting|youngtimer-fotografie|sammlerfahrzeug-fotografie|oldtimer-verkaufsfotos)-/.test(path)) current = 'fotografie:oldtimer';
        else if (/^(motorrad-fotografie|motorrad-shooting|bike-fotografie|custom-bike-fotografie|motorrad-verkaufsfotos|biker-portrait)-/.test(path)) current = 'fotografie:motorrad';
        else if (/^(portraitfotografie|business-portrait|headshot-fotograf|personal-branding-fotografie|unternehmensportrait|pressefoto)-/.test(path)) current = 'fotografie:portrait';
        else if (/^(landschaftsfotografie|landschaftsbilder-kaufen|fine-art-prints-landschaft|wandbilder-landschaftsfotografie|naturfotografie-prints)-/.test(path)) current = 'fotografie:landschaft';
        else if (/^fotografie-(duesseldorf|nrw|deutschland)\.html$/.test(path)) current = 'fotografie:overview';
      }
      if (!current) return;

      const isPhoto = current.indexOf('fotografie:') === 0;
      const sub = isPhoto ? current.split(':')[1] : null;

      function applyActive(scope) {
        if (!scope) return;
        if (isPhoto) {
          const group = scope.querySelector('[data-nav="fotografie"]');
          if (group) group.classList.add('is-active');
          const subs = scope.querySelectorAll('.topbar__submenu a, .mobile-menu__group a');
          const parentBySub = {
            overview: 'fotografie-duesseldorf.html',
            automobil: 'automobil-fotografie-duesseldorf.html',
            sportwagen: 'sportwagen-fotografie-duesseldorf.html',
            oldtimer: 'oldtimer-fotografie-duesseldorf.html',
            motorrad: 'motorrad-fotografie-duesseldorf.html',
            portrait: 'portraitfotografie-duesseldorf.html',
            landschaft: 'landschaftsfotografie-duesseldorf.html'
          };
          subs.forEach(function (a) {
            const href = (a.getAttribute('href') || '').toLowerCase();
            if (href === path || (sub && href === parentBySub[sub])) a.classList.add('is-active');
          });
        } else {
          const direct = scope.querySelector('[data-nav="' + current + '"]');
          if (direct) direct.classList.add('is-active');
        }
      }
      applyActive(bar);
      applyActive(mobileMenu);
    })();

    /* ---------- Dropdown (hover desktop; click only for <button> toggles) ----------
       If the toggle is an <a>, clicks navigate to the overview page — the dropdown
       opens on hover via CSS, no JS click handler is added. Touch users get the
       full list via the mobile menu overlay. */
    const groups = bar.querySelectorAll('.topbar__group');
    groups.forEach(function (group) {
      const toggle = group.querySelector('.topbar__group-toggle');
      if (!toggle) return;
      group.addEventListener('pointerenter', function () { group.classList.remove('is-dismissed'); });
      group.addEventListener('focusout', function (e) {
        if (!group.contains(e.relatedTarget)) {
          group.classList.remove('is-open', 'is-dismissed');
        }
      });
      // Direct keyboard access also works when Safari skips links in Tab order.
      group.addEventListener('keydown', function (e) {
        const links = Array.from(group.querySelectorAll('.topbar__submenu a'));
        if (!links.length) return;
        const index = links.indexOf(document.activeElement);
        if (e.key === 'Escape') {
          e.preventDefault();
          group.classList.remove('is-open');
          group.classList.add('is-dismissed');
          toggle.focus({ preventScroll: true });
        }
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          group.classList.remove('is-dismissed');
          group.classList.add('is-open');
          const next = e.key === 'ArrowDown'
            ? (index + 1) % links.length
            : (index <= 0 ? links.length - 1 : index - 1);
          links[next].focus();
        }
      });
      if (toggle.tagName === 'A') return;
      toggle.addEventListener('click', function (e) {
        e.preventDefault();
        const willOpen = !group.classList.contains('is-open');
        groups.forEach(function (g) { g.classList.remove('is-open'); });
        group.classList.toggle('is-open', willOpen);
        toggle.setAttribute('aria-expanded', String(willOpen));
      });
    });
    document.addEventListener('click', function (e) {
      if (!bar.contains(e.target)) {
        groups.forEach(function (g) {
          g.classList.remove('is-open');
          const t = g.querySelector('.topbar__group-toggle');
          if (t) t.setAttribute('aria-expanded', 'false');
        });
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        groups.forEach(function (g) { g.classList.remove('is-open'); });
        closeMobile();
      }
    });

    /* ---------- Mobile overlay (with focus trap + focus return) ---------- */
    const menuBtn = bar.querySelector('.topbar__menu');
    const overlay = document.getElementById('mobile-menu');
    let lastFocusBeforeMenu = null;
    function hydrateMobileMenu() {
      if (!overlay || overlay.dataset.hydrated === '1') return;
      const inner = overlay.querySelector('.mobile-menu__inner');
      const desktopNav = bar.querySelector('.topbar__nav');
      if (!inner || !desktopNav) return;
      if (!inner.querySelector('.mobile-menu__nav')) {
        const nav = document.createElement('nav');
        nav.className = 'mobile-menu__nav';
        nav.setAttribute('aria-label', 'Hauptnavigation mobil');
        Array.prototype.forEach.call(desktopNav.children, function (child) {
          if (child.tagName === 'A') {
            nav.appendChild(child.cloneNode(true));
          } else if (child.classList.contains('topbar__group')) {
            const group = document.createElement('div');
            group.className = 'mobile-menu__group';
            const toggle = child.querySelector('.topbar__group-toggle');
            if (toggle) {
              const label = toggle.cloneNode(true);
              label.className = 'mobile-menu__label' + (toggle.classList.contains('is-active') ? ' is-active' : '');
              label.removeAttribute('aria-haspopup');
              group.appendChild(label);
            }
            child.querySelectorAll('.topbar__submenu a').forEach(function (subLink) {
              group.appendChild(subLink.cloneNode(true));
            });
            nav.appendChild(group);
          }
        });
        inner.appendChild(nav);
        const desktopCta = bar.querySelector('.topbar__cta');
        if (desktopCta) {
          const mobileCta = desktopCta.cloneNode(true);
          mobileCta.className = 'mobile-menu__cta';
          const mobileLabel = desktopCta.getAttribute('data-mobile-label');
          if (mobileLabel) mobileCta.textContent = mobileLabel;
          mobileCta.removeAttribute('data-mobile-label');
          inner.appendChild(mobileCta);
        }
      }
      overlay.dataset.hydrated = '1';
    }
    function focusablesIn(el) {
      return Array.prototype.slice
        .call(el.querySelectorAll('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])'))
        .filter(function (n) { return n.offsetParent !== null; });
    }
    function openMobile() {
      if (!overlay) return;
      hydrateMobileMenu();
      lastFocusBeforeMenu = document.activeElement;
      overlay.classList.add('is-open');
      overlay.setAttribute('aria-hidden', 'false');
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'true');
      document.body.classList.add('menu-open');
      const focusable = focusablesIn(overlay);
      if (focusable.length) requestAnimationFrame(function () { focusable[0].focus(); });
    }
    function closeMobile() {
      if (!overlay) return;
      const wasOpen = overlay.classList.contains('is-open');
      overlay.classList.remove('is-open');
      overlay.setAttribute('aria-hidden', 'true');
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('menu-open');
      if (wasOpen) {
        const target = lastFocusBeforeMenu || menuBtn;
        if (target && typeof target.focus === 'function') target.focus();
      }
    }
    if (menuBtn && overlay) {
      menuBtn.addEventListener('click', function () {
        if (overlay.classList.contains('is-open')) { closeMobile(); }
        else { openMobile(); }
      });
      overlay.addEventListener('click', function (e) {
        if (e.target.matches('a')) closeMobile();
      });
      overlay.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        const focusable = focusablesIn(overlay);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      });
    }

    /* ---------- Shared Contact Section ------------------------------------
       Any <section data-contact-section> on the page is filled with the
       canonical Anfrage form. Optional attributes:
         data-contact-subject  — mail subject (default: "Projekt-Anfrage")
         data-contact-headline — override headline ("Projekt <em>anfragen.</em>")
         data-contact-lead     — override lead paragraph
         data-contact-endpoint — optional POST URL (e.g. "/api/contact").
                                 When set, the form POSTs JSON and shows
                                 inline status. When absent, the form opens
                                 a prefilled mailto: link as fallback.
       --------------------------------------------------------------------- */
    (function () {
      const slots = document.querySelectorAll('section[data-contact-section]');
      if (!slots.length) return;

      function hydrateContactSlots() {
        let slotCounter = 0;

        slots.forEach(function (slot) {
        const subject = slot.getAttribute('data-contact-subject') || 'Projekt-Anfrage';
        const headline = slot.getAttribute('data-contact-headline') || 'Projekt <em>anfragen.</em>';
        const lead = slot.getAttribute('data-contact-lead') ||
          'Beschreibe kurz dein Projekt: worum es geht, wo es stattfindet, welche Wirkung die Bilder tragen sollen und in welchem Rahmen sie genutzt werden. Wir klären Location, Licht und Ablauf gemeinsam vor dem ersten Klick.';
        const endpoint = slot.getAttribute('data-contact-endpoint') || '/api/contact';
        const projectTypeDefault = slot.getAttribute('data-contact-project-type') || '';
        const submitLabel = slot.getAttribute('data-contact-button-label') || 'Projekt anfragen ->';
        const messagePlaceholder = slot.getAttribute('data-contact-message-placeholder') || 'Worum geht es? Ein paar Stichpunkte reichen - optional.';
        const uid = 'mrc-' + (slotCounter++);

        // The form is normally rendered on the server (ContactSlot.astro,
        // data-contact-ready). Only build it client-side for legacy markup that
        // still ships an empty slot; either way the behaviour below is bound.
        if (!slot.querySelector('form.mr-contact__form')) {
        if (!slot.id) slot.id = 'anfrage';
        slot.classList.add('mr-contact');
        slot.setAttribute('aria-label', 'Anfrage');

        slot.innerHTML =
          '<div class="mr-contact__inner">' +
            '<div class="mr-contact__head">' +
              '<h2>' + headline + '</h2>' +
              '<p class="mr-contact__lead">' + lead + '</p>' +
              '<div class="mr-contact__direct" aria-label="Direkter Kontakt">' +
                '<a class="mr-contact__direct-link" href="mailto:matthias.ramahi@gmail.com?subject=' + encodeURIComponent(subject) + '" data-cta-role="contact-direct-mail"><span>E-Mail</span><strong>matthias.ramahi@gmail.com</strong></a>' +
                '<a class="mr-contact__direct-link" href="tel:+4917642449858" data-cta-role="contact-direct-phone"><span>Telefon</span><strong>+49 176 42 44 98 58</strong></a>' +
                '<a class="mr-contact__direct-link" href="https://www.instagram.com/mathewspictures/" target="_blank" rel="noopener" data-cta-role="contact-direct-instagram"><span>Instagram</span><strong>@mathewspictures &#8599;</strong></a>' +
              '</div>' +
            '</div>' +
            '<form class="mr-contact__form" novalidate data-started-at="' + Date.now() + '">' +
              '<div class="mr-contact__trap" aria-hidden="true"><label for="' + uid + '-site">Website</label><input id="' + uid + '-site" name="website" tabindex="-1" autocomplete="off"></div>' +
              '<div class="mr-contact__row">' +
                '<div class="mr-contact__field"><label for="' + uid + '-name">Name <span>Pflicht</span></label><input id="' + uid + '-name" name="name" autocomplete="name" required></div>' +
                '<div class="mr-contact__field"><label for="' + uid + '-contact">E-Mail <span>Pflicht</span></label><input id="' + uid + '-contact" name="contact" type="email" autocomplete="email" inputmode="email" required></div>' +
              '</div>' +
              '<div class="mr-contact__field"><label for="' + uid + '-type">Leistung <span>Optional</span></label><select id="' + uid + '-type" name="projectType"><option value="">Noch offen</option><option>Automobil-Fotografie</option><option>Sportwagen-Fotografie</option><option>Oldtimer-Fotografie</option><option>Motorrad-Fotografie</option><option>Portrait-Fotografie</option><option>Landschaft / Fine Art Print</option><option>Videografie</option><option>Webdesign / SEO</option><option>Werbetechnik / Druck</option><option>Sonstiges</option></select></div>' +
              '<div class="mr-contact__field"><label for="' + uid + '-msg">Anfrage kurz beschreiben <span>Optional</span></label><textarea id="' + uid + '-msg" name="message" placeholder="' + messagePlaceholder + '"></textarea></div>' +
              '<details class="mr-contact__details">' +
                '<summary>Projektangaben ergänzen <span>Optional</span></summary>' +
                '<div class="mr-contact__row">' +
                  '<div class="mr-contact__field"><label for="' + uid + '-project">Projekt / Motiv <span>Optional</span></label><input id="' + uid + '-project" name="project" autocomplete="off"></div>' +
                  '<div class="mr-contact__field"><label for="' + uid + '-date">Zeitraum <span>Optional</span></label><input id="' + uid + '-date" name="date" autocomplete="off" placeholder="z. B. KW 24, Juni, offen"></div>' +
                '</div>' +
                '<div class="mr-contact__row">' +
                  '<div class="mr-contact__field"><label for="' + uid + '-use">Nutzung <span>Optional</span></label><select id="' + uid + '-use" name="use"><option value="">Noch offen</option><option>Privat</option><option>Kommerziell</option><option>Kampagne</option><option>Editorial</option><option>Sonstiges</option></select></div>' +
                  '<div class="mr-contact__field"><label for="' + uid + '-phone">Telefon fuer Rueckfragen <span>Optional</span></label><input id="' + uid + '-phone" name="phone" autocomplete="tel"></div>' +
                '</div>' +
              '</details>' +
              '<label class="mr-contact__consent">' +
                '<input type="checkbox" name="consent" value="1" required>' +
                '<span>Ich willige ein, dass meine angegebenen Daten zur Bearbeitung der Anfrage verarbeitet werden. Hinweise dazu in der <a href="/datenschutz.html" target="_blank" rel="noopener noreferrer">Datenschutzerklärung</a>. <em>Pflicht</em></span>' +
              '</label>' +
              '<div class="mr-contact__actions">' +
                '<button class="mr-contact__submit" type="submit">' + submitLabel + '</button>' +
                '<p class="mr-contact__status" role="status" aria-live="polite"></p>' +
              '</div>' +
            '</form>' +
          '</div>';
        }

        const form = slot.querySelector('form.mr-contact__form');
        const submit = slot.querySelector('.mr-contact__submit');
        const status = slot.querySelector('.mr-contact__status');
        const projectTypeSelect = form && form.elements['projectType'];
        if (projectTypeDefault && projectTypeSelect) projectTypeSelect.value = projectTypeDefault;
        let formStarted = false;

        function setStatus(text, mode) {
          if (!status) return;
          status.textContent = text;
          status.classList.remove('is-ok', 'is-error', 'is-busy');
          if (mode) status.classList.add('is-' + mode);
        }

        form.addEventListener('focusin', function () {
          if (formStarted) return;
          formStarted = true;
          form.dataset.focusAt = String(Date.now());
          trackConversionEvent('form_start', { form: 'mr-contact', subject: subject });
        });

        form.addEventListener('submit', async function (e) {
          e.preventDefault();
          if (submit.disabled) return;
          // Das Formular ist auf Name, E-Mail und Nachricht reduziert; fehlende
          // Zusatzfelder (Leistung, Zeitraum, Nutzung, Telefon) liefern leer.
          const field = function (name) {
            const el = form.elements[name];
            return el && typeof el.value === 'string' ? el.value.trim() : '';
          };
          const data = {
            name: field('name'),
            contact: field('contact'),
            projectType: field('projectType'),
            message: field('message'),
            project: field('project'),
            date: field('date'),
            use: field('use'),
            phone: field('phone'),
            consent: !!(form.elements['consent'] && form.elements['consent'].checked)
          };
          const intent = pageIntent();
          let lastCta = '';
          let lastCtaRole = '';
          try {
            const stored = JSON.parse(sessionStorage.getItem('mr:lastCta') || '{}');
            lastCta = [stored.text, stored.role, stored.href].filter(Boolean).join(' / ');
            lastCtaRole = stored.role || '';
          } catch (err) {}
          const focusAt = Number(form.dataset.focusAt || 0);
          const durationSeconds = focusAt ? Math.max(0, Math.round((Date.now() - focusAt) / 1000)) : 0;
          trackConversionEvent('form_submit_attempt', {
            form: 'mr-contact',
            subject: subject,
            projectType: data.projectType || 'Noch offen',
            lastCta: lastCta,
            lastCtaRole: lastCtaRole,
            durationSeconds: durationSeconds
          });
          if (form.elements['website'] && form.elements['website'].value) {
            form.reset();
            setStatus('Danke — deine Anfrage ist vorgemerkt.', 'ok');
            trackConversionEvent('form_honeypot', { form: 'mr-contact' });
            return;
          }
          if (!data.name || !data.contact) {
            setStatus('Bitte Name und E-Mail-Adresse angeben.', 'error');
            trackConversionEvent('form_validation_error', { form: 'mr-contact' });
            form.reportValidity();
            return;
          }
          if (form.elements['contact'] && !form.elements['contact'].checkValidity()) {
            setStatus('Bitte eine gueltige E-Mail-Adresse angeben.', 'error');
            trackConversionEvent('form_validation_error', { form: 'mr-contact', reason: 'email' });
            form.reportValidity();
            return;
          }
          if (!data.consent) {
            setStatus('Bitte der Verarbeitung deiner Angaben zustimmen.', 'error');
            trackConversionEvent('form_validation_error', { form: 'mr-contact', reason: 'consent' });
            form.reportValidity();
            return;
          }
          if (endpoint) {
            try {
              if (!window.mrContactTurnstile) throw new Error('Sicherheitsprüfung wird geladen. Bitte kurz warten und erneut senden.');
              data['cf-turnstile-response'] = window.mrContactTurnstile.getToken(form);
            } catch (err) {
              setStatus(err.message, 'error');
              return;
            }
            try {
              submit.disabled = true;
              setStatus('Wird sicher uebertragen ...', 'busy');
              const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify(Object.assign({
                  subject: subject,
                  source: location.pathname,
                  pageTitle: document.title,
                  pageUrl: location.href,
                  intent: intent.key,
                  intentLabel: intent.label,
                  lastCta: lastCta
                }, data))
              });
              const result = await res.json().catch(function () { return {}; });
              if (!res.ok || !result.ok) throw Object.assign(new Error(result.error || ('HTTP ' + res.status)), {
                securityRejection: res.status < 500 || result.code === 'CONTACT_SECURITY_CHECK'
              });
              setStatus(result.queued ? 'Danke. Die Anfrage ist gesichert und wird automatisch zugestellt.' : 'Danke. Die Anfrage wurde versendet. Antwort meist innerhalb von 24 Stunden.', 'ok');
              trackConversionEvent('form_submit_success', {
                form: 'mr-contact',
                transport: result.queued ? 'resend-queue' : 'resend',
                requestId: result.id || '',
                lastCta: lastCta,
                lastCtaRole: lastCtaRole,
                durationSeconds: durationSeconds
              });
              form.reset();
            } catch (err) {
              if (err.securityRejection) {
                setStatus(err.message, 'error');
                return;
              }
              setStatus('Direktversand nicht moeglich. Mail-App wird als Fallback geoeffnet.', 'error');
              const body =
                'Seite: ' + document.title + '\n' +
                'URL: ' + location.href + '\n' +
                'Kontext: ' + intent.label + '\n' +
                'CTA: ' + (lastCta || 'Direkt / unbekannt') + '\n\n' +
                'Name: ' + data.name + '\n' +
                'E-Mail: ' + data.contact + '\n\n' +
                'Leistung: ' + (data.projectType || 'Noch offen') + '\n' +
                'Projekt / Motiv: ' + (data.project || 'Noch offen') + '\n' +
                'Zeitraum: ' + (data.date || 'Noch offen') + '\n' +
                'Nutzung: ' + (data.use || 'Noch offen') + '\n' +
                'Telefon: ' + (data.phone || 'Noch offen') + '\n\n' +
                'Nachricht:\n' + data.message;
              window.location.href = 'mailto:matthias.ramahi@gmail.com?subject=' +
                encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
              trackConversionEvent('form_submit_fallback', {
                form: 'mr-contact',
                transport: 'mailto',
                reason: (err && err.message) ? String(err.message).slice(0, 120) : 'delivery-failed',
                lastCta: lastCta,
                lastCtaRole: lastCtaRole
              });
            } finally {
              window.mrContactTurnstile.reset(form);
              submit.disabled = false;
            }
          } else {
            const body =
              'Seite: ' + document.title + '\n' +
              'URL: ' + location.href + '\n' +
              'Kontext: ' + intent.label + '\n' +
              'CTA: ' + (lastCta || 'Direkt / unbekannt') + '\n\n' +
              'Name: ' + data.name + '\n' +
              'E-Mail: ' + data.contact + '\n\n' +
              'Leistung: ' + (data.projectType || 'Noch offen') + '\n' +
              'Projekt / Motiv: ' + (data.project || 'Noch offen') + '\n' +
              'Zeitraum: ' + (data.date || 'Noch offen') + '\n' +
              'Nutzung: ' + (data.use || 'Noch offen') + '\n' +
              'Telefon: ' + (data.phone || 'Noch offen') + '\n\n' +
              'Nachricht:\n' + data.message;
            setStatus('Mail-App wird geöffnet …', 'ok');
            window.location.href = 'mailto:matthias.ramahi@gmail.com?subject=' +
              encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
            trackConversionEvent('form_submit_success', {
              form: 'mr-contact',
              transport: 'mailto',
              lastCta: lastCta,
              lastCtaRole: lastCtaRole,
              durationSeconds: durationSeconds
            });
          }
        });
      });
      }

      let hydratedContactSlots = false;

      function hydrateContactSlotsOnce() {
        if (hydratedContactSlots) return;
        hydratedContactSlots = true;
        hydrateContactSlots();
      }

      function scrollToRequestSlot() {
        const target = document.getElementById('anfrage') || slots[0];
        if (!target) return;
        let attempts = 0;
        function applyScroll() {
          const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY);
          window.scrollTo({ top: top, left: 0, behavior: 'auto' });
          attempts += 1;
          if (attempts < 3) window.setTimeout(applyScroll, attempts === 1 ? 90 : 240);
        }
        if ('requestAnimationFrame' in window) window.requestAnimationFrame(applyScroll);
        else applyScroll();
      }

      // Server-rendered slots already have their final height, so the browser's
      // own anchor jump is correct and no scroll correction is needed.
      const allSlotsPrerendered = Array.prototype.every.call(slots, function (slot) {
        return slot.hasAttribute('data-contact-ready');
      });

      function handleRequestHash() {
        if (location.hash !== '#anfrage') return;
        hydrateContactSlotsOnce();
        if (!allSlotsPrerendered) scrollToRequestSlot();
      }

      if (allSlotsPrerendered) {
        hydrateContactSlotsOnce();
      } else if (location.hash === '#anfrage') {
        handleRequestHash();
      } else if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(function (entries) {
          if (!entries.some(function (entry) { return entry.isIntersecting; })) return;
          observer.disconnect();
          hydrateContactSlotsOnce();
        }, { rootMargin: '35% 0px' });
        slots.forEach(function (slot) { observer.observe(slot); });
        if ('requestIdleCallback' in window) {
          window.requestIdleCallback(hydrateContactSlotsOnce, { timeout: 4200 });
        } else {
          window.setTimeout(hydrateContactSlotsOnce, 4200);
        }
      } else if ('requestIdleCallback' in window) {
        window.requestIdleCallback(hydrateContactSlotsOnce, { timeout: 1200 });
      } else {
        window.setTimeout(hydrateContactSlotsOnce, 1200);
      }

      window.addEventListener('hashchange', handleRequestHash);
    })();
  });
})();

/* ====== Hero-Gate: gemeinsame, sichere Entscheidung "animiert oder statisch" ======
   Genutzt von den animierten Heroes (native-home.js Shader, Automobil, Portrait,
   Landschaft). Früher erzeugte jede Seite beim Laden synchron einen WebGL-Test-
   kontext – genau in der LCP-Phase – und prüfte bei jedem Seitenaufruf neu.
   Jetzt: WebGL-Probe nur nach dem Laden im Leerlauf, Ergebnis wird gemerkt, und
   ein Gerät, das einmal zu langsam war, startet danach sofort statisch.
   Debug: ?hero=shader erzwingt Animation, ?hero=static erzwingt Standbild,
   ?hero=reset löscht die gemerkte Entscheidung. */
(function(){
  if (window.mrHeroGate) return;
  var KEY = 'mrHeroGate:v1';
  var TTL = 14 * 24 * 60 * 60 * 1000;
  var memo = null;
  try { if (/^reset$/i.test(new URLSearchParams(location.search).get('hero') || '')) localStorage.removeItem(KEY); } catch (_) {}

  function read(){
    if (memo) return memo;
    try {
      var value = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (value && typeof value.ok === 'boolean' && Date.now() - (value.t || 0) < TTL) return (memo = value);
    } catch (_) {}
    return null;
  }
  function write(value){
    value.t = Date.now();
    memo = value;
    try { localStorage.setItem(KEY, JSON.stringify(value)); } catch (_) {}
    return value;
  }
  function softwareRenderer(renderer){
    return /swiftshader|software rasterizer|llvmpipe|basic render driver/i.test(renderer || '');
  }

  window.mrHeroGate = {
    /* Günstige Checks ohne WebGL – dürfen sofort beim Seitenstart laufen. */
    staticReason: function(){
      /* Seit 2026-11 Standard: die schweren Effekte (WebGL-Shader, Clip-Path-
         Reveals, Linse) bleiben aus. Stattdessen laeuft die leichte Cine-Ebene
         (siehe "Cine-Hero" unten). ?hero=shader bzw. localStorage
         mrHeroMode=shader schaltet die alten Effekte zum Testen wieder ein. */
      var override = '';
      try { override = new URLSearchParams(location.search).get('hero') || localStorage.getItem('mrHeroMode') || ''; } catch (_) {}
      if (!/^(shader|webgl|animated)$/i.test(override)) return 'lite';
      var mm = function(q){ return !!(window.matchMedia && window.matchMedia(q).matches); };
      var connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      if (mm('(prefers-reduced-motion: reduce)')) return 'reduced-motion';
      if (mm('(hover: none), (pointer: coarse), (max-width: 900px)')) return 'touch-or-small';
      if (connection && connection.saveData) return 'save-data';
      if (/^(slow-)?2g$/i.test((connection && connection.effectiveType) || '')) return 'slow-network';
      var memory = Number(navigator.deviceMemory || 0);
      var cores = Number(navigator.hardwareConcurrency || 0);
      if (memory && memory <= 4) return 'low-memory';
      if (cores && cores <= 4) return 'low-core-count';
      var known = read();
      if (known && !known.ok) return known.reason || 'remembered-static';
      return '';
    },
    /* Einmalige WebGL-Probe (Ergebnis gemerkt). Software-Rendering wird über
       failIfMajorPerformanceCaveat direkt vom Browser abgelehnt. */
    probe: function(){
      var known = read();
      if (known) return known;
      var result = { ok: false, renderer: '', reason: '' };
      var gl = null;
      try {
        var canvas = document.createElement('canvas');
        gl = canvas.getContext('webgl', { failIfMajorPerformanceCaveat: true, powerPreference: 'default', antialias: false, depth: false, stencil: false });
        if (!gl) {
          result.reason = 'webgl-unavailable';
        } else {
          var info = gl.getExtension('WEBGL_debug_renderer_info');
          result.renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL) || '').slice(0, 96) : '';
          if (softwareRenderer(result.renderer)) result.reason = 'software-renderer';
          else result.ok = true;
        }
      } catch (_) {
        result.reason = 'webgl-error';
      } finally {
        try { var lose = gl && gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext(); } catch (_) {}
      }
      return write(result);
    },
    /* Laufzeit-Wächter hat ruckelnde Frames gemessen: für dieses Gerät merken. */
    demote: function(reason){
      var known = read() || {};
      write({ ok: false, renderer: known.renderer || '', reason: reason || 'runtime-frame-budget' });
    },
    isSoftwareRenderer: softwareRenderer,
    /* Erst nach dem load-Event und im Leerlauf – nie in der LCP-Phase. */
    afterLoad: function(fn, delay){
      var run = function(){
        if ('requestIdleCallback' in window) window.requestIdleCallback(fn, { timeout: 2000 });
        else setTimeout(fn, 200);
      };
      var wait = typeof delay === 'number' ? delay : 600;
      if (document.readyState === 'complete') setTimeout(run, wait);
      else window.addEventListener('load', function(){ setTimeout(run, wait); }, { once: true });
    }
  };
})();

/* (Cine-Hero-Overlay entfernt 2026-11: alle Heroes nutzen HeroMotion.astro) */
/* ====== Hero-Linse: Licht-Ebene über den eigenen Heroes der Leistungsseiten ======
   Bildet die Linse des Startseiten-Shaders nach (Lichtkegel am Cursor, warmer Kern,
   Abdunklung nach außen, ruhige Drift ohne Maus) – ohne zweiten WebGL-Shader: zwei
   vorgerenderte Verlaufs-Ebenen werden nur per transform verschoben (Compositor,
   kein Neuzeichnen). Sitzt in der Bild-Bühne, also über den Fotos, unter den Texten.
   Läuft nur, wenn mrHeroGate animierte Heroes erlaubt und die Seite selbst nicht
   auf statisch geschaltet hat. */
(function(){
  var STAGES = [
    ['.hero-pd', '.pd-stage'],
    ['.hero-tri', '.tri-stage'],
    ['.hero-mr', '.hero-mr__stage'],
    ['.hero-pt', '.hero-pt__stage'],
    ['.hero-ls', '.hero-ls__stage']
  ];
  var hero = null, stage = null;
  for (var i = 0; i < STAGES.length && !hero; i++) {
    var h = document.querySelector(STAGES[i][0]);
    var s = h && h.querySelector(STAGES[i][1]);
    if (h && s) { hero = h; stage = s; }
  }
  if (!hero || !window.mrHeroGate) return;
  if (window.mrHeroGate.staticReason()) return;

  window.mrHeroGate.afterLoad(function(){
    if (hero.classList.contains('is-static-hero')) return;
    if (!window.mrHeroGate.probe().ok) return;
    start();
  }, 900);

  function start(){
    var css = document.createElement('style');
    css.textContent =
      '.mr-lens{position:absolute;inset:0;z-index:40;overflow:hidden;pointer-events:none;opacity:0;transition:opacity 1.6s ease;contain:strict}' +
      '.mr-lens.is-on{opacity:1}' +
      '.mr-lens i{position:absolute;left:0;top:0;width:200%;height:200%;will-change:transform}' +
      '.mr-lens__shade{background:radial-gradient(circle calc(var(--r)*2) at 50% 50%,rgba(2,3,6,0) 0,rgba(2,3,6,0) calc(var(--r)*.22),rgba(2,3,6,.2) var(--r),rgba(2,3,6,.26) calc(var(--r)*2))}' +
      '.mr-lens__light{mix-blend-mode:soft-light;background:radial-gradient(circle var(--r) at 50% 50%,rgba(255,226,192,.95) 0,rgba(255,226,192,.4) calc(var(--r)*.32),rgba(255,226,192,0) var(--r))}';
    document.head.appendChild(css);

    var lens = document.createElement('div');
    lens.className = 'mr-lens';
    lens.setAttribute('aria-hidden', 'true');
    var shade = document.createElement('i'); shade.className = 'mr-lens__shade';
    var light = document.createElement('i'); light.className = 'mr-lens__light';
    lens.appendChild(shade); lens.appendChild(light);
    stage.appendChild(lens);

    var w = 1, hgt = 1;
    function measure(){
      var r = hero.getBoundingClientRect();
      w = Math.max(1, r.width); hgt = Math.max(1, r.height);
      lens.style.setProperty('--r', Math.round(hgt * 0.5) + 'px');
    }
    measure();
    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(hero);

    var mx = 0.62, my = 0.45, tx = mx, ty = my, act = 0, lastMove = 0;
    hero.addEventListener('pointermove', function(e){
      if (e.pointerType && e.pointerType !== 'mouse') return;
      var r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / Math.max(1, r.width);
      ty = (e.clientY - r.top) / Math.max(1, r.height);
      lastMove = performance.now();
    }, { passive: true });

    var inView = true, visible = !document.hidden, raf = 0, t0 = performance.now();
    var frames = 0, slow = 0, last = 0, stopped = false;
    function stop(){
      stopped = true;
      if (raf) cancelAnimationFrame(raf);
      lens.classList.remove('is-on');
      setTimeout(function(){ if (lens.parentNode) lens.parentNode.removeChild(lens); }, 1700);
    }
    function frame(now){
      raf = 0;
      if (stopped || !inView || !visible) return;
      if (hero.classList.contains('is-static-hero')) { stop(); return; }
      /* Wächter: die Ebene selbst darf nie ruckeln – sonst still entfernen */
      if (last) {
        var d = now - last;
        frames += 1;
        if (d > 34) slow += 1;
        if (frames > 90 && slow / frames > 0.3) { stop(); return; }
      }
      last = now;
      var t = (now - t0) / 1000;
      var aspect = w / hgt;
      var dx = 0.5 + Math.sin(t * 0.13) * 0.28 / (2 * aspect);
      var dy = 0.5 + Math.cos(t * 0.10) * 0.16 / 2;
      var idle = Math.min(1, (now - lastMove) / 1500);
      act += ((1 - idle) - act) * 0.07;
      mx += (tx - mx) * 0.12; my += (ty - my) * 0.12;
      var lx = (dx + (mx - dx) * act) * w, ly = (dy + (my - dy) * act) * hgt;
      var tf = 'translate3d(' + (lx - w).toFixed(1) + 'px,' + (ly - hgt).toFixed(1) + 'px,0)';
      shade.style.transform = tf;
      light.style.transform = tf;
      light.style.opacity = (0.35 + 0.5 * act).toFixed(3);
      raf = requestAnimationFrame(frame);
    }
    function kick(){ if (!raf && !stopped && inView && visible) { last = 0; raf = requestAnimationFrame(frame); } }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function(entries){ inView = entries[0].isIntersecting; kick(); }).observe(hero);
    }
    document.addEventListener('visibilitychange', function(){ visible = !document.hidden; kick(); });
    requestAnimationFrame(function(){ lens.classList.add('is-on'); kick(); });
  }

})();

  /* =====================================================================
     Mobile UX (2026-11): Sticky CTA bar + Statement Read-More collapse
     ===================================================================== */
(function initMobileConversionControls() {
    var copyBlocks = document.querySelectorAll('.st-pull-copy, .st-body, .st-pt__body, .st-ls__body');
    Array.prototype.forEach.call(copyBlocks, function (block) {
      var paragraphs = Array.prototype.filter.call(block.children, function (el) {
        return el.tagName === 'P';
      });
      if (paragraphs.length < 2 || block.querySelector('.mr-readmore-toggle')) return;
      block.classList.add('mr-collapsible-copy');
      var toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'mr-readmore-toggle';
      toggle.setAttribute('aria-expanded', 'false');
      toggle.textContent = 'Mehr lesen \u2193';
      toggle.addEventListener('click', function () {
        var expanded = block.classList.toggle('is-expanded');
        toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        toggle.textContent = expanded ? 'Weniger anzeigen \u2191' : 'Mehr lesen \u2193';
      });
      var anchorChild = Array.prototype.find.call(block.children, function (el) {
        return el.tagName === 'A';
      });
      if (anchorChild) block.insertBefore(toggle, anchorChild);
      else block.appendChild(toggle);
    });

    var bar = document.querySelector('[data-mobile-cta]');
    if (!bar) return;
    var stopNodes = Array.prototype.slice.call(document.querySelectorAll('#anfrage, footer.mr-footer'));
    var visibleStops = new Set();

    function isStopVisibleByRect() {
      var vh = window.innerHeight || document.documentElement.clientHeight || 0;
      for (var i = 0; i < stopNodes.length; i += 1) {
        var rect = stopNodes[i].getBoundingClientRect();
        if (rect.top < vh - 48 && rect.bottom > 0) return true;
      }
      return false;
    }

    function syncBar() {
      var narrow = window.innerWidth <= 900;
      var scrolled = (window.scrollY || window.pageYOffset || 0) > 340;
      var blocked = visibleStops.size > 0 || isStopVisibleByRect();
      var show = narrow && scrolled && !blocked;
      bar.classList.toggle('is-visible', show);
      bar.setAttribute('aria-hidden', show ? 'false' : 'true');
    }

    if ('IntersectionObserver' in window && stopNodes.length) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) visibleStops.add(entry.target);
          else visibleStops.delete(entry.target);
        });
        syncBar();
      }, { threshold: 0.02 });
      stopNodes.forEach(function (node) { observer.observe(node); });
    }

    window.addEventListener('scroll', syncBar, { passive: true });
    window.addEventListener('resize', syncBar, { passive: true });
    syncBar();
  })();
