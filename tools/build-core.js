// QBC generator sajta: cista funkcija bez zavisnosti, radi u Node-u (tools/build.js) i u pregledacu (admin stranica).
// Ulaz: data/projects.json + izvori iz src/ (sabloni, delovi, services.json). Izlaz: mapa { 'putanja.html': 'sadrzaj' }.
//
// Sabloni koriste tri vrste oznaka:
//   {{> ime}}      ubacuje deo iz src/partials/ime.html
//   {{CUR:kljuc}}  ' aria-current="page"' ako je to trenutna stranica
//   {{IME}}        vrednost iz konteksta stranice (tekst, putanja, blokovi koje generise ovaj fajl)

export const STANDARD_SERVICES = [
  '1. Conceptual & Schematic Design',
  '2. Design Development & 3D Modeling',
  '3. Construction Documents & Engineering',
  '4. Construction Administration & Oversight',
  '5. Interior Architecture & Custom Detailing',
  '6. Feasibility Studies & Master Planning',
  '7. Architectural Visualisation',
];

// Izvori koji utiču na stranice koje zavise od projekata (admin ih cita sa GitHub-a).
export const DYNAMIC_SOURCES = [
  'src/partials/head.html',
  'src/partials/nav.html',
  'src/partials/footer.html',
  'src/pages/index.html',
  'src/pages/our-work.html',
  'src/pages/work.html',
  'src/services.json',
  'src/services.sr.json',
  'src/faq.json',
  'src/pages/sr/index.html',
  'src/pages/sr/our-work.html',
  'src/pages/sr/work.html',
  // stranice usluga i vodici (src/landing.json): grade se i iz admina, jer prikazuju projekte
  'src/landing.json',
  'src/pages/landing.html',
  'src/pages/sr/landing.html',
  'src/partials/sr/nav.html',
  'src/partials/sr/footer.html',
  // CSS i JS se citaju samo zbog verzije u adresi (?v=...), da pregledaci posle izmene odmah uzmu nov fajl
  'css/site.css',
  'js/site.js',
];

// kratak otisak sadrzaja (FNV-1a): ista sadrzina daje istu verziju, pa build bez izmena ne menja stranice
const fingerprint = (...texts) => {
  let h = 0x811c9dc5;
  for (const t of texts) for (const ch of String(t || '').replace(/\r\n/g, '\n')) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
};
// Ostale stranice (o nama, usluge, kontakt, privatnost) se grade samo lokalno, sa opcijom all.
export const STATIC_SOURCES = [
  'src/pages/about.html',
  'src/pages/method.html',
  'src/pages/services.html',
  'src/pages/contact.html',
  'src/pages/privacy-policy.html',
  'src/pages/404.html',
  'src/pages/sr/about.html',
  'src/pages/sr/method.html',
  'src/pages/sr/services.html',
  'src/pages/sr/contact.html',
  'src/pages/sr/privacy-policy.html',
];

// naslovi i opisi po jeziku; 404 postoji samo na engleskom
const STATIC_PAGES = [
  { out: 'about.html', src: 'about', key: 'about', crumb: { en: 'About', sr: 'O nama' },
    en: ['About Us | QBCARCHITECTS, Architecture Studio in Belgrade', 'Founded in 2010 by architects Slavoljub and Vladica Ljubić. A Belgrade studio where every project starts with a pattern study and a precise 3D model.'],
    sr: ['O nama | QBCARCHITECTS, arhitektonski studio u Beogradu', 'Osnovali su ga 2010. arhitekte Slavoljub i Vladica Ljubić. Beogradski studio u kome svaki projekat počinje od paterna i razrađuje se u preciznom 3D modelu.'] },
  { out: 'method.html', src: 'method', key: 'method', crumb: { en: 'Method', sr: 'Metod' },
    en: ['Method: Patterns Before Form | QBCARCHITECTS', 'How QBCARCHITECTS designs: a pattern study of the site and the brief before any form, shown step by step on the Event Center in Trnava.'],
    sr: ['Metod: paterni pre forme | QBCARCHITECTS', 'Kako projektuje QBCARCHITECTS: paterni lokacije i zadatka pre forme, korak po korak na primeru centra za događaje u Trnavi.'] },
  { out: 'services.html', src: 'services', key: 'services', crumb: { en: 'Services', sr: 'Usluge' },
    en: ['Architecture & Interior Design Services, Belgrade | QBCARCHITECTS', 'Architecture, interior design and visualisation in Belgrade: concept, 3D design development, building permit documentation and site supervision.'],
    sr: ['Arhitektura i dizajn enterijera, usluge, Beograd | QBCARCHITECTS', 'Usluge studija QBCARCHITECTS u Beogradu: koncept, razrada u 3D modelu, IDR, PGD i PZI, dizajn enterijera, vizualizacija i arhitektonski nadzor.'] },
  { out: 'contact.html', src: 'contact', key: 'contact', crumb: { en: 'Contact', sr: 'Kontakt' },
    en: ['Contact QBCARCHITECTS | Start Your Project in Belgrade', 'Tell us about your site, brief and timeline. QBCARCHITECTS, Belgrade, replies personally to every inquiry.'],
    sr: ['Kontakt | QBCARCHITECTS, započnite projekat u Beogradu', 'Recite nam o parceli, zadatku i rokovima. QBCARCHITECTS iz Beograda lično odgovara na svaki upit.'] },
  { out: 'privacy-policy.html', src: 'privacy-policy', key: 'privacy',
    en: ['Privacy Policy | QBCARCHITECTS', 'How QBCARCHITECTS collects and uses the details you send through this website, and how to ask us to correct or delete them.'],
    sr: ['Politika privatnosti | QBCARCHITECTS', 'Kako QBCARCHITECTS prikuplja i koristi podatke koje pošaljete preko sajta i kako možete da tražite njihovu ispravku ili brisanje.'] },
];
const NOT_FOUND = { out: '404.html', src: '404', key: 'none', root: '/', title: 'Page not found | QBCARCHITECTS', desc: 'The page you are looking for does not exist.' };

// ---------------------------------------------------------------- jezici
// en je osnova (koren sajta), sr je pod /sr/. Svaki jezik ima svoje sablone, delove i tekstove.
export const LANGS = ['en', 'sr'];
const PRE = { en: '', sr: 'sr/' };
const L = {
  en: { home: 'Home', work: 'Work', next: 'Next project', view: 'View project', prev: 'Previous', year: 'Year', location: 'Location',
    type: 'Type', area: 'Area', status: 'Status', services: 'Services', images: 'Images', locale: 'en_US', cta: 'Start a project',
    countries: 'Serbia and Montenegro' },
  sr: { home: 'Početna', work: 'Radovi', next: 'Sledeći projekat', view: 'Pogledaj projekat', prev: 'Prethodni', year: 'Godina', location: 'Lokacija',
    type: 'Tip', area: 'Površina', status: 'Status', services: 'Usluge', images: 'Fotografije', locale: 'sr_RS', cta: 'Započnite projekat',
    countries: 'Srbija i Crna Gora' },
};
const SVC_SR = {
  'Conceptual & Schematic Design': 'Idejno rešenje i koncept',
  'Design Development & 3D Modeling': 'Razrada projekta i 3D modelovanje',
  'Construction Documents & Engineering': 'Tehnička dokumentacija i inženjering',
  'Construction Administration & Oversight': 'Arhitektonski nadzor',
  'Interior Architecture & Custom Detailing': 'Enterijer i detalji po meri',
  'Feasibility Studies & Master Planning': 'Studije izvodljivosti i master planiranje',
  'Architectural Visualisation': 'Arhitektonska vizualizacija',
};
// naziv usluge bez rednog broja, na trazenom jeziku (nepoznate usluge ostaju kako su upisane)
const svcName = (s, lang) => { const n = String(s).replace(/^\d+\.\s*/, ''); return lang === 'sr' ? SVC_SR[n] || n : n; };
// tekst projekta na jeziku: sr polja imaju prednost, a bez njih ostaje engleski
const tr = (p, k, lang) => (lang === 'sr' && p.sr && p.sr[k]) || p[k];
// relativna putanja sa stranice 'from' na 'to' (obe od korena sajta)
const rel = (from, to) => '../'.repeat(from.split('/').length - 1) + to;


