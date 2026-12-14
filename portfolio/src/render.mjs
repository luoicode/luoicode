import { lakeside, depths, lakeBed } from './lake.mjs';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import vi from './content/vi.json' with { type: 'json' };
import en from './content/en.json' with { type: 'json' };
import { positioning, skillGroups, filterList, upgradedProjects } from './data/upgrade.mjs';

export const content = { vi, en: { ...en, media: vi.media } };
export const projectsList = upgradedProjects;

export const escape = (value = '') =>
  String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const e = escape;

const arrowUpRight = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>';
const arrowRight = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';

const groupIcons = [
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="M4 17 10 11l4 4 6-8"/><path d="M16 7h4v4"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="M12 3 14.5 9.5 21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2.5"/><path d="M9 9h6v6H9zM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>'
];

const portrait = '/media/b711c802-4f85-41ed-8f5b-bb58867ab1c4.webp';
const assetVersion = createHash('sha256')
  .update(readFileSync(new URL('../public/style.css', import.meta.url)))
  .update(readFileSync(new URL('../public/app.js', import.meta.url)))
  .update(readFileSync(new URL('../public/lake.css', import.meta.url)))
  .digest('hex').slice(0, 8);

const copy = {
  vi: {
    about: 'Về tôi', expertise: 'Chuyên môn', work: 'Dự án', experience: 'Kinh nghiệm', process: 'Quy trình', contactCta: 'Liên hệ',
    menu: 'Mở menu', close: 'Đóng menu', skip: 'Đến nội dung chính',
    view: 'Xem dự án', cv: 'Tải CV',
    showing: 'dự án',
    educationLabel: 'Học vấn',
    processHeading: 'Quy trình 6 bước',
    contactLabel: '06 · Liên hệ', contactEmailLabel: 'EMAIL TRỰC TIẾP', contactPhoneLabel: 'ĐIỆN THOẠI / ZALO',
    contactCvLabel: 'HỒ SƠ NĂNG LỰC', contactCvVal: 'Tải bản CV (PDF)', copyBtn: 'Sao chép', copiedBtn: 'Đã chép',
    back: 'Về đầu trang', home: 'Tất cả dự án', role: 'Vai trò', category: 'Danh mục', timeline: 'Thời gian / Trạng thái',
    secOverview: 'Tổng quan', secChallenge: 'Bài toán & Thách thức', secObjectives: 'Mục tiêu',
    secStrategy: 'Chiến lược & Cách tiếp cận', secExecution: 'Triển khai thực tế',
    secDeliverables: 'Tính năng chính / Deliverables', secStack: 'Công nghệ & Công cụ',
    secOutcome: 'Kết quả & Trạng thái dự án', secGallery: 'Hình ảnh dự án',
    zoomHint: 'Phóng to', related: 'Dự án liên quan', next: 'Dự án tiếp theo',
    notFound: 'Không tìm thấy trang', notFoundBody: 'Đường dẫn này không tồn tại hoặc đã thay đổi. Quay về trang chủ để xem toàn bộ dự án.', goHome: 'Về trang chủ'
  },
  en: {
    about: 'About', expertise: 'Expertise', work: 'Projects', experience: 'Experience', process: 'Process', contactCta: 'Contact',
    menu: 'Open menu', close: 'Close menu', skip: 'Skip to content',
    view: 'View projects', cv: 'Download CV',
    showing: 'projects',
    educationLabel: 'Education',
    processHeading: '6-Step Working Process',
    contactLabel: '06 · Contact', contactEmailLabel: 'DIRECT EMAIL', contactPhoneLabel: 'PHONE / ZALO',
    contactCvLabel: 'RESUME / CV', contactCvVal: 'Download CV (PDF)', copyBtn: 'Copy', copiedBtn: 'Copied',
    back: 'Back to top', home: 'All projects', role: 'Role', category: 'Category', timeline: 'Timeline / Status',
    secOverview: 'Overview', secChallenge: 'Challenge', secObjectives: 'Objectives',
    secStrategy: 'Strategy & Approach', secExecution: 'Execution',
    secDeliverables: 'Key Features / Deliverables', secStack: 'Technology Stack',
    secOutcome: 'Results / Project Status', secGallery: 'Project Visual',
    zoomHint: 'Expand', related: 'Related Projects', next: 'Next Project',
    notFound: 'Page not found', notFoundBody: 'This route does not exist or may have moved. Head back to the homepage to explore all projects.', goHome: 'Back to home'
  }
};

