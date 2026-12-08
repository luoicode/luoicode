document.documentElement.classList.add('js');

const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
function closeMenu() {
  menu?.setAttribute('aria-expanded', 'false');
  if (menu) menu.setAttribute('aria-label', menu.dataset.open || 'Menu');
  nav?.classList.remove('is-open');
}
menu?.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? menu.dataset.close : menu.dataset.open);
  nav?.classList.toggle('is-open', open);
});
nav?.addEventListener('click', event => {
  if (event.target.closest('a')) closeMenu();
});
document.addEventListener('click', event => {
  if (!event.target.closest('.header')) closeMenu();
});
matchMedia('(min-width: 1025px)').addEventListener('change', event => {
  if (event.matches) closeMenu();
});

// True viewport-deferred lazy-loading via IntersectionObserver (data-src -> src)
const lazyImages = [...document.querySelectorAll('img.lazy-img[data-src]')];
function loadLazyImage(img) {
  const realSrc = img.dataset.src;
  if (!realSrc || img.dataset.loading) return;
  img.dataset.loading = '1';
  const done = () => {
    img.classList.add('is-loaded');
    img.closest('.media-frame')?.classList.add('is-loaded');
  };
  img.addEventListener('load', done, { once: true });
  img.addEventListener('error', done, { once: true });
  img.src = realSrc;
  img.removeAttribute('data-src');
  if (img.complete && img.naturalWidth > 0) done();
}
if ('IntersectionObserver' in window) {
  const imgObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        loadLazyImage(entry.target);
        imgObserver.unobserve(entry.target);
      }
    }
  }, { rootMargin: '120px 0px', threshold: 0.01 });
  lazyImages.forEach(img => imgObserver.observe(img));
} else {
  lazyImages.forEach(loadLazyImage);
}

// Multi-category project filtering
document.querySelectorAll('[data-filter]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-filter]').forEach(item => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    const wanted = button.dataset.filter;
    let count = 0;
    document.querySelectorAll('.project[data-filters]').forEach(project => {
      const cats = (project.dataset.filters || '').split(',');
      const show = wanted === 'all' || cats.includes(wanted);
      project.hidden = !show;
      if (show) count++;
    });
    const status = document.querySelector('.work-count');
    if (status) status.textContent = String(count).padStart(2, '0') + ' ' + status.dataset.suffix;
  });
});

// Subtle scroll reveal
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    }
  }, { rootMargin: '0px 0px -60px 0px', threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
} else {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('is-visible'));
}

// Active navigation highlight on scroll
const sections = [...document.querySelectorAll('main section[id]')];
const navLinks = [...document.querySelectorAll('.navigation a[href*="#"]')];
if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
  const navObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href')?.endsWith('#' + id)));
      }
    }
  }, { rootMargin: '-35% 0px -55% 0px' });
  sections.forEach(sec => navObserver.observe(sec));
}

// Native <dialog> lightbox with scroll lock and modifier-click support
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
const lightboxClose = document.querySelector('.lightbox-close');
let lastTrigger = null;

function closeLightbox() {
  if (!lightbox?.open) return;
  lightbox.close();
}

lightbox?.addEventListener('close', () => {
  document.documentElement.style.overflow = '';
  document.body.style.overflow = '';
  lastTrigger?.focus();
});

document.querySelectorAll('.lightbox-trigger').forEach(trigger => {
  trigger.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    if (!lightbox?.showModal || !lightboxImg) return;
    event.preventDefault();
    lastTrigger = trigger;
    lightboxImg.src = trigger.dataset.src || trigger.getAttribute('href') || '';
    lightboxImg.alt = trigger.dataset.caption || '';
    if (lightboxCaption) lightboxCaption.textContent = trigger.dataset.caption || '';
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    lightbox.showModal();
    lightboxClose?.focus();
  });
});

lightboxClose?.addEventListener('click', closeLightbox);
lightbox?.addEventListener('click', event => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu?.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});

// Copy email button
document.querySelectorAll('[data-copy]').forEach(button => {
  button.addEventListener('click', async event => {
    event.preventDefault();
    event.stopPropagation();
    const value = button.dataset.copy;
    const original = button.dataset.label || button.textContent;
    try {
      await navigator.clipboard.writeText(value);
      button.textContent = button.dataset.copied || 'Copied';
      button.classList.add('is-copied');
      setTimeout(() => {
        button.textContent = original;
        button.classList.remove('is-copied');
      }, 1800);
    } catch { /* Clipboard unavailable */ }
  });
});
