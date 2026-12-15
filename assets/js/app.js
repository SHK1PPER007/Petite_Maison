/**
 * Petite Maison (Брест) — Production Static Script
 * Centralized links/contacts (YCLIENTS, Instagram, Phone, Email),
 * sticky header & mobile drawer, lazy video fallback, and Lightbox <dialog>.
 */

'use strict';

/* Обновите реальные контакты и ссылки студии здесь — они применятся по всему сайту */
const SITE_LINKS = {
  yclients: 'https://w2938950.yclients.ru/',
  instagram: 'https://www.instagram.com/petitemaison_studio?cnvx=bHRkNDQwYjE0aGQ2',
  phoneHref: 'tel:+375292099922',
  phoneText: '+375 (29) 209-99-22',
  emailHref: 'mailto:Petite.maison.fs@gmail.com',
  emailText: 'Petite.maison.fs@gmail.com'
};

document.addEventListener('DOMContentLoaded', () => {
  applySiteLinks();
  initHeader();
  initVideoPlayer();
  initLightbox();
  initOfferNotice();
});

function applySiteLinks() {
  document.querySelectorAll('[data-link]').forEach((el) => {
    const key = el.dataset.link;
    if (key === 'phone') {
      el.href = SITE_LINKS.phoneHref;
      if (el.textContent.trim().startsWith('+')) {
        el.textContent = SITE_LINKS.phoneText;
      }
    } else if (key === 'email') {
      el.href = SITE_LINKS.emailHref;
      if (el.textContent.includes('@')) {
        el.textContent = SITE_LINKS.emailText;
      }
    } else if (SITE_LINKS[key]) {
      el.href = SITE_LINKS[key];
    }
  });
}

function initHeader() {
  const header = document.getElementById('siteHeader');
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('primaryNav');

  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  if (toggle && nav) {
    const closeNav = () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    };

    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeNav));

    document.addEventListener('click', (e) => {
      if (nav.classList.contains('open') && !nav.contains(e.target) && !toggle.contains(e.target)) {
        closeNav();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) closeNav();
    });
  }
}

function initVideoPlayer() {
  const video = document.getElementById('studioVideo');
  const overlay = document.getElementById('videoOverlay');
  if (!video) return;

  // Fallback for browsers without native HTMLMediaElement loading="lazy"
  if (!Object.hasOwn(HTMLMediaElement.prototype, 'loading') && video.getAttribute('loading') === 'lazy') {
    if (video.hasAttribute('poster')) {
      video.dataset.poster = video.getAttribute('poster');
      video.removeAttribute('poster');
    }
    video.querySelectorAll('source').forEach((srcEl) => {
      if (srcEl.hasAttribute('src')) {
        srcEl.dataset.src = srcEl.getAttribute('src');
        srcEl.removeAttribute('src');
      }
    });

    const observer = new IntersectionObserver((entries, obs) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (video.dataset.poster) {
          video.poster = video.dataset.poster;
          delete video.dataset.poster;
        }
        video.querySelectorAll('source[data-src]').forEach((srcEl) => {
          srcEl.src = srcEl.dataset.src;
          delete srcEl.dataset.src;
        });
        video.load();
        obs.unobserve(video);
      }
    }, { rootMargin: '200px 0px' });

    observer.observe(video);
  }

  if (overlay) {
    overlay.addEventListener('click', () => {
      if (video.paused) {
        video.play().then(() => overlay.classList.add('hidden')).catch(() => {});
      } else {
        video.pause();
        overlay.classList.remove('hidden');
      }
    });
    video.addEventListener('play', () => overlay.classList.add('hidden'));
    video.addEventListener('pause', () => overlay.classList.remove('hidden'));
    video.addEventListener('ended', () => overlay.classList.remove('hidden'));
  }
}

function initLightbox() {
  const modal = document.getElementById('lightboxModal');
  const imgEl = document.getElementById('lightboxImg');
  const captionEl = document.getElementById('lightboxCaption');
  if (!modal || !imgEl) return;

  document.querySelectorAll('[data-lightbox-src]').forEach((card) => {
    card.addEventListener('click', () => {
      const src = card.dataset.lightboxSrc;
      const alt = card.dataset.lightboxAlt || '';
      if (!src) return;
      imgEl.src = src;
      imgEl.alt = alt;
      if (captionEl) captionEl.textContent = alt;
      modal.showModal();
    });
  });

  modal.querySelectorAll('[data-dialog-close]').forEach((btn) => {
    btn.addEventListener('click', () => modal.close());
  });

  // Fallback for browsers without closedby="any" (e.g. Safari)
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    modal.addEventListener('click', (event) => {
      if (event.target !== modal) return;
      const rect = modal.getBoundingClientRect();
      const inside = (
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width
      );
      if (!inside) modal.close();
    });
  }

  modal.addEventListener('close', () => {
    imgEl.src = '';
    imgEl.alt = '';
    if (captionEl) captionEl.textContent = '';
  });
}

function initOfferNotice() {
  const notice = document.getElementById('offerNotice');
  if (!notice) return;

  const storageKey = 'pm_offer_notice_ack';
  try {
    if (localStorage.getItem(storageKey) === '1') {
      notice.hidden = true;
      return;
    }
  } catch (_) {}

  const dismiss = () => {
    notice.hidden = true;
    try {
      localStorage.setItem(storageKey, '1');
    } catch (_) {}
  };

  const acceptBtn = document.getElementById('offerNoticeAccept');
  const closeBtn = document.getElementById('offerNoticeClose');
  if (acceptBtn) acceptBtn.addEventListener('click', dismiss);
  if (closeBtn) closeBtn.addEventListener('click', dismiss);
}