// ---------------------------------------------------------------- tekst
export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function slugify(title) {
  const map = { č: 'c', ć: 'c', š: 's', ž: 'z', đ: 'dj', Č: 'c', Ć: 'c', Š: 's', Ž: 'z', Đ: 'dj' };
  return String(title)
    .replace(/[čćšžđČĆŠŽĐ]/g, (c) => map[c])
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'projekat';
}

// "tekst\n\ntekst" -> <p>tekst</p><p>tekst</p>
export function textToRichtext(text) {
  return String(text).split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
    .map((p) => '<p>' + esc(p).replace(/\n/g, '<br/>') + '</p>').join('');
}
export function richtextToText(html) {
  return String(html).replace(/<!--[\s\S]*?-->/g, '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>\s*<p[^>]*>/gi, '\n\n')
    .replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/[​-‍﻿]/g, '').trim();
}
// ociscen opis: bez starih komentara, nevidljivih znakova i praznih pasusa
const cleanRich = (html) => String(html || '')
  .replace(/<!--[\s\S]*?-->/g, '').replace(/[​-‍﻿]/g, '').replace(/&nbsp;| /g, ' ')
  .replace(/\s+<\/p>/g, '</p>').replace(/<p[^>]*>\s*<\/p>/g, '').trim();

const num = (i) => String(i + 1).padStart(2, '0');
const stripNum = (s) => String(s).replace(/^\d+\.\s*/, '');

// ---------------------------------------------------------------- slike
// ime fajla u adresi: zarez, razmak i slicno moraju biti kodirani (u srcset zarez razdvaja kandidate)
const encFile = (f) => encodeURIComponent(f).replace(/%2F/g, '/');
function variants(im) {
  const file = im.file, dot = file.lastIndexOf('.');
  return { base: file.slice(0, dot), ext: file.slice(dot + 1), widths: (im.widths || []).filter((w) => !im.w || w < im.w) };
}
// putanja slike u nekoj od sirina (prva dostupna koja je >= trazene, inace original)
export function imgUrl(im, root, want = 1600) {
  const { base, ext, widths } = variants(im);
  const w = widths.find((x) => x >= want);
  return w ? `${root}images/${encFile(`${base}-p-${w}.${ext}`)}` : `${root}images/${encFile(im.file)}`;
}
function img(im, { root, sizes = '100vw', alt = '', eager = false, want = 1600 } = {}) {
  const { base, ext, widths } = variants(im);
  const parts = widths.map((w) => `${root}images/${encFile(`${base}-p-${w}.${ext}`)} ${w}w`);
  if (im.w) parts.push(`${root}images/${encFile(im.file)} ${im.w}w`);
  const dims = im.w && im.h ? ` width="${im.w}" height="${im.h}"` : '';
  const set = parts.length > 1 ? ` srcset="${parts.join(', ')}" sizes="${sizes}"` : '';
  const load = eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"';
  return `<img src="${imgUrl(im, root, want)}"${set}${dims} alt="${esc(alt)}"${load}>`;
}

// ---------------------------------------------------------------- blokovi
const cover = (p) => p.cover || p.hero;
const li = (list, cls = '') => (list || []).map((t) => `<li${cls ? ` class="${cls}"` : ''}>${esc(t)}</li>`).join('');

// Podrazumevana naslovna slika (za pregledace bez JS-a i za deljenje): novi projekat promo_days dana od
// datuma dodavanja, a inace podrazumevani projekat (hero_slug).
function pickHero(projects, def, promoDays, now = Date.now()) {
  const fresh = projects.filter((p) => {
    const t = Date.parse(p.added || '');
    return t && t <= now + 864e5 && (now - t) / 864e5 <= promoDays;
  }).sort((a, b) => Date.parse(b.added) - Date.parse(a.added))[0];
  return fresh || def;
}
// Beleske olovkom preko naslovne slike projekta (p.annot, vidi CLAUDE.md); prazno ako ih projekat nema.
function annotHtml(p) {
  const h = p.hero || p.cover;
  if (!p.annot || !p.annot.length || !h || !h.w || !h.h) return '';
  return `<div class="phero__annot" data-h="${Math.round((1366 * h.h) / h.w)}" data-annot="${esc(JSON.stringify(p.annot))}" aria-hidden="true"></div>`;
}
function heroCredit(p, base) {
  return `<a class="hero__credit" href="${base}work/${p.slug}.html">${esc(p.title)} / ${esc(p.year)} ↗</a>`;
}

// Naslovna slika se bira pri svakom otvaranju: mala skripta na mestu slike odmah (dok se HTML cita) napravi <img>,
// pa pregledac ne ceka site.js. Bira se medju glavnim slikama projekata, nikad ista kao prosli put; novi projekat
// (promo_days dana) dolazi cesce. Uz sliku idu njena skica (is-sketch, data-sketch) i potpis (data-s, -t, -y za site.js).
const HERO_JS = "(function(P){var s=document.currentScript,m=s.parentNode,h=m.closest('.hero')||m.parentNode,n=Date.now(),L,r=Math.random;" +
  "try{L=localStorage.getItem('qbc-hero')}catch(e){}" +
  "var f=P.p.filter(function(p){var t=Date.parse(p.a);return p.a&&t<=n+864e5&&(n-t)/864e5<=P.d&&p.s!==L})[0];" +
  "var o=P.p.filter(function(p){return p.s!==L});if(!o.length)o=P.p;" +
  "var k=f&&r()<.6?f:o[Math.floor(r()*o.length)];try{localStorage.setItem('qbc-hero',k.s)}catch(e){}" +
  "var e=function(x){return P.r+'images/'+encodeURIComponent(x).replace(/%2F/g,'/')},d=k.f.lastIndexOf('.'),B=k.f.slice(0,d),X=k.f.slice(d);" +
  "var ss=k.w.map(function(w){return e(B+'-p-'+w+X)+' '+w+'w'});ss.push(e(k.f)+' '+k.W+'w');" +
  "var big=k.w.filter(function(w){return w>=2000})[0],i=document.createElement('img');" +
  "i.src=big?e(B+'-p-'+big+X):e(k.f);i.srcset=ss.join(', ');i.sizes='100vw';i.width=k.W;i.height=k.H;i.alt=k.t;i.setAttribute('fetchpriority','high');" +
  "i.onerror=function(){if(!i.dataset.fb){i.dataset.fb=1;i.removeAttribute('srcset');i.src=e(P.fb)}};" +
  "m.insertBefore(i,s);h.setAttribute('data-s',k.s);h.setAttribute('data-t',k.c);h.setAttribute('data-y',k.y);" +
  "try{if(k.k&&!matchMedia('(prefers-reduced-motion: reduce)').matches){h.setAttribute('data-sketch',e(k.k));h.classList.add('is-sketch')}}catch(e){}})";