const num = n => String(n).padStart(2, '0');
export const route = (lang, slug) => (lang === 'en' ? '/en' : '') + (slug ? '/work/' + slug + '/' : '/');
const cvUrl = '/Nguyen_Huu_Huy_CV_Digital_Marketing.pdf';
const formatTel = phone => phone.replace(/\s+/g, '').replace(/^0/, '+84');

function header(lang, activeProject) {
  const t = copy[lang];
  const home = route(lang);
  const languageLink = other => route(other, activeProject?.slug);
  return `<a href="#main" class="skip-link">${t.skip}</a>
<header class="header">
  <div class="shell header-inner">
    <a class="wordmark" href="${home}">
      <span class="brand-mark" aria-hidden="true">H</span>
      <span>Nguyễn Hữu Huy</span>
    </a>
    <nav id="navigation" class="navigation" aria-label="${lang === 'vi' ? 'Điều hướng chính' : 'Main navigation'}">
      <a href="${home}#about">${t.about}</a>
      <a href="${home}#expertise">${t.expertise}</a>
      <a href="${home}#work">${t.work}</a>
      <a href="${home}#experience">${t.experience}</a>
      <a href="${home}#process">${t.process}</a>
      <a class="mobile-contact" href="${home}#contact">${t.contactCta}</a>
    </nav>
    <div class="header-tools">
      <div class="languages" role="group" aria-label="${lang === 'vi' ? 'Ngôn ngữ' : 'Language'}">
        <a href="${languageLink('vi')}" lang="vi" ${lang === 'vi' ? 'aria-current="page"' : ''}>VI</a>
        <a href="${languageLink('en')}" lang="en" ${lang === 'en' ? 'aria-current="page"' : ''}>EN</a>
      </div>
      <a class="button-primary btn-sm header-contact" href="${home}#contact">${t.contactCta}</a>
      <button class="menu-toggle" type="button" aria-controls="navigation" aria-expanded="false" aria-label="${t.menu}" data-open="${t.menu}" data-close="${t.close}"><span></span><span></span></button>
    </div>
  </div>
</header>`;
}

function footer(lang) {
  const t = copy[lang];
  const s = content[lang].settings;
  const pos = positioning[lang];
  const telHref = formatTel(s.phone);
  return `<footer id="contact" class="contact-section">
  <div class="shell">
    <div class="contact-panel reveal">
      <p class="eyebrow">${t.contactLabel}</p>
      <h2 class="contact-title">${e(s.contactHeadline)}</h2>
      <p class="contact-tagline">${e(pos.tagline)}</p>
      <div class="contact-grid">
        <div class="contact-card">
          <div class="contact-card-head">
            <span class="contact-label">${t.contactEmailLabel}</span>
            <button type="button" class="copy-chip" data-copy="${e(s.email)}" data-label="${t.copyBtn}" data-copied="${t.copiedBtn}">${t.copyBtn}</button>
          </div>
          <a class="contact-value" href="mailto:${e(s.email)}">${e(s.email)}</a>
        </div>
        <a class="contact-card" href="tel:${e(telHref)}">
          <div class="contact-card-head">
            <span class="contact-label">${t.contactPhoneLabel}</span>
            <span class="contact-arrow">${arrowUpRight}</span>
          </div>
          <strong class="contact-value">${e(s.phone)}</strong>
        </a>
        <a class="contact-card" href="${cvUrl}" download="Nguyen_Huu_Huy_CV_Digital_Marketing.pdf" target="_blank" rel="noopener noreferrer">
          <div class="contact-card-head">
            <span class="contact-label">${t.contactCvLabel}</span>
            <span class="contact-arrow">${arrowUpRight}</span>
          </div>
          <strong class="contact-value">${t.contactCvVal}</strong>
        </a>
      </div>
    </div>
    <div class="footer-bar">
      <span>© ${new Date().getUTCFullYear()} ${e(s.name)}</span>
      <span>${e(pos.tagline)}</span>
      <a class="back-top" href="#top">${t.back} ↑</a>
    </div>
  </div>
</footer>
<dialog id="lightbox" class="lightbox" aria-label="${lang === 'vi' ? 'Xem ảnh lớn' : 'Expanded image'}">
  <button type="button" class="lightbox-close" aria-label="${t.close}">×</button>
  <figure class="lightbox-figure">
    <img id="lightbox-img" src="" alt="">
    <figcaption id="lightbox-caption"></figcaption>
  </figure>
</dialog>`;
}

