import { readFileSync } from 'node:fs';

const art = name => readFileSync(new URL('./lake/' + name + '.svg', import.meta.url), 'utf8');
const hills = art('hills');
const camp = art('camp');
const angler = art('angler');
const wildlife = art('wildlife');
const rays = art('rays');
export const lakeBed = art('bed');

const caption = {
  vi: {
    pause: 'Tạm dừng chuyển động', play: 'Tiếp tục chuyển động',
    motto: 'Đôi khi, một ý tưởng nhỏ cũng làm mặt hồ gợn sóng.',
    hello: 'Chào bạn, mình là Huy', dive: 'Chạm phao để lặn xuống', reel: 'Thu dây, về đầu trang'
  },
  en: {
    pause: 'Pause motion', play: 'Resume motion',
    motto: 'Even a small idea can ripple across a lake.',
    hello: 'Hi, I’m Huy', dive: 'Tap the float to dive in', reel: 'Reel in, back to the top'
  }
};

const pointer = `<svg viewBox="0 0 30 42" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M28 39Q6 34 8 4M2 12L8 3L15 12"/>
</svg>`;

export function lakeside(lang) {
  const c = caption[lang];
  return `<section class="lake">
    ${hills}
    <div class="sun"></div>
    <div class="ripples" aria-hidden="true"></div>
    <div class="rig">
      ${angler}
      <h1 class="hello">${c.hello}</h1>
    </div>
    ${camp}
    <p class="motto">${c.motto}</p>
    <a class="dive" href="#about">${pointer}${c.dive}</a>
  </section>
  <canvas class="fog" aria-hidden="true"></canvas>
  <button type="button" class="motion" aria-label="${c.pause}" data-pause="${c.pause}" data-play="${c.play}" aria-pressed="false"></button>`;
}

export function depths(lang) {
  return `${wildlife}${rays}
  <div class="shoal" aria-hidden="true">
    <div class="bubbles">${'<i></i>'.repeat(10)}</div>
    ${Array.from({ length: 12 }, (_, i) => {
      const right = i % 3 === 1 || i === 3;
      return `<svg class="fish${right ? ' swim-right' : ''}" viewBox="0 0 80 44"><g${right ? ' transform="translate(80 0) scale(-1 1)"' : ''}><use href="#perch"/></g></svg>`;
    }).join('')}
    ${Array.from({ length: 3 }, () => `<div class="school">
      <svg viewBox="0 0 100 68">
        <use href="#tadpole" x="10" y="7"/>
        <use href="#tadpole" x="38" y="38"/>
        <use href="#tadpole" x="62" y="1"/>
      </svg>
    </div>`).join('')}
    <svg class="prawn" viewBox="0 0 64 36"><use href="#shrimp"/></svg>
    <svg class="prawn" viewBox="0 0 64 36"><use href="#shrimp"/></svg>
    <svg class="weed" viewBox="0 0 160 230"><use href="#ledge"/></svg>
    <svg class="weed" viewBox="0 0 160 230"><use href="#ledge"/></svg>
    <svg class="weed" viewBox="0 0 160 230"><use href="#ledge"/></svg>
    <svg class="weed" viewBox="0 0 160 230"><use href="#ledge"/></svg>
  </div>
  <svg class="cast" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 100 100">
    <path fill="none" stroke="currentColor" vector-effect="non-scaling-stroke" d="M30 0C30 83 16 17 16 100"/>
  </svg>
  <div class="line">
    <a class="reel" href="#top" aria-label="${caption[lang].reel}">
      <span>${caption[lang].reel}${pointer}</span>
      <svg viewBox="0 0 36 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">
        <circle cx="21" cy="7" r="2.5"/><path d="M21 9v15a6 6 0 0 1-12 0v-6l4 4M18 12h6"/>
      </svg>
    </a>
  </div>`;
}