function heroPicker(projects, def, promoDays, root, lang) {
  const p = projects.filter((pr) => pr.hero && pr.hero.file && pr.hero.w && pr.hero.h && pr.hero.w / pr.hero.h >= 1.3).map((pr) => ({
    s: pr.slug, c: pr.title, t: altOf(pr, lang), y: pr.year, a: pr.added || '', f: pr.hero.file, W: pr.hero.w, H: pr.hero.h,
    w: (pr.hero.widths || []).filter((w) => w < pr.hero.w), ...(pr.hero.sketch ? { k: pr.hero.sketch } : {}),
  }));
  const pool = JSON.stringify({ r: root, d: promoDays, p, fb: def.hero.file }).replace(/</g, '\\u003c');
  return `<script>${HERO_JS}(${pool})</script>` +
    `<noscript>${img(def.hero, { root, sizes: '100vw', alt: altOf(def, lang), eager: true, want: 2000 })}</noscript>`;
}

// slika za deljenje na mrezama: JPEG ako postoji (WebP ne prikazuju svi)
const ogUrl = (im) => 'https://www.qbc.rs/' + (im.og ? `images/${encFile(im.og)}` : imgUrl(im, '', 1080));

// lastmod samo kada je datum stvarno poznat (datum dodavanja projekta); inace ga izostavljamo.
// Svaka adresa ima i alternativu na drugom jeziku (hreflang), kako trazilice povezuju en i sr.
function sitemap(projects, landing) {
  const pages = ['index.html', 'our-work.html', 'method.html', 'about.html', 'services.html', 'contact.html', 'privacy-policy.html', ...landing.map((l) => l.file)]
    .map((u) => [u, '']).concat(projects.map((p) => [`work/${p.slug}.html`, /^\d{4}-\d{2}-\d{2}$/.test(p.added || '') ? p.added : '']));
  const url = (lang, u) => 'https://www.qbc.rs/' + (u === 'index.html' ? PRE[lang] : PRE[lang] + u);
  const rows = [];
  for (const [u, d] of pages) for (const lang of LANGS) {
    rows.push(`  <url><loc>${url(lang, u)}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}` +
      LANGS.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${url(l, u)}"/>`).join('') +
      `<xhtml:link rel="alternate" hreflang="x-default" href="${url('en', u)}"/></url>`);
  }
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
    rows.join('\n') + '\n</urlset>\n';
}

const ldScript = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
// putanja (breadcrumb) koju Google prikazuje umesto adrese: parovi [naziv, fajl]; pocetna se dodaje sama
const crumbs = (lang, items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: [[L[lang].home, ''], ...items].map(([name, file], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `https://www.qbc.rs/${PRE[lang]}${file}` })) });

// autor i prava za slike projekta (Google Slike: "Image metadata"); adresa mora biti ista kao src slike na stranici
function imagesLd(p, lang) {
  const seen = new Set();
  return [[p.hero, 2000], ...(p.gallery || []).map((g) => [g, 1600])].filter(([im]) => im && im.file && !seen.has(im.file) && seen.add(im.file)).map(([im, want]) => ({
    '@type': 'ImageObject', contentUrl: imgUrl(im, 'https://www.qbc.rs/', want),
    creator: { '@type': 'Organization', name: 'QBCARCHITECTS', url: 'https://www.qbc.rs/' }, creditText: 'QBCARCHITECTS', copyrightNotice: '© QBCARCHITECTS',
    acquireLicensePage: `https://www.qbc.rs/${PRE[lang]}contact.html` }));
}

// strukturisani podaci za stranicu projekta: putanja (breadcrumb) i sam projekat sa slikama
function projectLd(p, lang) {
  const file = `work/${p.slug}.html`;
  return ldScript([
    crumbs(lang, [[L[lang].work, 'our-work.html'], [p.title, file]]),
    { '@context': 'https://schema.org', '@type': 'CreativeWork', name: p.title, url: `https://www.qbc.rs/${PRE[lang]}${file}`, thumbnailUrl: ogUrl(p.hero), image: imagesLd(p, lang), inLanguage: lang,
      dateCreated: p.year || undefined, description: seoDesc(p, lang), genre: tr(p, 'type', lang) || undefined,
      ...(p.location ? { locationCreated: { '@type': 'Place', name: tr(p, 'location', lang) } } : {}),
      creator: { '@id': 'https://www.qbc.rs/#studio' } },
  ]);
}

// odnos sirine i visine naslovne slike: kartice imaju istu visinu, a sirinu po formatu slike
const ratio = (im) => (im && im.w && im.h ? Math.min(2.4, Math.max(0.6, im.w / im.h)) : 1.5).toFixed(3);

// opisni alt tekst: naslov i mesto, da slika znaci nesto i trazilicama i citacima ekrana
const altOf = (p, lang) => [p.title, ...String(tr(p, 'location', lang) || '').split(',').map((x) => x.trim()).filter((x) => x && !String(p.title).includes(x))].join(', ');
const dataQ = (p, lang) => esc([p.title, p.year, tr(p, 'location', lang), tr(p, 'type', lang), ...(p.services || []).map((x) => svcName(x, lang))].filter(Boolean).join(' ').toLowerCase());

// filter na listi radova: vrsta (arhitektura / enterijer), iz engleskog polja type
const catOf = (p) => (/interior/i.test(p.type || '') ? 'int' : 'arch');
const dataF = (p) => `data-cat="${catOf(p)}"`;

function worksGrid(projects, lang, base, root) {
  return projects.map((p, i) =>
    `<a class="wcard" style="--ar:${ratio(cover(p))}" href="${base}work/${p.slug}.html" data-q="${dataQ(p, lang)}" ${dataF(p)}>` +
    `<div class="frame" data-ip>${img(cover(p), { root, sizes: '(max-width: 900px) 100vw, 50vw', alt: altOf(p, lang), want: 1600 })}</div>` +
    `<div class="wcard__meta"><h2 class="wcard__title">${esc(p.title)}</h2><span class="label">${esc(p.year)}</span></div>` +
    (tr(p, 'type', lang) ? `<p class="wcard__type">${esc(tr(p, 'type', lang))}</p>` : '') + `</a>`).join('');
}

// naslov "Naziv, Mesto": mesto posle poslednjeg zareza ide kurzivom (serifni akcenat)
function accentTitle(title) {
  const i = String(title).lastIndexOf(',');
  if (i < 0) return esc(title);
  return `${esc(title.slice(0, i + 1))} <span class="it">${esc(title.slice(i + 1).trim())}</span>`;
}
// pocetna: traka projekata koja klizi bocno dok se stranica spusta (css .reel, js initReel)
function worksReel(projects, lang, base, root) {
  return projects.map((p, i) =>
    `<a class="card" href="${base}work/${p.slug}.html">` +
    `<div class="card__img frame">${img(cover(p), { root, sizes: '(max-width: 760px) 78vw, 66vw', alt: altOf(p, lang), want: 1600 })}</div>` +
    `<div class="card__meta"><span class="card__n label">${num(i)}</span><h3 class="card__t">${accentTitle(p.title)}</h3><span class="card__y label">${esc(p.year)}</span>` +
    (tr(p, 'status', lang) ? `<span class="card__s label">${esc([tr(p, 'type', lang), tr(p, 'status', lang)].filter(Boolean).join(' · '))}</span>` : '') + `</div></a>`).join('');
}