function lakeProjects(lang) {
  const t = copy[lang];
  return `<section id="work" class="chapter">
    <h2>${t.work}</h2>
    <div class="filters" role="group" aria-label="${lang === 'vi' ? 'Lọc dự án' : 'Filter projects'}">
      ${filterList.map((f, i) => `<button type="button" data-filter="${e(f.id)}" aria-pressed="${i === 0}">${e(f[lang])}</button>`).join('')}
      <span class="work-count" aria-live="polite" data-suffix="${t.showing}">${num(upgradedProjects.length)} ${t.showing}</span>
    </div>
    ${upgradedProjects.map(p => `<article class="project reveal" data-filters="${e(p.filters.join(','))}">
      <a href="${route(lang, p.slug)}">
        <div class="media-frame">
          <img class="lazy-img" src="/media/placeholder.svg" data-src="${e(p.cover)}" width="1536" height="1024" loading="lazy" decoding="async" alt="">
          <noscript><img src="${e(p.cover)}" alt="" width="1536" height="1024"></noscript>
        </div>
        <div>
          <small>${e(p.timeline)} · ${e(p[lang].category)}</small>
          <h3>${e(p[lang].name)} ${arrowUpRight}</h3>
          <p>${e(p[lang].summary)}</p>
        </div>
      </a>
    </article>`).join('')}
  </section>`;
}

function lakeExperience(lang, s) {
  const t = copy[lang];
  return `<section id="experience" class="chapter">
    <h2>${t.experience}</h2>
    <ol class="jobs">
      ${s.experience.map((job, i) => `<li class="entry reveal">
        <div>
          <span class="node">${groupIcons[i % groupIcons.length]}</span>
          <small>${e(job.period)}</small>
          <h3>${e(job.role)}</h3>
          <span>${e(job.company)}</span>
        </div>
        <p>${e(job.description.replace(/^- /gm, '').replaceAll('\n', ' '))}</p>
      </li>`).join('')}
    </ol>
    <div class="entry reveal">
      <div><small>${e(s.education.period)}</small><h3>${t.educationLabel}</h3></div>
      <p>${e(s.education.school)} · ${e(s.education.major)}</p>
    </div>
  </section>`;
}

export function homePage(lang) {
  const s = content[lang].settings;
  const pos = positioning[lang];
  const t = copy[lang];
  const other = lang === 'vi' ? 'en' : 'vi';
  const intro = lang === 'vi'
    ? 'Mình là Nguyễn Hữu Huy. Mình làm Performance Marketing, từ viết kịch bản quảng cáo cho nông dân Việt Nam đến tìm hiểu cách khách hàng ở Philippines chọn món. Mình cũng tự xây công cụ để biết quảng cáo nào thực sự mang về đơn hàng.'
    : 'I’m Nguyễn Hữu Huy. I work in performance marketing, from scripting ads for Vietnamese farmers to learning how diners in the Philippines choose a meal. I also build tools to see which ads actually lead to sales.';
  const body = `<a href="#about" class="skip-link">${t.skip}</a>
  <main id="main">
    ${lakeside(lang)}
    <div class="depths">
      ${depths(lang)}
      <div class="story">
        <section id="about" class="chapter reveal">
          <span class="node float-node" aria-hidden="true"></span>
          <h2>${t.about}</h2>
          <p class="bio">${intro}</p>
          <nav class="shortcuts" aria-label="${t.menu}">
            <a href="#experience">${t.experience}</a>
            <a href="#work">${t.view}</a>
            <a href="${cvUrl}" download>${t.cv} ↓</a>
            <a href="#contact">${t.contactCta}</a>
            <a lang="${other}" hreflang="${other}" href="${route(other)}">${other === 'vi' ? 'Tiếng Việt' : 'English'}</a>
          </nav>
        </section>
        ${lakeExperience(lang, s)}
        ${lakeProjects(lang)}
        <section class="chapter notes" id="expertise">
          <h2>${t.expertise}</h2>
          <details>
            <summary>${e(pos.role)}</summary>
            <img src="${portrait}" width="112" height="112" alt="${e(pos.name)}" loading="lazy">
            ${pos.aboutParagraphs.map(para => `<p>${e(para)}</p>`).join('')}
            ${pos.pillars.map(p => `<h3>${e(p.label)}</h3><p>${e(p.desc)}</p>`).join('')}
            <p>${e(pos.tagline)}</p>
          </details>
          ${skillGroups[lang].map(g => `<details>
            <summary>${e(g.title)}</summary>
            <p>${e(g.description)}</p>
            <p>${e(g.skills.join(' · '))}</p>
            <p>${e(g.metaLabel)}: ${e(g.metaItems.join(' · '))}</p>
          </details>`).join('')}
          <details id="process">
            <summary>${t.processHeading}</summary>
            ${s.process.map((step, i) => `<h3>${num(i + 1)}. ${e(step.name)}</h3><p>${e(step.description)}</p>`).join('')}
          </details>
        </section>
      </div>
      ${lakeBed}
    </div>
  </main>
  <footer id="contact" class="lake-footer">
    <span>© ${new Date().getUTCFullYear()} ${e(s.name)}</span>
    <a href="mailto:${e(s.email)}">${e(s.email)}</a>
    <a href="tel:${formatTel(s.phone)}">${e(s.phone)}</a>
    <a href="${cvUrl}" download>${t.cv}</a>
    <a href="#top">${t.back} ↑</a>
  </footer>`;
  return documentPage(lang, body);
}