// data-img: mala slika projekta koja prati pokazivac nad redom (js: initPointer)
function worksIndex(projects, lang, base, root) {
  return projects.map((p, i) => {
    const first = svcName((p.services || [])[0] || '', lang);
    const more = (p.services || []).length > 1 ? ` +${p.services.length - 1}` : '';
    return `<a class="windex__row" href="${base}work/${p.slug}.html" data-q="${dataQ(p, lang)}" ${dataF(p)} data-img="${imgUrl(cover(p), root, 800)}">` +
      `<span class="label">${num(i)}</span><span class="windex__title">${esc(p.title)}</span>` +
      `<span class="windex__svc label mute">${esc(first)}${more}</span><span class="windex__year label">${esc(p.year)}</span></a>`;
  }).join('');
}

function servicesList(sv) {
  return `<div class="svc">` + sv.phases.map((ph, i) =>
    `<div class="svc__row" data-reveal><span class="label mute">${num(i)}</span><span class="svc__title">${esc(ph.title)}</span>` +
    `<ul class="svc__items">${ph.items.map((it) => `<li>${esc(it.title)}</li>`).join('')}</ul></div>`).join('') + `</div>`;
}

// usluge kao pregledna harmonika: u zatvorenom redu naslov i stavke, a otvoreno opis i detalji
function phases(sv) {
  return `<div class="acc">` + sv.phases.map((ph, i) =>
    `<details class="acc__item" id="s${i + 1}" data-reveal><summary><span class="label mute">${num(i)}</span><span class="acc__t">${esc(ph.title)}</span>` +
    `<span class="acc__chips">${ph.items.map((it) => esc(it.title)).join(' / ')}</span><i aria-hidden="true"></i></summary>` +
    `<div class="acc__b"><p class="body">${esc(ph.text)}</p><div class="acc__items">` +
    ph.items.map((it) => `<div><h3 class="h3">${esc(it.title)}</h3><p>${esc(it.text)}</p></div>`).join('') +
    `</div></div></details>`).join('') + `</div>`;
}

// Adresa na koju forme salju upite (FormSubmit). Posle prve potvrde FormSubmit u mejlu daje nasumicni alias
// (https://formsubmit.co/<alias>): kada ga upises ovde, e-adresa vise nije vidljiva u kodu sajta i botovi je ne nalaze.
export const FORM_ACTION = 'https://formsubmit.co/b8a2bca0a5a296cd40c7a49d50602721';

// kratak upit na dnu svake stranice (osim kontakta): vidljiv poziv, isti FormSubmit kao glavna forma
const INQ = {
  en: { k: 'Start a project', h: 'Tell us about your project.', p: 'Share a few lines about your site and what you need. We reply personally.', name: 'Name *', email: 'Email *', msg: 'Your project *', send: 'Send inquiry',
    alt: 'Or write to <a href="mailto:office@qbc.rs">office@qbc.rs</a>, call <a href="tel:+38163411066">+381 63 411 066</a>, message us on <a href="https://wa.me/38163411066" target="_blank" rel="noopener">WhatsApp</a>, or use the <a href="{BASE}contact.html">full inquiry form</a>.', subj: 'New inquiry from qbc.rs (short form)' },
  sr: { k: 'Započnite projekat', h: 'Recite nam o vašem projektu.', p: 'Napišite nekoliko redova o parceli i onome što vam treba. Lično odgovaramo.', name: 'Ime *', email: 'E-pošta *', msg: 'Vaš projekat *', send: 'Pošalji upit',
    alt: 'Ili pišite na <a href="mailto:office@qbc.rs">office@qbc.rs</a>, pozovite <a href="tel:+38163411066">+381 63 411 066</a>, javite se na <a href="https://wa.me/38163411066" target="_blank" rel="noopener">WhatsApp</a>, ili koristite <a href="{BASE}contact.html">kompletan obrazac</a>.', subj: 'Novi upit sa qbc.rs (kratki obrazac, srpski)' },
};
function inquiryHtml(lang, path, base) {
  const t = INQ[lang];
  return `<section class="inq" id="inquiry"><div class="wrap inq__in"><div class="inq__head"><p class="label">${t.k}</p><h2 class="inq__h">${t.h}</h2><p class="inq__p">${t.p}</p></div>` +
    `<form class="cform inq__form" action="${FORM_ACTION}" method="POST" data-form>` +
    `<input type="hidden" name="_subject" value="${t.subj}"><input type="hidden" name="_template" value="table"><input type="hidden" name="_captcha" value="false">` +
    `<input type="hidden" name="_next" value="https://www.qbc.rs/${path}?sent=1#inquiry">` +
    `<p class="cform__hp" aria-hidden="true"><label>Leave this empty <input type="text" name="_honey" tabindex="-1" autocomplete="off"></label></p>` +
    `<label class="cform__f"><span class="label">${t.name}</span><input name="name" type="text" required autocomplete="name"></label>` +
    `<label class="cform__f"><span class="label">${t.email}</span><input name="email" type="email" required autocomplete="email"></label>` +
    `<label class="cform__f cform__f--full"><span class="label">${t.msg}</span><textarea name="message" rows="3" required></textarea></label>` +
    `<div class="cform__f--full cform__actions"><button class="btn btn--round btn--solid" type="submit">${t.send}</button><p class="cform__status" data-form-status role="status" aria-live="polite"></p></div>` +
    `<p class="inq__alt label cform__f--full">${t.alt.replace('{BASE}', base)}</p></form></div></section>`;
}

// najcesca pitanja: isti izvor pravi vidljiv tekst i FAQPage strukturisane podatke
function faqHtml(items) {
  return items.map((f, i) =>
    `<details class="faq__item" data-reveal><summary><span class="label mute">${num(i)}</span><span class="faq__q">${esc(f.q)}</span><i aria-hidden="true"></i></summary><div class="faq__a"><p class="body">${esc(f.a)}</p></div></details>`).join('');
}
function faqLd(items) {
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }).replace(/</g, '\\u003c')}</script>`;
}

function galleryFigs(p, lang, depth) {
  const n = (p.gallery || []).length;
  return (p.gallery || []).map((g, i) => {
    const ar = g.w && g.h ? ` style="--ar:${g.w} / ${g.h}"` : '';
    const alt = g.alt || (lang === 'sr' ? `${altOf(p, lang)}, QBCARCHITECTS, prikaz ${i + 1} od ${n}` : `${altOf(p, lang)}, by QBCARCHITECTS, view ${i + 1} of ${n}`);
    // pregled preko celog ekrana: kopija sa znakom (-full), a za stare slike bez nje najveca verzija
    const full = g.full ? `${depth}images/${encFile(g.full)}` : imgUrl(g, depth, 2000);
    const render = `<div class="frame" data-ip${ar}>` + img(g, { root: depth, sizes: '(max-width: 900px) 100vw, 60vw', alt, want: 1600 }) + `</div>`;
    if (!g.plan) return `<figure data-full="${full}">${render}</figure>`;
    // osnova iza rendera: crtez na papiru, pokazivac ga otkriva, dodir ili dugme prebacuje (css .pfig, js initGallery)
    const sr = lang === 'sr';
    const label = (sr && g.plan_label_sr) || g.plan_label || (sr ? 'Osnova' : 'Plan');
    const plan = (sr && g.plan_sr) || g.plan;
    const planFull = plan.full ? `${depth}images/${encFile(plan.full)}` : imgUrl(plan, depth, 2000);
    const planAlt = sr ? `${altOf(p, lang)}, ${label.toLowerCase()}` : `${altOf(p, lang)}, ${label.toLowerCase()}`;
    return `<figure class="pfig" data-full="${full}" data-plan-full="${planFull}" data-plan-alt="${esc(planAlt)}">${render}` +
      `<div class="pfig__plan" aria-hidden="true">${img(plan, { root: depth, sizes: '(max-width: 900px) 100vw, 60vw', alt: '', want: 1600 })}</div>` +
      `<span class="pfig__edge" aria-hidden="true"></span><span class="pfig__cap label">${esc(label)}</span>` +
      `<span class="pfig__tag label" role="group" aria-label="${sr ? 'Prikaz' : 'Show'}">` +
      `<button type="button" data-show="render" aria-pressed="true">Render</button>` +
      `<button type="button" data-show="plan" aria-pressed="false">${esc(label)}</button>` +
      `<button type="button" data-show="zoom" aria-label="${sr ? 'Ceo ekran' : 'Full screen'}">⤢</button></span></figure>`;
  });
}

// galerija: obicna lista slika, ili (kad slika ima part/room) podeljena na delove (npr. Objekat / Enterijer) i prostorije.
// Prva slika dela ili prostorije nosi part/part_sr, room/room_sr; sve do sledeceg naslova pripada njoj. Svaka grupa je svoja mreza,
// pa pravilo "svaka treca slika preko cele sirine" krece ispocetka u svakoj prostoriji (css .pgal__set).
// grupa sa uspravnim slikama: red od 6 kolona. Uzastopne vodoravne idu po dve (neparan broj: prva preko cele sirine),
// uspravne po tri; ostatak se resava parovima, da nijedan red ne ostane nedovrsen. Vraca broj kolona za svaku sliku.
function rowSpans(tall) {
  const out = [];
  for (let a = 0; a < tall.length;) {
    let b = a; while (b < tall.length && tall[b] === tall[a]) b++;
    const n = b - a;
    for (let i = 0; i < n; i++) {
      if (!tall[a]) out.push(n % 2 === 1 && i === 0 ? 6 : 3);
      else if (n === 1) out.push(2);
      else out.push(i < (n % 3 === 1 ? 4 : n % 3 === 2 ? 2 : 0) ? 3 : 2);
    }
    a = b;
  }
  return out;
}
function gallery(p, lang, depth) {
  const figs = galleryFigs(p, lang, depth), items = p.gallery || [], sr = lang === 'sr';
  if (!items.some((g) => g.part || g.room)) return figs.join('');
  const groups = [];
  items.forEach((g, i) => {
    const part = (sr && g.part_sr) || g.part, room = (sr && g.room_sr) || g.room;
    if (!groups.length || part || room) groups.push({ part: part || '', room: room || '', figs: [], tall: [] });
    groups[groups.length - 1].figs.push(figs[i]);
    groups[groups.length - 1].tall.push(!!(g.w && g.h && g.h > g.w));
  });
  let out = '', pi = 0, ri = 0, nav = '';
  groups.forEach((g) => {
    if (g.part) { pi++; nav += `<a href="#part-${pi}" class="pgal__navp">${esc(g.part)}</a>`; }
    if (g.room) { ri++; nav += `<a href="#room-${ri}">${esc(g.room)}</a>`; }
  });
  pi = 0; ri = 0;
  groups.forEach((g) => {
    if (g.part) { pi++; out += `<h2 class="pgal__part display" id="part-${pi}">${esc(g.part)}</h2>`; }
    if (g.room) { ri++; out += `<h3 class="pgal__room label" id="room-${ri}">${esc(g.room)}</h3>`; }
    if (!g.tall.includes(true)) out += `<div class="pgal__set">${g.figs.join('')}</div>`;
    else {
      const spans = rowSpans(g.tall);
      out += `<div class="pgal__set pgal__set--mix">${g.figs.map((f, i) => f.replace('<figure', `<figure data-span="${spans[i]}"${g.tall[i] ? ' data-tall' : ''}${g.tall[i] && spans[i] === 2 && g.figs.length - i === 1 && (i === 0 || !g.tall[i - 1]) ? ' data-center' : ''}`)).join('')}</div>`;
    }
  });
  return `<nav class="pgal__nav label" aria-label="${sr ? 'Sadržaj galerije' : 'Gallery contents'}">${nav}</nav>${out}`;
}

// crtezi uz projekat (osnove po nivoima, preseci): p.drawings = [{title, title_sr, items:[{label, label_sr, image}]}].
// Svaka grupa je red dugmadi i jedna slika; prikaz menja initDrawings u js/site.js. Skriveni kadrovi se ne ucitavaju dok ih niko ne otvori.
function drawingsHtml(p, lang, depth) {
  const sr = lang === 'sr';
  return (p.drawings || []).filter((d) => (d.items || []).length).map((d, gi) => {
    const title = (sr && d.title_sr) || d.title;
    const lab = (it) => (sr && it.label_sr) || it.label;
    const tabs = d.items.map((it, i) => `<button type="button" data-i="${i}" aria-pressed="${i === 0}">${esc(lab(it))}</button>`).join('');
    const figs = d.items.map((it, i) => `<figure class="pdraw__fig"${i ? ' hidden' : ''}>${img((sr && it.image_sr) || it.image, { root: depth, sizes: '(max-width: 900px) 100vw, 80vw', alt: `${altOf(p, lang)}, ${lab(it)}`, want: 1600 })}</figure>`).join('');
    return `<section class="pdraw wrap" data-draw><div class="pdraw__head"><h2 class="label mute">${esc(title)}</h2><div class="pdraw__tabs label" role="group" aria-label="${esc(title)}">${tabs}</div></div><div class="pdraw__stage">${figs}</div></section>`;
  }).join('');
}

// pocetna: primer metoda, osnova prizemlja projekta u Trnavi (p.drawings); bez crteza ostaje samo link
function homeCase(projects, lang, root) {
  const sr = lang === 'sr';
  const p = projects.find((x) => x.slug === 'trnava-25-51-1');
  const it = p && p.drawings && p.drawings[0] && (p.drawings[0].items || [])[0];
  const link = `<p><a class="btn" href="method.html#case"><span>${sr ? 'Pogledajte primer: Trnava' : 'See the example: Trnava'}</span><span class="btn__arrow" aria-hidden="true">→</span></a></p>`;
  if (!it) return link;
  const im = (sr && it.image_sr) || it.image;
  const cap = sr ? 'Centar za događaje, Trnava. Osnova prizemlja nastala iz paterna mesta.' : 'Event Center, Trnava. The ground floor drawn from the patterns of the place.';
  return `<figure class="pdraw__fig home-case">${img(im, { root, sizes: '(max-width: 900px) 100vw, 66vw', alt: cap, want: 1600 })}<figcaption class="label mute">${cap}</figcaption></figure>${link}`;
}

function nextProject(p, projects, lang, depth) {
  if (projects.length < 2) return '';
  const nx = projects[(projects.findIndex((x) => x.slug === p.slug) + 1) % projects.length];
  return `<a class="pnext" data-next href="${nx.slug}.html"><div class="pnext__row"><div class="pnext__text">` +
    `<span class="label mute">${L[lang].next}</span><span class="pnext__title">${esc(nx.title)}</span>` +
    `<span class="btn"><span>${L[lang].view}</span><span class="btn__arrow" aria-hidden="true">→</span></span></div>` +
    `<div class="frame">${img(cover(nx), { root: depth, sizes: '(max-width: 900px) 100vw, 40vw', alt: '', want: 1080 })}</div></div></a>`;
}

// stranica usluge kojoj projekat pripada (veza u podacima projekta)
const topicOf = (p) => (catOf(p) === 'int' ? 'interior-design.html' : /house|villa/i.test(p.type || '') ? 'houses-villas.html' : 'building-permits-serbia.html');
function topicLink(p, landing, lang) {
  const l = landing.find((x) => x.file === topicOf(p));
  return l ? `<div><p class="label mute">${lang === 'sr' ? 'Više o usluzi' : 'About this service'}</p><p><a class="link" href="../${l.file}">${esc(l[lang].nav)}</a></p></div>` : '';
}

// ---------------------------------------------------------------- stranice usluga i vodici (src/landing.json)
const LP = {
  en: { service: 'Services', guide: 'Guide', work: 'Projects', faq: 'Questions', more: 'Read next', src: 'Sources', note: 'General information, December 2026. Rules change and every plot is different, so check your case before you decide.' },
  sr: { service: 'Usluge', guide: 'Vodič', work: 'Projekti', faq: 'Pitanja', more: 'Pročitajte i', src: 'Izvori', note: 'Opšte informacije, decembar 2026. Propisi se menjaju, a svaka parcela je drugačija, pa pre odluke proverite svoj slučaj.' },
};
const lpHead = (k) => `<p class="label mute" data-reveal>${k} /</p>`;
const lpLinks = (files, landing, lang) => `<ul class="lp__links">${files.map((f) => landing.find((x) => x.file === f)).filter(Boolean).map((l) => `<li><a class="btn" href="${l.file}"><span>${esc(l[lang].nav)}</span><span class="btn__arrow" aria-hidden="true">→</span></a></li>`).join('')}</ul>`;
function landingBody(l, landing, projects, lang, root) {
  const c = l[lang], t = LP[lang];
  const cards = (l.projects || []).map((s) => projects.find((p) => p.slug === s)).filter(Boolean);
  return `<section class="sec"><div class="wrap">` + c.sections.map((s) =>
    `<div class="approach__item" data-reveal><h2 class="lp__title h3">${esc(s.h)}</h2><div class="lp__text">${s.p.map((x) => `<p class="body">${esc(x)}</p>`).join('')}` +
    (s.list ? `<ul class="lp__list">${s.list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '') + `</div></div>`).join('') + `</div></section>` +
    (cards.length ? `<section><div class="wrap lp__head">${lpHead(t.work)}</div><div class="wgrid">${worksGrid(cards, lang, '', root)}</div></section>` : '') +
    (c.faq && c.faq.length ? `<section class="sec lp__next"><div class="wrap">${lpHead(t.faq)}<div class="faq lp__faq">${faqHtml(c.faq)}</div></div></section>` : '') +
    `<section class="sec lp__next"><div class="wrap">${lpHead(t.more)}${lpLinks(c.more || [], landing, lang)}` +
    (l.sources ? `<p class="lp__src">${t.src}: ${l.sources.map((s) => `<a class="link" href="${s.url}" target="_blank" rel="noopener">${esc(s[lang])}</a>`).join('; ')}. ${t.note}</p>` : '') + `</div></section>`;
}
// na stranici Usluge: teme i vodici
function guidesHtml(landing, lang) {
  const t = LP[lang], col = (k, title) => `<div>${lpHead(title)}${lpLinks(landing.filter((l) => l.kind === k).map((l) => l.file), landing, lang)}</div>`;
  return `<div class="lp__two">${col('service', lang === 'sr' ? 'Detaljnije' : 'In detail')}${col('guide', lang === 'sr' ? 'Vodiči' : 'Guides')}</div>`;
}