function paragraphs(value) {
  return value.split('\n').filter(Boolean).map(line => (line.startsWith('- ') ? '<p class="bullet">' + e(line.slice(2)) + '</p>' : '<p>' + e(line) + '</p>')).join('');
}

export function projectPage(lang, slug) {
  const t = copy[lang];
  const p = upgradedProjects.find(item => item.slug === slug);
  if (!p) return notFoundPage(lang);
  const loc = p[lang];
  const idx = upgradedProjects.indexOf(p);
  const next = upgradedProjects[(idx + 1) % upgradedProjects.length];
  const related = upgradedProjects.filter(item => item.slug !== p.slug && item.filters.some(f => p.filters.includes(f))).slice(0, 3);

  const narrativeSections = [
    [t.secOverview, loc.overview],
    [t.secChallenge, loc.challenge],
    [t.secObjectives, loc.objectives],
    [t.secStrategy, loc.strategy],
    [t.secExecution, loc.execution]
  ];

  const body = `<main id="main" class="page-content case-main">
  <section class="case-hero shell">
    <a class="back-link" href="${route(lang)}#work">← ${t.home}</a>
    <p class="eyebrow">${num(idx + 1)} / ${num(upgradedProjects.length)} · ${e(loc.category)}</p>
    <h1>${e(loc.name)}</h1>
    <p class="case-subtitle">${e(loc.subtitle)}</p>
    <p class="case-intro">${e(loc.summary)}</p>
    <div class="case-meta">
      <div class="card meta-box"><span>${t.role}</span><strong>${e(loc.role)}</strong></div>
      <div class="card meta-box"><span>${t.category}</span><strong>${e(loc.category)}</strong></div>
      <div class="card meta-box"><span>${t.timeline}</span><strong>${e(p.timeline)}</strong></div>
    </div>
    <a href="${e(p.cover)}" target="_blank" rel="noopener noreferrer" class="case-cover lightbox-trigger" data-src="${e(p.cover)}" data-caption="${e(loc.galleryCaption)}" aria-label="${t.zoomHint}: ${e(loc.name)}">
      <div class="media-frame">
        <img class="lazy-img" src="/media/placeholder.svg" data-src="${e(p.cover)}" alt="${e(loc.name)} — ${e(loc.subtitle)}" width="1536" height="1024" loading="lazy" decoding="async"><noscript><img src="${e(p.cover)}" alt="${e(loc.name)} — ${e(loc.subtitle)}" width="1536" height="1024"></noscript>
      </div>
      <span class="zoom-pill">${t.zoomHint} ↗</span>
    </a>
  </section>

  <div class="case-body shell">
    ${narrativeSections.map(([label, textVal], j) => '<section class="case-section"><div class="case-section-label"><span>' + num(j + 1) + '</span><h2>' + e(label) + '</h2></div><div class="case-section-copy">' + paragraphs(textVal) + '</div></section>').join('')}
    <section class="case-section">
      <div class="case-section-label"><span>06</span><h2>${t.secDeliverables}</h2></div>
      <div class="case-section-copy"><ul class="deliverables-list">${loc.deliverables.map(item => '<li>' + e(item) + '</li>').join('')}</ul></div>
    </section>
    <section class="case-section">
      <div class="case-section-label"><span>07</span><h2>${t.secStack}</h2></div>
      <div class="case-section-copy"><div class="tags tags-lg">${p.stack.map(st => '<span>' + e(st) + '</span>').join('')}</div></div>
    </section>
    <section class="case-section">
      <div class="case-section-label"><span>08</span><h2>${t.secOutcome}</h2></div>
      <div class="case-section-copy"><div class="outcome-box">${paragraphs(loc.outcome)}</div></div>
    </section>
    <section class="case-section">
      <div class="case-section-label"><span>09</span><h2>${t.secGallery}</h2></div>
      <div class="case-section-copy">
        <a href="${e(p.cover)}" target="_blank" rel="noopener noreferrer" class="gallery-card lightbox-trigger" data-src="${e(p.cover)}" data-caption="${e(loc.galleryCaption)}">
          <div class="media-frame"><img class="lazy-img" src="/media/placeholder.svg" data-src="${e(p.cover)}" alt="${e(loc.galleryCaption)}" width="1536" height="1024" loading="lazy" decoding="async"><noscript><img src="${e(p.cover)}" alt="${e(loc.galleryCaption)}" width="1536" height="1024"></noscript></div>
          <span>${e(loc.galleryCaption)} · <strong>${t.zoomHint}</strong></span>
        </a>
      </div>
    </section>
  </div>

  <section class="related-section shell">
    <p class="eyebrow">${t.related}</p>
    <div class="related-grid">
      ${related.map(r => '<a class="card related-card" href="' + route(lang, r.slug) + '"><span class="step-num">' + e(r.timeline) + '</span><h3>' + e(r[lang].name) + '</h3><p>' + e(r[lang].subtitle) + '</p></a>').join('')}
    </div>
  </section>

  <section class="next-project shell">
    <a class="card next-card" href="${route(lang, next.slug)}">
      <div><span class="eyebrow">${t.next}</span><h2>${e(next[lang].name)}</h2><p>${e(next[lang].subtitle)} · ${e(next.timeline)}</p></div>
      <span class="next-arrow">${arrowUpRight}</span>
    </a>
  </section>
</main>`;
  return documentPage(lang, body, p);
}