function facts(p, lang) {
  const row = (k, v) => (v ? `<div><p class="label mute">${k}</p><p>${esc(v)}</p></div>` : '');
  const t = L[lang];
  return row(t.year, p.year) + row(t.type, tr(p, 'type', lang)) + row(t.location, tr(p, 'location', lang)) + row(t.area, p.area) + row(t.status, tr(p, 'status', lang)) +
    `<div><p class="label mute">${t.services}</p><ul>${li((p.services || []).map((x) => svcName(x, lang)))}</ul></div>` + row(t.images, p.credit);
}

function prevProject(p, projects, lang) {
  if (projects.length < 2) return '';
  const pv = projects[(projects.findIndex((x) => x.slug === p.slug) - 1 + projects.length) % projects.length];
  return `<a class="label mute pprev" data-prev href="${pv.slug}.html">${L[lang].prev}: ${esc(pv.title)}</a>`;
}

function metaDesc(p, lang = 'en') {
  const text = richtextToText(tr(p, 'description', lang) || '').replace(/\s+/g, ' ').trim() || `${p.title}, ${p.year}`;
  // cele recenice (preko pasusa) do ~158 znakova; ako prva ne staje, secemo na zarezu ili reci
  const sent = text.match(/[^.!?]+[.!?]+(\s|$)/g) || [text];
  let out = '';
  for (const x of sent) { if ((out + x).trim().length > 170) break; out += x; }
  out = out.trim();
  if (out) return out;
  const cut = text.slice(0, 165), comma = cut.lastIndexOf(',');
  return (comma > 50 ? cut.slice(0, comma) : cut.replace(/\s+\S*$/, '')) + '.';
}

// naslov i opis za Google: polje seo ({title, desc}, za srpski sr.seo); bez njega naziv projekta i prve recenice opisa.
// Stanje projekta (status) dodaje se samo, ako staje u 160 znakova, pa opis ne zastari kad se status promeni u adminu.
const seoOf = (p, lang) => (lang === 'sr' ? (p.sr || {}).seo : p.seo) || {};
const seoTitle = (p, lang) => `${seoOf(p, lang).title || p.title} | QBCARCHITECTS`;
function seoDesc(p, lang) {
  const d = seoOf(p, lang).desc;
  if (!d) return metaDesc(p, lang);
  const st = String((lang === 'sr' ? (p.sr || {}).status : p.status) || '').trim(), full = `${d} ${st}.`;
  return st && full.length <= 160 ? full : d;
}

// llms.txt: kratak pregled sajta za AI asistente (engleski, sa vezama na obe jezicke verzije)
function llmsTxt(projects, services, faq, landing) {
  const u = 'https://www.qbc.rs/', flat = (s) => String(s).replace(/\s+/g, ' ').trim();
  return [
    '# QBCARCHITECTS', '',
    '> Architecture and interior design studio in Belgrade, Serbia, founded in 2010 and led by architects Slavoljub Ljubić and Vladica Ljubić. The studio works at every scale, from a single interior to a town plan, and carries a project from concept to building permit documentation and site supervision.', '',
    '- Location: Belgrade, Serbia', '- Languages: English, Serbian', '- Email: office@qbc.rs', '- Phone: +381 63 411 066', '',
    '## Pages', '',
    `- [Work](${u}our-work.html): all projects`, `- [Method](${u}method.html): how a project starts from a pattern study`, `- [Services](${u}services.html): scope of work, process and questions`,
    `- [About](${u}about.html): the studio and its founders`, `- [Contact](${u}contact.html): inquiry form`, `- [Srpska verzija](${u}sr/): the whole site in Serbian`, '',
    '## Topics and guides', '', ...landing.map((l) => `- [${l.en.h1}](${u}${l.file}): ${flat(l.en.desc)} [Srpski](${u}sr/${l.file})`), '',
    '## Services', '', ...services.phases.map((ph) => `- ${flat(ph.title)}: ${flat(ph.text)}`), '',
    '## Projects', '', ...projects.map((p) => `- [${p.title}](${u}work/${p.slug}.html) (${p.year}): ${flat(seoDesc(p, 'en'))} [Srpski](${u}sr/work/${p.slug}.html)`), '',
    '## Questions', '', ...faq.flatMap((f) => [`### ${flat(f.q)}`, '', flat(f.a), '']),
  ].join('\n').trim() + '\n';
}