export function notFoundPage(lang = 'vi') {
  const t = copy[lang];
  return documentPage(lang, `<main id="main" class="page-content not-found shell"><p class="eyebrow">ERROR 404</p><h1>${t.notFound}</h1><p>${t.notFoundBody}</p><a class="button-primary" href="${route(lang)}">${t.goHome}${arrowRight}</a></main>`, null, true);
}

function documentPage(lang, body, project = null, noindex = false) {
  const pos = positioning[lang];
  const home = !project && !noindex;
  const styles = home ? `<link rel="stylesheet" href="/lake.css?v=${assetVersion}">` : '';
  const title = project ? project[lang].name + ' — ' + pos.name : pos.name + ' — ' + pos.role;
  const description = project ? project[lang].summary : pos.intro;
  return `<!doctype html><html lang="${lang}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="theme-color" content="${home ? '#accfe5' : '#ffffff'}" ><title>${e(title)}</title><meta name="description" content="${e(description)}"><meta property="og:type" content="website"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(description)}"><meta property="og:locale" content="${lang === 'vi' ? 'vi_VN' : 'en_US'}"><link rel="alternate" hreflang="vi" href="${route('vi', project?.slug)}"><link rel="alternate" hreflang="en" href="${route('en', project?.slug)}"><link rel="alternate" hreflang="x-default" href="${route('vi', project?.slug)}">${noindex ? '<meta name="robots" content="noindex">' : ''}<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/fonts/font.css"><link rel="stylesheet" href="/style.css?v=${assetVersion}">${styles}<script type="module" src="/app.js?v=${assetVersion}"></script></head><body id="top">${home ? body : header(lang, project) + body + footer(lang)}</body></html>`;
}