// strukturisani podaci o studiju: iste cinjenice (usluge, podrucje rada, kontakt) na svakoj stranici.
// Tip je ProfessionalService, jer "Architect" ne postoji na schema.org; jezici idu u contactPoint.
function orgLd(lang, services, image) {
  const catalog = services.phases.map((ph) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: ph.title, description: ph.text } }));
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'ProfessionalService', '@id': 'https://www.qbc.rs/#studio',
    name: 'QBCARCHITECTS', alternateName: 'QBC Architects', url: 'https://www.qbc.rs/', logo: 'https://www.qbc.rs/assets/logo.png', image,
    email: 'office@qbc.rs', telephone: '+38163411066', foundingDate: '2010', slogan: 'Architecture, interiors and visualisation',
    founder: [{ '@type': 'Person', name: 'Slavoljub Ljubić', jobTitle: 'Architect', sameAs: ['https://www.linkedin.com/in/slavoljubic/'] }, { '@type': 'Person', name: 'Vladica Ljubić', jobTitle: 'Architect' }],
    address: { '@type': 'PostalAddress', addressLocality: 'Belgrade', addressCountry: 'RS' },
    areaServed: [{ '@type': 'Country', name: 'Serbia' }, { '@type': 'Country', name: 'Montenegro' }, { '@type': 'Place', name: 'Europe' }],
    contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', email: 'office@qbc.rs', telephone: '+38163411066', availableLanguage: ['en', 'sr'] },
    knowsAbout: ['Architecture', 'Interior design', 'Architectural visualisation', 'Pattern-based design', '3D modeling', 'Feasibility studies', 'Building permits in Serbia'],
    hasOfferCatalog: { '@type': 'OfferCatalog', name: lang === 'sr' ? 'Usluge' : 'Services', itemListElement: catalog },
    sameAs: ['https://www.instagram.com/qbcarchitects/', 'https://www.behance.net/qbcarchitects', 'https://www.pinterest.com/qbcarchitects'] })}</script>`;
}

// ---------------------------------------------------------------- sabloni
// Sabloni i delovi za sr su u podmapama sr/ (nav, footer i stranice); head je zajednicki.
function render(name, src, ctx) {
  const lang = ctx.LANG;
  const dir = lang === 'en' ? '' : lang + '/';
  let html = src[`src/pages/${dir}${name}.html`];
  if (html === undefined) throw new Error(`Nedostaje izvor src/pages/${dir}${name}.html`);
  for (let depth = 0; /\{\{>/.test(html); depth++) {
    if (depth > 4) throw new Error('Previse ugnjezdenih delova');
    html = html.replace(/\{\{>\s*([\w-]+)\s*\}\}/g, (m, part) => {
      const t = src[`src/partials/${part === 'head' ? '' : dir}${part}.html`];
      if (t === undefined) throw new Error(`Nedostaje deo src/partials/${part === 'head' ? '' : dir}${part}.html`);
      return t.replace(/\n$/, '');
    });
  }
  return html.replace(/\{\{\s*(CUR:)?([\w-]+)\s*\}\}/g, (m, cur, key) => {
    if (cur) return ctx.key === key ? ' aria-current="page"' : '';
    if (!(key in ctx)) throw new Error(`Nepoznata oznaka {{${key}}} u sablonu ${name}`);
    return ctx[key];
  });
}

export function validate(data) {
  const errs = [];
  const seen = new Set();
  if (!Array.isArray(data.projects) || !data.projects.length) errs.push('Nema nijednog projekta');
  for (const p of data.projects || []) {
    if (!p.slug || !/^[a-z0-9-]+$/.test(p.slug)) errs.push(`Neispravan slug: ${p.slug}`);
    if (seen.has(p.slug)) errs.push(`Duplirani slug: ${p.slug}`);
    seen.add(p.slug);
    if (!p.title) errs.push(`Projekat ${p.slug} nema naslov`);
    if (!p.hero || !p.hero.file) errs.push(`Projekat ${p.slug} nema glavnu sliku`);
  }
  return errs;
}

// sources: { 'src/pages/index.html': '...', ... }. Opcija all gradi i staticke stranice (about, services, ...).
export function buildSite(data, sources, { all = false } = {}) {
  const errs = validate(data);
  if (errs.length) throw new Error(errs.join('\n'));
  const projects = data.projects;
  const heroProject = projects.find((p) => p.slug === data.hero_slug) || projects[0];
  const ogDefault = ogUrl(heroProject.hero);
  const homeHero = pickHero(projects, heroProject, data.promo_days ?? 21);
  const ASSET_V = fingerprint(sources['css/site.css'], sources['js/site.js']);
  const out = {};
  const faq = JSON.parse(sources['src/faq.json']);
  const landing = JSON.parse(sources['src/landing.json']);

  for (const lang of LANGS) {
    const pre = PRE[lang], t = L[lang];
    const services = JSON.parse(sources[lang === 'en' ? 'src/services.json' : `src/services.${lang}.json`]);
    const site = (file, depth = 0) => {
      // kontekst zajednicki za svaku stranicu: putanje do slika (ROOT) i do stranica istog jezika (BASE), veza na drugi jezik, hreflang
      const own = pre + file, other = (lang === 'en' ? PRE.sr : PRE.en) + file;
      const ROOT = '../'.repeat(depth + (lang === 'en' ? 0 : 1)), BASE = '../'.repeat(depth);
      const u = (l) => 'https://www.qbc.rs/' + (file === 'index.html' ? PRE[l] : PRE[l] + file);
      return {
        LANG: lang, LOCALE: t.locale, ROOT, BASE, OG_IMAGE: ogDefault, LD: '', ORG_LD: orgLd(lang, services, ogDefault), CTA: t.cta, FORM_ACTION, ASSET_V,
        PATH: file === 'index.html' ? pre : own, LANG_URL: rel(own, other),
        HREFLANG: `<link rel="alternate" hreflang="en" href="${u('en')}"><link rel="alternate" hreflang="sr" href="${u('sr')}"><link rel="alternate" hreflang="x-default" href="${u('en')}">`,
        GUIDES: guidesHtml(landing, lang), SERVICES_LIST: servicesList(services), SERVICES_INTRO: esc(services.intro), PHASES: phases(services),
        FAQ_LIST: faqHtml(faq[lang]), INQUIRY: ['contact.html', 'privacy-policy.html'].includes(file) ? '' : inquiryHtml(lang, file === 'index.html' ? pre : own, BASE), COUNT: String(projects.length).padStart(2, '0'),
      };
    };

    const home = lang === 'en'
      ? ['QBCARCHITECTS | Architecture & Interior Design Studio, Belgrade', 'Belgrade architecture and interior design studio since 2010. Every project starts from the place and the people, from concept to permits and supervision.']
      : ['QBCARCHITECTS | Arhitektonski studio i dizajn enterijera, Beograd', 'Arhitektonski studio iz Beograda od 2010. Projekat počinje od mesta i ljudi, a vodimo ga od idejnog rešenja do građevinske dozvole i nadzora.'];
    out[`${pre}index.html`] = render('index', sources, {
      ...site('index.html'), key: 'home', TITLE: home[0], DESC: home[1],
      // ime sajta u Google rezultatima
      LD: ldScript({ '@context': 'https://schema.org', '@type': 'WebSite', '@id': 'https://www.qbc.rs/#website', name: 'QBCARCHITECTS', alternateName: ['QBC Architects', 'qbc.rs'], url: 'https://www.qbc.rs/', inLanguage: ['en', 'sr'], publisher: { '@id': 'https://www.qbc.rs/#studio' } }),
      HERO_IMG: heroPicker(projects, homeHero, data.promo_days ?? 21, lang === 'en' ? '' : '../', lang),
      HERO_CREDIT: heroCredit(homeHero, ''),
      HOME_CASE: homeCase(projects, lang, lang === 'en' ? '' : '../'),
      HOME_WORKS: worksGrid(projects.slice(0, data.home_count ?? 4), lang, '', lang === 'en' ? '' : '../'),
      HOME_REEL: worksReel(projects.slice(0, data.home_count ?? 6), lang, '', lang === 'en' ? '' : '../'),
      HOME_COUNT: num((data.home_count ?? 6) - 1),
    });
    const ow = lang === 'en'
      ? ['Portfolio | Architecture and Interior Projects by QBCARCHITECTS', 'Selected architecture and interior projects by QBCARCHITECTS, an architecture studio from Belgrade, in Serbia and abroad.']
      : ['Portfolio | Projekti arhitekture i enterijera, QBCARCHITECTS', 'Izabrani projekti arhitekture i enterijera studija QBCARCHITECTS iz Beograda, u Srbiji i inostranstvu.'];
    out[`${pre}our-work.html`] = render('our-work', sources, {
      ...site('our-work.html'), key: 'works', TITLE: ow[0], DESC: ow[1], LD: ldScript(crumbs(lang, [[L[lang].work, 'our-work.html']])),
      WORKS_GRID: worksGrid(projects, lang, '', lang === 'en' ? '' : '../'), WORKS_INDEX: worksIndex(projects, lang, '', lang === 'en' ? '' : '../'),
    });
    for (const p of projects) {
      const depth = lang === 'en' ? '../' : '../../';
      out[`${pre}work/${p.slug}.html`] = render('work', sources, {
        ...site(`work/${p.slug}.html`, 1), key: 'works',
        TITLE: esc(seoTitle(p, lang)),
        DESC: esc(seoDesc(p, lang)), OG_IMAGE: ogUrl(p.hero), LD: projectLd(p, lang),
        TITLE_TEXT: esc(p.title), YEAR: esc(p.year), FACTS: facts(p, lang) + topicLink(p, landing, lang),
        LOC_YEAR: esc([tr(p, 'location', lang), p.year].filter(Boolean).join(', ')),
        HERO_IMG: img(p.hero, { root: depth, sizes: '100vw', alt: altOf(p, lang), eager: true, want: 2000 }) + annotHtml(p),
        GAL_CLASS: p.dark ? ' pgal--dark' : '', DESCRIPTION: cleanRich(tr(p, 'description', lang)), GALLERY: gallery(p, lang, depth), DRAWINGS: drawingsHtml(p, lang, depth),
        NEXT: nextProject(p, projects, lang, depth), PREV: prevProject(p, projects, lang),
      });
    }
    for (const l of landing) {
      const c = l[lang], hp = projects.find((p) => p.slug === l.hero) || heroProject, root = lang === 'en' ? '' : '../';
      const trail = [[LP[lang].service, 'services.html'], [c.nav, l.file]];
      out[`${pre}${l.file}`] = render('landing', sources, {
        ...site(l.file), key: 'services', TITLE: esc(c.title), DESC: esc(c.desc), OG_IMAGE: ogUrl(hp.hero),
        LD: ldScript([crumbs(lang, trail), l.kind === 'guide'
          ? { '@context': 'https://schema.org', '@type': 'Article', headline: c.h1, description: c.desc, image: ogUrl(hp.hero), inLanguage: lang, datePublished: l.date, dateModified: l.date,
              mainEntityOfPage: `https://www.qbc.rs/${pre}${l.file}`, author: { '@type': 'Organization', name: 'QBCARCHITECTS', url: 'https://www.qbc.rs/' }, publisher: { '@id': 'https://www.qbc.rs/#studio' } }
          : { '@context': 'https://schema.org', '@type': 'Service', name: c.h1, description: c.desc, url: `https://www.qbc.rs/${pre}${l.file}`, areaServed: ['Serbia', 'Montenegro'], provider: { '@id': 'https://www.qbc.rs/#studio' } }]),
        LP_LABEL: LP[lang][l.kind], LP_H1: esc(c.h1), LP_LEAD: esc(c.lead), LP_IMG: img(cover(hp), { root, sizes: '100vw', alt: altOf(hp, lang), eager: true, want: 1600 }),
        LP_BODY: landingBody(l, landing, projects, lang, root),
      });
    }
    if (all) {
      for (const pg of STATIC_PAGES) {
        out[`${pre}${pg.out}`] = render(pg.src, sources, {
          ...site(pg.out), key: pg.key, TITLE: esc(pg[lang][0]), DESC: esc(pg[lang][1]),
          LD: (pg.crumb ? ldScript(crumbs(lang, [[pg.crumb[lang], pg.out]])) : '') + (pg.key === 'services' ? faqLd(faq[lang]) : ''),
        });
      }
    }
  }
  if (all) {
    out[NOT_FOUND.out] = render(NOT_FOUND.src, sources, {
      LANG: 'en', LOCALE: 'en_US', ROOT: '/', BASE: '/', OG_IMAGE: ogDefault, ASSET_V, LD: '', ORG_LD: orgLd('en', JSON.parse(sources['src/services.json']), ogDefault), CTA: L.en.cta,
      INQUIRY: '', PATH: '404.html', LANG_URL: '/sr/', HREFLANG: '', key: 'none', TITLE: esc(NOT_FOUND.title), DESC: esc(NOT_FOUND.desc),
    });
  }
  // preimenovan projekat (p.old_slugs): stara adresa preusmerava na novu
  for (const p of projects) for (const old of p.old_slugs || []) for (const pre of ['', 'sr/']) {
    out[`${pre}work/${old}.html`] = `<!doctype html>\n<html lang="${pre ? 'sr' : 'en'}"><head><meta charset="utf-8"><meta name="robots" content="noindex">` +
      `<meta http-equiv="refresh" content="0; url=${p.slug}.html"><link rel="canonical" href="https://www.qbc.rs/${pre}work/${p.slug}.html">` +
      `<title>QBCARCHITECTS</title></head><body><a href="${p.slug}.html">${esc(p.title)}</a></body></html>\n`;
  }
  out['sitemap.xml'] = sitemap(projects, landing);
  out['llms.txt'] = llmsTxt(projects, JSON.parse(sources['src/services.json']), faq.en, landing);
  out['robots.txt'] = 'User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: https://www.qbc.rs/sitemap.xml\n';
  // TITLE/DESC za dinamicke stranice su vec bezbedni tekstovi bez navodnika; escape radi svejedno
  for (const k of Object.keys(out)) out[k] = out[k].replace(/<title>([^<]*)<\/title>/, (m, t) => `<title>${t.includes('&amp;') ? t : esc(t)}</title>`);
  return out;
}
