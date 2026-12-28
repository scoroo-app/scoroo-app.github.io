// Génère le site de Scoroo à partir du modèle src/index.template.html et des règles de l'appli
// (src/rules.json, exportées depuis le dépôt de l'appli par « flutter test tool/site/rules_dump_test.dart ») :
//
//   node src/build_site.mjs        (Node 18 ou plus)
//
// Écrit, à la racine de ce dépôt (publiée par GitHub Pages) :
// - index.html (français) et <langue>/index.html : la page d'accueil, textes déjà écrits dans
//   le HTML (les moteurs de recherche et les aperçus de liens les lisent sans JavaScript), titre et
//   description de la langue, liens hreflang entre les langues, balises de partage (Open Graph, X),
//   données structurées (appli, site, FAQ) ;
// - une page par jeu et par langue : règles et comptage des points (jeux/<jeu>/, en/games/<jeu>/,
//   es/juegos/…, de/spiele/…, it/giochi/…) ;
// - sitemap.xml (avec les pages des autres langues) et robots.txt ;
// - llms.txt et llms-full.txt : l'appli résumée en anglais pour les assistants d'IA.
//
// Domaine : SITE_URL ci-dessous (à changer si le site passe sur un nom de domaine à lui).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOPICS, TOPIC_TEXTS, GAME_FAQ, DARTS_FREE } from './topics.mjs';

const SITE_URL = 'https://scoroo.app';
const SRC = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(SRC, '..');
const TEMPLATE = fs.readFileSync(path.join(SRC, 'index.template.html'), 'utf8');
const RULES = JSON.parse(fs.readFileSync(path.join(SRC, 'rules.json'), 'utf8'));

// Données de la page (constantes entre « // <data> » et « // </data> » du modèle).
const dataSrc = TEMPLATE.match(/\/\/ <data>[^\n]*\n([\s\S]*?)\/\/ <\/data>/)[1];
const { PLAY, APPLE, LANGS, GAMES, FAMILIES, I18N, APPLE_LOGO, PLAY_LOGO, gameCard, offersHtml } = new Function(
  `${dataSrc}\nreturn { PLAY, APPLE, LANGS, GAMES, FAMILIES, I18N, APPLE_LOGO, PLAY_LOGO, gameCard, offersHtml };`,
)();

const LOCALES = { fr: 'fr_FR', en: 'en_US', es: 'es_ES', de: 'de_DE', it: 'it_IT' };
const LANG_NAMES = { fr: 'Français', en: 'English', es: 'Español', de: 'Deutsch', it: 'Italiano' };
const GAMES_DIR = { fr: 'jeux', en: 'games', es: 'juegos', de: 'spiele', it: 'giochi' };

// Textes des pages des jeux.
const S = {
  fr: {
    h1: '{game} : règles et comptage des points',
    how2: '{game} avec Scoroo',
    meta: '{game} : règles et calcul des points expliqués simplement. {tagline}. Comptez vos parties gratuitement avec Scoroo.',
    intro: 'Voici les règles telles que Scoroo les applique. Pendant la partie, saisissez chaque manche : l’appli additionne, applique les primes et les pénalités, et désigne le gagnant.',
    how: 'Compter les points avec Scoroo',
    steps: [
      ['edit_note', 'Saisissez chaque manche', 'Quelques appuis sur le téléphone, sans papier ni calcul.'],
      ['calculate', 'Scoroo fait les calculs', 'Le barème ci-dessous est appliqué tout seul.'],
      ['emoji_events', 'Classement et statistiques', 'Le gagnant, les records et l’historique de chaque joueur.'],
    ],
    rules: 'Les règles',
    cta: 'Comptez votre prochaine partie avec Scoroo',
    others: 'Les autres jeux de Scoroo',
    shot: 'Capture d’écran de Scoroo',
  },
  en: {
    h1: '{game}: rules and how to keep score',
    how2: '{game} with Scoroo',
    meta: '{game} rules and scoring, explained simply. {tagline}. Keep score for free with Scoroo.',
    intro: 'Here are the rules as Scoroo applies them. During the game, enter each round: the app adds up, applies bonuses and penalties, and declares the winner.',
    how: 'Keeping score with Scoroo',
    steps: [
      ['edit_note', 'Enter each round', 'A few taps on your phone, no paper, no maths.'],
      ['calculate', 'Scoroo does the maths', 'The scoring below is applied automatically.'],
      ['emoji_events', 'Rankings and stats', 'The winner, records and every player’s history.'],
    ],
    rules: 'The rules',
    cta: 'Keep score of your next game with Scoroo',
    others: 'More games in Scoroo',
    shot: 'Scoroo screenshot',
  },
  es: {
    h1: '{game}: reglas y cómo contar los puntos',
    how2: '{game} con Scoroo',
    meta: '{game}: reglas y puntuación explicadas de forma sencilla. {tagline}. Cuenta los puntos gratis con Scoroo.',
    intro: 'Estas son las reglas tal como las aplica Scoroo. Durante la partida, anota cada ronda: la app suma, aplica primas y penalizaciones y designa al ganador.',
    how: 'Contar los puntos con Scoroo',
    steps: [
      ['edit_note', 'Anota cada ronda', 'Unos toques en el móvil, sin papel ni cálculos.'],
      ['calculate', 'Scoroo hace las cuentas', 'La puntuación de abajo se aplica sola.'],
      ['emoji_events', 'Clasificación y estadísticas', 'El ganador, los récords y el historial de cada jugador.'],
    ],
    rules: 'Las reglas',
    cta: 'Cuenta tu próxima partida con Scoroo',
    others: 'Otros juegos de Scoroo',
    shot: 'Captura de pantalla de Scoroo',
  },
  de: {
    h1: '{game}: Regeln und Punktezählung',
    how2: '{game} mit Scoroo',
    meta: '{game}: Regeln und Punktezählung einfach erklärt. {tagline}. Punkte kostenlos zählen mit Scoroo.',
    intro: 'Hier sind die Regeln, so wie Scoroo sie anwendet. Während des Spiels gibst du jede Runde ein: Die App rechnet zusammen, wendet Boni und Strafen an und kürt den Sieger.',
    how: 'Punkte zählen mit Scoroo',
    steps: [
      ['edit_note', 'Jede Runde eingeben', 'Ein paar Tipps auf dem Handy, ohne Papier und Rechnen.'],
      ['calculate', 'Scoroo rechnet', 'Die Wertung unten wird automatisch angewendet.'],
      ['emoji_events', 'Rangliste und Statistiken', 'Der Sieger, Rekorde und der Verlauf jedes Spielers.'],
    ],
    rules: 'Die Regeln',
    cta: 'Zähle dein nächstes Spiel mit Scoroo',
    others: 'Weitere Spiele in Scoroo',
    shot: 'Screenshot von Scoroo',
  },
  it: {
    h1: '{game}: regole e come contare i punti',
    how2: '{game} con Scoroo',
    meta: '{game}: regole e punteggio spiegati in modo semplice. {tagline}. Conta i punti gratis con Scoroo.',
    intro: 'Ecco le regole così come le applica Scoroo. Durante la partita, inserisci ogni mano: l’app somma, applica premi e penalità e proclama il vincitore.',
    how: 'Contare i punti con Scoroo',
    steps: [
      ['edit_note', 'Inserisci ogni mano', 'Pochi tocchi sul telefono, senza carta né calcoli.'],
      ['calculate', 'Scoroo fa i conti', 'Il punteggio qui sotto viene applicato da solo.'],
      ['emoji_events', 'Classifica e statistiche', 'Il vincitore, i record e lo storico di ogni giocatore.'],
    ],
    rules: 'Le regole',
    cta: 'Conta la tua prossima partita con Scoroo',
    others: 'Altri giochi di Scoroo',
    shot: 'Schermata di Scoroo',
  },
};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const fmt = (s, vars) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
const ld = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

// Adresses (relatives à la racine du site, '' = la racine).
const homePath = (lang) => (lang === 'fr' ? '' : `${lang}/`);
const gamePages = GAMES.filter((g) => g.page && RULES.fr[g.page]);
const gamePath = (lang, id) => `${homePath(lang)}${GAMES_DIR[lang]}/${slug(RULES[lang][id].label)}/`;
const topicPath = (lang, k) => `${homePath(lang)}${TOPIC_TEXTS[lang][k].slug}/`;
const baseOf = (p) => '../'.repeat(p.split('/').length - 1);
/** Lien relatif d'une page à une autre (adresses de dossiers, '' = la racine). */
function rel(from, to) {
  const a = from.split('/').filter(Boolean);
  const b = to.split('/').filter(Boolean);
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return '../'.repeat(a.length - i) + b.slice(i).map((x) => x + '/').join('') || './';
}
const abs = (p) => `${SITE_URL}/${p}`;
/** Joueurs et durée de chaque jeu, tirés de sa fiche (première variante des règles). */
function metaOf(lang) {
  return Object.fromEntries(gamePages.map((g) => {
    const f = RULES[lang][g.page].variants[0]?.facts;
    return [g.page, f ? [f.players, f.duration] : null];
  }));
}

function storesHtml(t) {
  const play = `<a class="store" href="${PLAY}">${PLAY_LOGO}<span><small>${esc(t.storeGet)}</small>Google Play</span></a>`;
  const apple = `<a class="store" href="${APPLE}">${APPLE_LOGO}<span><small>${esc(t.storeApple)}</small>App Store</span></a>`;
  return play + apple;
}

/** Balises communes du <head> : titre, description, adresse canonique, langues, partage. */
function headHtml({ lang, title, description, pathOf, current, type = 'website' }) {
  const t = I18N[lang];
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}">`,
    `<link rel="canonical" href="${abs(current)}">`,
    ...LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${abs(pathOf(l))}">`),
    `<link rel="alternate" hreflang="x-default" href="${abs(pathOf('en'))}">`,
    '<meta name="theme-color" content="#0b3a6e">',
    `<meta property="og:type" content="${type}">`,
    '<meta property="og:site_name" content="Scoroo">',
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:url" content="${abs(current)}">`,
    `<meta property="og:image" content="${abs(`img/og_${lang}.jpg`)}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${esc(t.title)}">`,
    `<meta property="og:locale" content="${LOCALES[lang]}">`,
    ...LANGS.filter((l) => l !== lang).map((l) => `<meta property="og:locale:alternate" content="${LOCALES[l]}">`),
    '<meta name="twitter:card" content="summary_large_image">',
  ].join('\n');
}

const SOCIALS = ['https://www.instagram.com/scoroo_app/', 'https://www.tiktok.com/@scoroo_app', 'https://www.youtube.com/@Scoroo-app'];
const EMAIL = 'scoroo.app@gmail.com';
const DOWNLOAD = `${SITE_URL}/download/`;
// Prix de la version complète (1.4.0) : au mois, à l'année (7 jours d'essai gratuit), à vie.
const MONTH_PRICE = '0.99';
const YEAR_PRICE = '7.99';
const LIFE_PRICE = '14.99';

/** Données structurées de la page d'accueil : l'éditeur, l'appli, le site et la FAQ. */
function homeLd(lang) {
  const t = I18N[lang];
  // Fonctions de l'appli dans la langue de la page : les jeux, puis les fonctions et la montre.
  const featureList = [
    ...GAMES.map((g) => t.g[g.id][0]),
    ...t.tiles.more.map((x) => x[1]),
    ...t.watchPoints.map((x) => x[1]),
  ];
  return ld({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#org`,
        name: 'Scoroo',
        url: `${SITE_URL}/`,
        logo: abs('img/logo.png'),
        email: EMAIL,
        sameAs: SOCIALS,
      },
      {
        '@type': 'MobileApplication',
        '@id': `${SITE_URL}/#app`,
        name: 'Scoroo',
        description: t.description,
        url: abs(homePath(lang)),
        image: abs('img/logo.png'),
        screenshot: ['v2_vitrine', 'v2_flechettes', 'v2_skullking', 'v2_tv', 'v2_montre'].map((s) => abs(`img/${lang}_${s}.webp`)),
        operatingSystem: 'Android, iOS, iPadOS, Wear OS, watchOS',
        applicationCategory: 'UtilitiesApplication',
        applicationSubCategory: 'Score keeper',
        inLanguage: LANGS,
        featureList,
        offers: [
          { '@type': 'Offer', name: t.freeTitle, price: '0', priceCurrency: 'EUR' },
          ...[[MONTH_PRICE, 'P1M', 0], [YEAR_PRICE, 'P1Y', 1]].map(([price, billingDuration, i]) => ({
            '@type': 'Offer', name: `${t.fullTitle} (${t.offers[i][0]})`, price, priceCurrency: 'EUR',
            priceSpecification: { '@type': 'UnitPriceSpecification', price, priceCurrency: 'EUR', billingDuration },
          })),
          { '@type': 'Offer', name: `${t.fullTitle} (${t.offers[2][0]})`, price: LIFE_PRICE, priceCurrency: 'EUR' },
        ],
        installUrl: [PLAY, APPLE],
        downloadUrl: DOWNLOAD,
        publisher: { '@id': `${SITE_URL}/#org` },
        author: { '@id': `${SITE_URL}/#org` },
        sameAs: [PLAY, APPLE, ...SOCIALS],
      },
      { '@type': 'WebSite', '@id': `${SITE_URL}/#site`, name: 'Scoroo', url: `${SITE_URL}/`, inLanguage: lang, publisher: { '@id': `${SITE_URL}/#org` } },
      {
        '@type': 'VideoObject',
        name: `Scoroo · ${t.heroTitle.replace(/<[^>]+>/g, ' ').replace(/ +/g, ' ').trim()}`,
        description: t.heroLead,
        thumbnailUrl: abs(`video/scoroo_${lang}.webp`),
        contentUrl: abs(`video/scoroo_${lang}.mp4`),
        uploadDate: '2026-12-24T09:00:00+01:00',
        duration: 'PT30S',
        inLanguage: lang,
        publisher: { '@id': `${SITE_URL}/#org` },
      },
      {
        '@type': 'FAQPage',
        inLanguage: lang,
        mainEntity: t.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
    ],
  });
}

/** Liens vers les pages thématiques : « En savoir plus » d'une section, et liste du pied de page. */
function topicLinks(html, lang, current) {
  const tt = TOPIC_TEXTS[lang];
  const link = (k) => rel(current, topicPath(lang, k));
  return html
    .replace(/<!--TOPIC:(\w+)-->/g, (_, k) => `<a class="topic" href="${link(k)}">${esc(tt[k].name)}<span class="ms">arrow_forward</span></a>`)
    .replace('<!--TOPICS-->', Object.keys(TOPICS).map((k) => `<a href="${link(k)}">${esc(tt[k].name)}</a>`).join(''));
}

/** Questions et réponses visibles, et leurs données structurées. */
const faqHtml = (faq) => faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
const faqLd = (faq, lang) => ({ '@type': 'FAQPage', inLanguage: lang, mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

/** Remplit la page d'accueil comme le fait render() dans le navigateur (même HTML). */
function fillHome(html, lang, base) {
  const t = I18N[lang];
  const pages = Object.fromEntries(gamePages.map((g) => [g.page, rel(homePath(lang), gamePath(lang, g.page))]));
  const fillTag = (attr, value) => {
    const re = new RegExp(`(<(\\w+)\\b[^>]*?\\s${attr}(?=[\\s=>])(?:="([^"]*)")?[^>]*>)</\\2>`, 'g');
    html = html.replace(re, (m, open, tag, key) => open + value(key) + `</${tag}>`);
  };
  fillTag('data-i18n', (k) => esc(t[k]));
  fillTag('data-i18n-html', (k) => t[k]);
  fillTag('data-stores', () => storesHtml(t));
  fillTag('data-tabs', () => t.tvTabs.map((x, i) => `<button type="button" data-tab="${i}"${i === 0 ? ' class="on"' : ''}>${esc(x)}</button>`).join(''));
  fillTag('data-points', (k) => (t.points?.[k] || t[k + 'Points']).map(([icon, title, text]) =>
    `<li><span class="ms">${icon}</span><div><b>${esc(title)}</b><span>${esc(text)}</span></div></li>`).join(''));
  fillTag('data-steps', (k) => t.steps[k].map(([title, text]) => `<div class="step"><h3>${esc(title)}</h3><p>${esc(text)}</p></div>`).join(''));
  fillTag('data-chips', (k) => t.chips[k].map(([icon, label]) => `<span><span class="ms">${icon}</span>${esc(label)}</span>`).join(''));
  fillTag('data-tiles', (k) => t.tiles[k].map(([icon, title, text]) =>
    `<div class="tile"><span class="ms">${icon}</span><h3>${esc(title)}</h3><p>${esc(text)}</p></div>`).join(''));
  fillTag('data-list', (k) => t.list[k].map((x) => `<li><span class="ms">check_circle</span><span>${esc(x)}</span></li>`).join(''));
  fillTag('data-offers', () => offersHtml(t));
  html = topicLinks(html, lang, homePath(lang));
  fillTag('data-faq', () => t.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join(''));
  const meta = metaOf(lang);
  html = html.replace('<div class="games" id="games"></div>', '<div class="games" id="games">' +
    GAMES.map((g) => gameCard(g, t, lang, base, pages[g.page], meta[g.page])).join('') + '</div>');
  const famLabel = { all: t.famAll, cards: t.famCards, board: t.famBoard, skill: t.famSkill, custom: t.famCustom };
  html = html.replace('<div class="fams" id="fams" role="tablist"></div>', '<div class="fams" id="fams" role="tablist">' +
    ['all', ...FAMILIES].map((f) => `<button type="button" role="tab" data-fam="${f}" aria-selected="${f === 'all'}"${f === 'all' ? ' class="on"' : ''}>${esc(famLabel[f])}<b>${GAMES.filter((g) => f === 'all' || g.fam === f).length}</b></button>`).join('') + '</div>');
  // Captures : adresse et texte de remplacement.
  html = html.replace(/<img data-shot="([^"]+)"([^>]*?) alt=""/g, (m, shot, rest) =>
    `<img src="${base}img/${lang}_${shot}.webp" data-shot="${shot}"${rest} alt="${esc(S[lang].shot)}"`);
  html = html.replace(/<img data-gshot="([^"]+)"([^>]*?) alt=""/g, (m, page, rest) =>
    `<img src="${base}img/games/${lang}_${page}.webp" data-gshot="${page}"${rest} alt="${esc(S[lang].shot)} : ${esc(RULES[lang][page]?.label || '')}"`);
  html = html.replace('<video data-video', `<video data-video poster="${base}video/scoroo_${lang}.webp" src="${base}video/scoroo_${lang}.mp4"`);
  html = html.replace(`<option value="${lang}">`, `<option value="${lang}" selected>`);
  html = html.replace('const PAGES = /*PAGES*/{};', `const PAGES = ${JSON.stringify(pages)};`);
  html = html.replace('const META = /*META*/{};', `const META = ${JSON.stringify(meta)};`);
  return html;
}

function buildHome(lang) {
  const t = I18N[lang];
  const current = homePath(lang);
  const base = baseOf(current);
  let html = TEMPLATE.replace(/<!--\n  MODÈLE[\s\S]*?pages des jeux et sitemap\)\. __LANG__, __BASE__ et <!--HEAD--> y sont remplacés\.\n/,
    '<!--\n  Fichier généré par node src/build_site.mjs à partir de src/index.template.html : modifier le modèle.\n');
  html = html.replaceAll('__LANG__', lang).replaceAll('__BASE__', base);
  html = html.replace('<!--HEAD-->', headHtml({ lang, title: t.title, description: t.description, pathOf: homePath, current }) + '\n' + homeLd(lang));
  return fillHome(html, lang, base);
}

// Feuille de style du modèle, reprise par les pages des jeux.
const STYLE = TEMPLATE.match(/<style>([\s\S]*?)<\/style>/)[1];
const FONTS = TEMPLATE.match(/<link rel="preconnect"[\s\S]*?Material\+Symbols[^\n]*\n/)[0];
const FOOTER = TEMPLATE.match(/<footer>[\s\S]*?<\/footer>/)[0];
const GAME_STYLE = `
  .ghero { background: radial-gradient(900px 420px at 90% -20%, color-mix(in srgb, var(--c) 70%, #2b5fa0) 0%, transparent 60%), linear-gradient(160deg, var(--navy) 0%, var(--navy-2) 100%);
    color: #fff; padding: 40px 0 44px; position: relative; overflow: hidden; }
  .ghero::before { content: ''; position: absolute; inset: 0; opacity: .08; background-image: radial-gradient(circle at 1px 1px, #fff 1.4px, transparent 0); background-size: 26px 26px; }
  .ghero .wrap { max-width: 1060px; position: relative; display: grid; grid-template-columns: 1fr auto; gap: 48px; align-items: center; }
  .article { max-width: 860px; position: relative; }
  .gphone { width: 250px; border-radius: 34px; padding: 9px; background: #0d1626; box-shadow: 0 40px 70px -30px rgba(0,0,0,.6), 0 0 0 1px rgba(255,255,255,.08) inset;
    transform: rotate(3deg); margin: 10px 8px 0 0; }
  .gphone img { border-radius: 26px; width: 100%; height: auto; }
  @media (max-width: 860px) { .ghero .wrap { grid-template-columns: 1fr; } .gphone { width: 220px; margin: 8px auto 0; transform: rotate(2deg); } }
  .gpills { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 18px; }
  .gpills > span { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 999px; font-weight: 600; font-size: 14.5px;
    background: rgba(255,255,255,.12); border: 1px solid rgba(255,255,255,.18); }
  .gpills .ms { font-size: 18px; color: color-mix(in srgb, var(--c) 45%, white); }
  .gfeat { display: grid; grid-template-columns: 1.1fr 1fr; gap: 36px; align-items: start; }
  @media (max-width: 760px) { .gfeat { grid-template-columns: 1fr; gap: 10px; } }
  .gfeat .lead { margin-top: 10px; color: var(--ink); }
  .gfeat .tags { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
  .gfeat .tags span { font-size: 14px; font-weight: 700; background: color-mix(in srgb, var(--c) 12%, white); border-radius: 999px; padding: 5px 12px;
    color: color-mix(in srgb, var(--c) 70%, var(--ink)); }
  .gfeat .points { margin-top: 4px; }
  .crumbs { font-size: 14px; color: rgba(255,255,255,.7); display: flex; flex-wrap: wrap; gap: 6px; }
  .crumbs a { color: inherit; }
  .gic { width: 76px; height: 76px; border-radius: 22px; margin-top: 26px; box-shadow: 0 14px 30px -12px rgba(0,0,0,.55); background: #fff; }
  .ghero h1 { font-size: clamp(32px, 5.4vw, 52px); font-weight: 800; letter-spacing: -0.03em; margin-top: 16px; }
  .ghero .lead { color: rgba(255,255,255,.84); }
  .ghero .stores { margin-bottom: 0; }
  .article { padding-top: 8px; }
  .how { display: grid; grid-template-columns: 1fr auto; gap: 40px; align-items: center; }
  .how .phone { position: static; width: 240px; transform: rotate(2deg); }
  @media (max-width: 760px) { .how { grid-template-columns: 1fr; } .how .phone { width: 210px; margin: 0 auto; } }
  .article h2 { font-size: clamp(26px, 3.8vw, 36px); margin: 52px 0 8px; }
  .article .how h2 { margin-top: 0; }
  .rule { background: var(--card); border: 1px solid var(--line); border-left: 4px solid var(--c); border-radius: 16px; padding: 16px 20px; margin-top: 12px; }
  .rule h3, .rule h4 { font-family: var(--display); letter-spacing: -0.02em; line-height: 1.08; margin: 0; font-size: 19px; font-weight: 700; }
  .rule p { margin: 6px 0 0; font-size: 16.5px; }
  .rule figure { margin: 12px 0 4px; text-align: center; }
  .rule figure img { display: block; max-width: 100%; height: auto; margin: 0 auto; border-radius: 14px; }
  .rule figcaption { margin-top: 8px; font-size: 14px; font-weight: 600; color: var(--muted); }
  .rule ul { margin: 8px 0 0; padding-left: 20px; font-size: 16.5px; }
  .rule li { margin-top: 4px; }
  .rule li::marker { color: var(--c); }
  .facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px 16px; margin: 4px 0 18px; padding: 14px 16px; border-radius: 16px; background: var(--card); border: 1px solid color-mix(in srgb, var(--c, #888) 30%, transparent); }
  .facts > span { display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 15.5px; }
  .facts .ms { color: var(--c, #555); font-size: 22px; }
  .facts p { grid-column: 1 / -1; display: flex; align-items: center; gap: 8px; margin: 2px 0 0; padding-top: 10px; border-top: 1px solid color-mix(in srgb, var(--c, #888) 20%, transparent); color: var(--muted); font-size: 15px; }
  .facts .lvl { display: inline-flex; align-items: flex-end; gap: 2px; height: 18px; width: 22px; justify-content: center; }
  .facts .lvl b { width: 5px; border-radius: 2px; background: color-mix(in srgb, var(--c, #888) 25%, transparent); }
  .facts .lvl b:nth-child(1) { height: 8px; } .facts .lvl b:nth-child(2) { height: 13px; } .facts .lvl b:nth-child(3) { height: 18px; }
  .facts .lvl b.on { background: var(--c, #555); }
  .rule .tip { margin-top: 12px; padding: 10px 14px; border-radius: 12px; background: color-mix(in srgb, #ffb534 14%, transparent); font-size: 15.5px; }
  .variant { font-size: 23px; margin: 34px 0 4px; color: color-mix(in srgb, var(--c) 70%, var(--ink)); }
  .others { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 22px; }
  .others a { display: inline-flex; align-items: center; gap: 9px; padding: 6px 14px 6px 6px; border-radius: 999px; background: var(--card); border: 1px solid var(--line);
    text-decoration: none; color: var(--ink); font-weight: 600; }
  .others img { width: 30px; height: 30px; border-radius: 9px; }
  .others a:hover { border-color: var(--c); }
  .others .ms { color: var(--c); font-size: 20px; }
`;

function buildGame(lang, g) {
  const t = I18N[lang];
  const s = S[lang];
  const rules = RULES[lang][g.page];
  const current = gamePath(lang, g.page);
  const base = baseOf(current);
  const home = rel(current, homePath(lang));
  const label = rules.label;
  const h1 = fmt(s.h1, { game: label });
  const description = fmt(s.meta, { game: label, tagline: rules.tagline.replace(/\.$/, '') });
  const card = t.g[g.id];
  const f0 = rules.variants[0]?.facts;
  const pills = f0 ? `<div class="gpills"><span><span class="ms">group</span>${esc(f0.players)}</span><span><span class="ms">schedule</span>${esc(f0.duration)}</span><span><span class="ms">cake</span>${esc(f0.age)}</span></div>` : '';
  const several = rules.variants.length > 1;
  const body = (text) => esc(text).replace(/\n/g, '<br>');
  // Fiche du jeu (joueurs, durée, difficulté, âge, matériel), en tête de chaque variante.
  const facts = (f) => !f ? '' : `<div class="facts">` +
    `<span><span class="ms">group</span>${esc(f.players)}</span>` +
    `<span><span class="ms">schedule</span>${esc(f.duration)}</span>` +
    `<span><i class="lvl">${[1, 2, 3].map((i) => `<b${i <= f.level ? ' class="on"' : ''}></b>`).join('')}</i>${esc(f.levelLabel)}</span>` +
    `<span><span class="ms">cake</span>${esc(f.age)}</span>` +
    `<p><span class="ms">inventory_2</span>${esc(f.equipment)}</p></div>`;
  const sections = rules.variants.map((v) =>
    (several ? `<h3 class="variant">${esc(v.title)}</h3>` : '') + facts(v.facts) +
    v.sections.map((x) => {
      const h = several ? 'h4' : 'h3';
      // Dessin de l'appli (cartes, table, dés, cible…), légende en texte.
      const figure = x.figure
        ? `<figure><img src="${base}${x.figure}" alt="${esc(x.caption || x.title)}" loading="lazy">${x.caption ? `<figcaption>${esc(x.caption)}</figcaption>` : ''}</figure>`
        : '';
      const text = x.body ? `<p>${body(x.body)}</p>` : '';
      const list = x.points?.length ? `<ul>${x.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : '';
      const tip = x.tip ? `<p class="tip">💡 ${esc(x.tip)}</p>` : '';
      return `<div class="rule"><${h}>${esc(x.title)}</${h}>${figure}${text}${list}${tip}</div>`;
    }).join('')).join('');
  const others = gamePages.filter((o) => o.page !== g.page).map((o) =>
    `<a href="${rel(current, gamePath(lang, o.page))}" style="--c:${o.c}"><img src="${base}tv/icons/${o.page}.png" alt="" width="30" height="30" loading="lazy">${esc(RULES[lang][o.page].label)}</a>`).join('');
  const options = LANGS.map((l) => `<option value="${l}" data-href="${rel(current, gamePath(l, g.page))}"${l === lang ? ' selected' : ''}>${LANG_NAMES[l]}</option>`).join('');
  const faq = !f0 ? [] : GAME_FAQ[lang].map(([q, a], i) => {
    const vars = { game: label, how: card[1], players: f0.players, duration: f0.duration, age: f0.age.charAt(0).toLowerCase() + f0.age.slice(1), equipment: f0.equipment };
    return [fmt(q, vars), i === 2 && g.page === 'darts' ? DARTS_FREE[lang] : fmt(a, vars)];
  });
  const pageLd = ld({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage', '@id': abs(current), url: abs(current), name: h1, description, inLanguage: lang,
        primaryImageOfPage: abs(`img/games/${lang}_${g.page}.webp`),
        about: { '@type': 'Game', name: label },
        mentions: { '@type': 'MobileApplication', '@id': `${SITE_URL}/#app`, name: 'Scoroo', operatingSystem: 'Android, iOS', applicationCategory: 'UtilitiesApplication', installUrl: [PLAY, APPLE], offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' } },
        isPartOf: { '@id': `${SITE_URL}/#site` },
      },
      ...(faq.length ? [faqLd(faq, lang)] : []),
    ],
  });
  const crumbs = ld({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Scoroo', item: abs(homePath(lang)) },
      { '@type': 'ListItem', position: 2, name: t.navGames, item: abs(homePath(lang)) + '#jeux' },
      { '@type': 'ListItem', position: 3, name: label, item: abs(current) },
    ],
  });
  const footer = topicLinks(FOOTER, lang, current).replaceAll('__BASE__', base)
    .replace(/(<(\w+)\b[^>]*?\sdata-i18n="([^"]*)"[^>]*>)<\/\2>/g, (m, open, tag, k) => open + esc(t[k]) + `</${tag}>`);
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<!-- Fichier généré par node src/build_site.mjs (règles : src/rules.json) : ne pas modifier. -->
${headHtml({ lang, title: `${h1} · Scoroo`, description, pathOf: (l) => gamePath(l, g.page), current, type: 'article' })}
${crumbs}
${pageLd}
<link rel="icon" href="${base}img/logo.png">
${FONTS}<style>${STYLE}${GAME_STYLE}</style>
</head>
<body style="--c:${g.c}">
<header class="top">
  <div class="wrap">
    <a class="brand" href="${home}"><img src="${base}img/logo.png" alt="Scoroo"><span>Scoroo</span></a>
    <nav class="nav">
      <a href="${home}#jeux">${esc(t.navGames)}</a>
      <a href="${home}#montre">${esc(t.navWatch)}</a>
      <a href="${home}#creer">${esc(t.navCreate)}</a>
      <a href="${home}#tournois">${esc(t.navCups)}</a>
      <a href="${home}#prix">${esc(t.navPrice)}</a>
    </nav>
    <select class="lang" id="lang" aria-label="Language">${options}</select>
  </div>
</header>
<main>
<section class="ghero">
  <div class="wrap" style="display: block; padding-bottom: 0"><nav class="crumbs" aria-label="breadcrumb"><a href="${home}">Scoroo</a><span>›</span><a href="${home}#jeux">${esc(t.navGames)}</a><span>›</span><span>${esc(label)}</span></nav></div>
  <div class="wrap">
    <div>
    <img class="gic" src="${base}tv/icons/${g.page}.png" alt="" width="76" height="76">
    <h1>${esc(h1)}</h1>
    <p class="lead">${esc(rules.tagline.replace(/\.$/, ''))}. ${esc(s.intro)}</p>
    ${pills}
    <div class="stores" data-stores>${storesHtml(t)}</div>
    </div>
    <div class="gphone"><img src="${base}img/games/${lang}_${g.page}.webp" alt="${esc(s.shot)} : ${esc(label)}" width="540" height="1169"></div>
  </div>
</section>
<section style="padding-top: 56px">
  <div class="wrap article">
    <h2 style="margin-top: 0">${esc(fmt(s.how2, { game: label }))}</h2>
    <div class="gfeat">
      <div>
        <p class="lead">${esc(card[1])}</p>
        <div class="tags">${card[2].map((x) => `<span>${esc(x)}</span>`).join('')}</div>
      </div>
      <ul class="points">${s.steps.map(([icon, title, text]) => `<li><span class="ms">${icon}</span><div><b>${esc(title)}</b><span>${esc(text)}</span></div></li>`).join('')}</ul>
    </div>
    <h2>${esc(s.rules)}</h2>
    ${sections}
    ${faq.length ? `<h2>${esc(TOPIC_TEXTS[lang].faq)}</h2>\n    <div>${faqHtml(faq)}</div>` : ''}
  </div>
</section>
<section style="padding-top: 0">
  <div class="wrap">
    <div class="cta">
      <h2>${esc(s.cta)}</h2>
      <p class="lead" style="color: rgba(255,255,255,.8); margin-left: auto; margin-right: auto">${esc(t.ctaLead)}</p>
      <div class="stores" data-stores>${storesHtml(t)}</div>
    </div>
  </div>
</section>
<section style="padding-top: 0">
  <div class="wrap">
    <h2 style="font-size: clamp(24px, 3.4vw, 32px)">${esc(s.others)}</h2>
    <div class="others">${others}</div>
  </div>
</section>
</main>
${footer}
<script>
  // Boutons des stores : celui du téléphone d'abord. Langue : page du même jeu dans l'autre langue.
  const ua = navigator.userAgent || '';
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) document.querySelectorAll('[data-stores]').forEach((el) => el.prepend(el.lastElementChild));
  const select = document.getElementById('lang');
  select.addEventListener('change', () => {
    try { localStorage.setItem('scoroo-lang', select.value); } catch (e) {}
    location.href = select.selectedOptions[0].dataset.href;
  });
</script>
</body>
</html>
`;
}

/** Page d'un sujet (montre, tournois, télé, création d'un jeu) : questions que les gens posent vraiment. */
function buildTopic(lang, k) {
  const t = I18N[lang];
  const tt = TOPIC_TEXTS[lang];
  const x = tt[k];
  const topic = TOPICS[k];
  const current = topicPath(lang, k);
  const base = baseOf(current);
  const home = rel(current, homePath(lang));
  const options = LANGS.map((l) => `<option value="${l}" data-href="${rel(current, topicPath(l, k))}"${l === lang ? ' selected' : ''}>${LANG_NAMES[l]}</option>`).join('');
  const shot = `${base}img/${lang}_${topic.img}.webp`;
  const points = (t.points[topic.points] || t[topic.points + 'Points']).map(([icon, title, text]) =>
    `<li><span class="ms">${icon}</span><div><b>${esc(title)}</b><span>${esc(text)}</span></div></li>`).join('');
  const footer = topicLinks(FOOTER, lang, current).replaceAll('__BASE__', base)
    .replace(/(<(\w+)\b[^>]*?\sdata-i18n="([^"]*)"[^>]*>)<\/\2>/g, (m, open, tag, key) => open + esc(t[key]) + `</${tag}>`);
  const games = gamePages.map((o) =>
    `<a href="${rel(current, gamePath(lang, o.page))}" style="--c:${o.c}"><img src="${base}tv/icons/${o.page}.png" alt="" width="30" height="30" loading="lazy">${esc(RULES[lang][o.page].label)}</a>`).join('');
  const data = ld({
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebPage', '@id': abs(current), url: abs(current), name: x.h1, description: x.description, inLanguage: lang,
        primaryImageOfPage: abs(`img/${lang}_${topic.img}.webp`), isPartOf: { '@id': `${SITE_URL}/#site` },
        about: { '@type': 'MobileApplication', '@id': `${SITE_URL}/#app`, name: 'Scoroo', operatingSystem: 'Android, iOS, iPadOS, Wear OS, watchOS', applicationCategory: 'UtilitiesApplication', installUrl: [PLAY, APPLE], offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' } } },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Scoroo', item: abs(homePath(lang)) },
        { '@type': 'ListItem', position: 2, name: x.name, item: abs(current) }] },
      faqLd(x.faq, lang),
    ],
  });
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<!-- Fichier généré par node src/build_site.mjs (textes : src/topics.mjs) : ne pas modifier. -->
${headHtml({ lang, title: x.title, description: x.description, pathOf: (l) => topicPath(l, k), current, type: 'article' })}
${data}
<link rel="icon" href="${base}img/logo.png">
${FONTS}<style>${STYLE}${GAME_STYLE}
  .tphone { width: 270px; border-radius: 26px; overflow: hidden; box-shadow: 0 40px 70px -30px rgba(0,0,0,.6); }
  .tphone img, .twide img { display: block; width: 100%; height: auto; }
  .twide { width: 520px; max-width: 100%; border-radius: 16px; overflow: hidden; border: 9px solid #050608; }
  @media (max-width: 860px) { .tphone, .twide { margin: 8px auto 0; } }
</style>
</head>
<body style="--c:${topic.color}">
<header class="top">
  <div class="wrap">
    <a class="brand" href="${home}"><img src="${base}img/logo.png" alt="Scoroo"><span>Scoroo</span></a>
    <nav class="nav">
      <a href="${home}#jeux">${esc(t.navGames)}</a>
      ${Object.keys(TOPICS).filter((o) => o !== k).map((o) => `<a href="${rel(current, topicPath(lang, o))}">${esc({ watch: t.navWatch, cups: t.navCups, tv: t.navTv, create: t.navCreate }[o])}</a>`).join('\n      ')}
      <a href="${home}#prix">${esc(t.navPrice)}</a>
    </nav>
    <select class="lang" id="lang" aria-label="Language">${options}</select>
  </div>
</header>
<main>
<section class="ghero">
  <div class="wrap" style="display: block; padding-bottom: 20px"><nav class="crumbs" aria-label="breadcrumb"><a href="${home}">Scoroo</a><span>›</span><span>${esc(x.name)}</span></nav></div>
  <div class="wrap">
    <div>
    <h1>${esc(x.h1)}</h1>
    <p class="lead">${esc(x.lead)}</p>
    <div class="stores" data-stores>${storesHtml(t)}</div>
    </div>
    <div class="${topic.wide ? 'twide' : 'tphone'}"><img src="${shot}" alt="${esc(S[lang].shot)} : ${esc(x.name)}"></div>
  </div>
</section>
<section style="padding-top: 56px">
  <div class="wrap article">
    <h2 style="margin-top: 0">${esc(tt.features)}</h2>
    <ul class="points">${points}</ul>
    ${k === 'watch' ? `<p class="watchcompat">${esc(t.watchCompat)}</p>` : ''}
    <h2>${esc(tt.faq)}</h2>
    <div>${faqHtml(x.faq).replaceAll('<details>', '<details open>')}</div>
  </div>
</section>
<section style="padding-top: 0">
  <div class="wrap">
    <h2 style="font-size: clamp(24px, 3.4vw, 32px)">${esc(t.gamesTitle)}</h2>
    <div class="others">${games}</div>
  </div>
</section>
</main>
${footer}
<script>
  const select = document.getElementById('lang');
  select.addEventListener('change', () => {
    try { localStorage.setItem('scoroo-lang', select.value); } catch (e) {}
    location.href = select.selectedOptions[0].dataset.href;
  });
</script>
</body>
</html>
`;
}

// Date de dernière modification : celle du sitemap précédent tant que la page n'a pas changé.
const today = new Date().toISOString().slice(0, 10);
const oldMap = fs.existsSync(path.join(OUT, 'sitemap.xml')) ? fs.readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8') : '';
const oldDates = Object.fromEntries([...oldMap.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map((m) => [m[1], m[2]]));
const oldPages = {};
for (const loc of Object.keys(oldDates)) {
  const p = loc.slice(SITE_URL.length + 1);
  const file = path.join(OUT, p, p === '' || p.endsWith('/') ? 'index.html' : '');
  if (fs.existsSync(file)) oldPages[p] = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
}
const modified = (p, html) => (oldPages[p] !== undefined && (html === undefined || oldPages[p] === html.replace(/\r\n/g, '\n')) && oldDates[abs(p)]) || today;

function write(rel, content) {
  const file = path.join(OUT, rel, rel.endsWith('.xml') || rel.endsWith('.txt') ? '' : 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

// Pages des jeux d'une génération précédente (un nom de jeu peut changer) : effacées avant.
for (const lang of LANGS) {
  const dir = path.join(OUT, homePath(lang), GAMES_DIR[lang]);
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true });
}

const urls = [];
for (const lang of LANGS) {
  const homeHtml = buildHome(lang);
  write(homePath(lang), homeHtml);
  urls.push({ loc: homePath(lang), html: homeHtml, alts: homePath, priority: lang === 'fr' ? '1.0' : '0.9' });
  for (const k of Object.keys(TOPICS)) {
    const html = buildTopic(lang, k);
    write(topicPath(lang, k), html);
    urls.push({ loc: topicPath(lang, k), html, alts: (l) => topicPath(l, k), priority: '0.8' });
  }
  for (const g of gamePages) {
    const html = buildGame(lang, g);
    write(gamePath(lang, g.page), html);
    urls.push({ loc: gamePath(lang, g.page), html, alts: (l) => gamePath(l, g.page), priority: '0.7' });
  }
}
// Anciennes adresses de pages de jeux (nom changé) : page qui renvoie vers la nouvelle.
const MOVED = [['en', 'dice-game', 'yams']];
for (const [lang, old, page] of MOVED) {
  const to = abs(gamePath(lang, page));
  write(`${homePath(lang)}${GAMES_DIR[lang]}/${old}/`, `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>Scoroo</title><link rel="canonical" href="${to}"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${to}"></head><body><a href="${to}">${to}</a></body></html>\n`);
}
// Pas de page download/ ici : elle renvoie les téléphones vers les stores, Google la signalerait
// comme « Page avec redirection ».
urls.push({ loc: 'exemple/', priority: '0.3' });
urls.push({ loc: 'privacy.html', priority: '0.2' });

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.map((u) => `  <url>
    <loc>${abs(u.loc)}</loc>
    <lastmod>${modified(u.loc, u.html)}</lastmod>
    <priority>${u.priority}</priority>
${u.alts ? [...LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${abs(u.alts(l))}"/>`),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(u.alts('en'))}"/>`].join('\n') + '\n' : ''}  </url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), sitemap);
// Robots des moteurs de recherche et des assistants d'IA : tout est permis sauf la page du Chromecast et
// les sources. Un robot qui a son propre groupe ne lit plus celui de « * » : chacun reprend donc les
// mêmes exclusions.
const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'anthropic-ai',
  'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot', 'Applebot-Extended', 'Bingbot', 'Googlebot', 'CCBot', 'meta-externalagent'];
const RULES_TXT = 'Allow: /\n# Page affichée par le Chromecast et sources du site, sans intérêt dans les résultats.\nDisallow: /tv/\nDisallow: /src/\n# Pictogrammes des jeux, affichés dans les pages.\nAllow: /tv/icons/\n';
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *
${RULES_TXT}
# Assistants d'IA et moteurs de recherche, bienvenus (résumé du site pour eux : /llms.txt).
${AI_BOTS.map((b) => `User-agent: ${b}`).join('\n')}
${RULES_TXT}
User-agent: Google-adstxt
Disallow:

Sitemap: ${SITE_URL}/sitemap.xml
`);

// llms.txt (format https://llmstxt.org) et llms-full.txt : l'appli décrite en anglais, faits vérifiables
// et liens, pour les assistants d'IA (ChatGPT, Claude, Perplexity, Gemini…). Tirés des mêmes données
// que les pages (jeux, règles, FAQ) ; les autres faits viennent du CLAUDE.md de l'appli.
const PLAYERS = {
  belote: '4 players in 2 teams', rami: '2 to 6 players', yams: '1 to 8 players', skyjo: '2 to 8 players',
  flip7: '2 to 18 players', skullKing: '2 to 8 players (9 with the expansion)', papayoo: '3 to 8 players', timesUp: '4 to 20 players in teams', sevenWonders: '2 to 8 players',
  wondersDuel: '2 players', akropolis: '2 to 4 players', molkky: '2 to 20 players or teams', darts: '1 to 12 players',
  qwixx: '2 to 5 players', dwarfKing: '3 to 5 players', phase10: '2 to 6 players', harmonies: '1 to 4 players', barbu: '3 to 8 players',
};
// Autres noms sous lesquels on cherche ces jeux.
const ALIASES = { yams: 'Yahtzee, Yams', belote: 'Coinche, Contrée', rami: 'Rami', molkky: 'Molkky' };
const en = I18N.en;
const enGames = gamePages.map((g) => ({ g, rules: RULES.en[g.page] }));
const factsMd = `## Key facts

- What it is: a score keeper (score pad) app for card games, dice games, board games, darts and Mölkky. It applies each game's scoring rules, adds up the rounds and shows the winner, rankings and statistics.
- Platforms: Android phones and tablets (Google Play, package com.scoroo.app), iPhone and iPad (App Store, id6826124200), Wear OS 3 or later smartwatches, Apple Watch Series 4 or later (watchOS 10 or later).
- Download: ${DOWNLOAD} (redirects to the right store) · Google Play: ${PLAY} · App Store: ${APPLE}
- Languages: English, French, Spanish, German, Italian.
- Price: free to download and to keep score in every game, with ads (at most one interstitial ad every 20 minutes, between games). Full version, no ads: subscription at €${MONTH_PRICE} per month or €${YEAR_PRICE} per year (7-day free trial), or one-time lifetime purchase of €${LIFE_PRICE}. A rewarded video unlocks the full version for 30 minutes once a day.
- Privacy: works offline and without an account; games are stored on the phone. An optional profile (first name, no password) is used for friends, live shared games and sync.
- Developer: Scoroo, an independent developer based in Saint-Égrève, France. Contact: ${EMAIL}.
- Social: ${SOCIALS.join(' · ')}
`;
const gamesMd = `## Supported games

Each game has its real scoring rules and a dedicated way to enter points. Rules pages:

${enGames.map(({ g, rules }) => `- [${rules.label}](${abs(gamePath('en', g.page))})${ALIASES[g.page] ? ` (also known as ${ALIASES[g.page]})` : ''}: ${rules.tagline.replace(/\.$/, '')}. ${PLAYERS[g.page] ? PLAYERS[g.page].charAt(0).toUpperCase() + PLAYERS[g.page].slice(1) + '.' : ''}`.trim()).join('\n')}
- Custom: any other game, 1 to 25 players, by rounds, as a + / − counter or on a score sheet (also over several rounds), with teams. Ready-made templates such as pétanque, Wizard, Dutch and Rummikub.
- Your own games: create a game with its name, logo, colour, players (up to 25), scoring rules (end score, elimination, life points, bids, single winner, bonuses), score sheet categories (with tiers and majorities) and rules text; share it with a QR code or a link. Friends play shared games for free.
`;
const featuresMd = `## Main features

- Game-specific entry: keypad that adds up ("12 + 8 + 5"), tap the cards in Skyjo, Flip 7, Papayoo, Phase 10 and Five Crowns, tick everyone's Qwixx sheet on screen, count the board in Harmonies, tap the dartboard for darts, tap the fallen pins on the Mölkky pyramid, table view with the dealer for Belote, Tarot and Rummy.
- Darts: 101, 301, 501, 701 (double out, optional double in) and High score (free); Cricket (with Cut-Throat), Killer, Shanghai, Conquest, Around the Clock, Halve-It and Golf (full version). Up to 12 players, checkout suggestions, darts stats (average, 180s, doubles, best checkout).
- Skyjo with the optional expansion; Flip 7 with the Vengeance option (13, ÷2, negative cards) and brutal mode; Skull King with classic or Rascal scoring, advanced cards and the expansion; Belote and Coinche (contrée) with announcements, no-trump and all-trump; 7 Wonders with Leaders, Cities, Armada and Edifice; 7 Wonders Duel with Pantheon and Agora.
- Phase 10 with 1 to 10 phases; Harmonies with sides A and B, Nature's Spirits and the Crescendo expansion; Barbu with adjustable contracts, values and doubles.
- Game series: each rematch is added to the series, with its standings after every game and a final podium, shared with friends (free).
- Online play (free): friends added with a QR code or friend code, live shared games on several phones, invitations as notifications, shared tournaments.
- Backup and sync (free): link the profile to a Google or Apple account and games, players, created games and settings sync across devices, including between Android and iPhone with a Google account. Export and import of a backup file.
- Statistics: win rate, streaks, head-to-head, Elo curve per game, play time, activity calendar, records, game-specific stats (detailed stats in the full version).
- More than 80 achievements (free), score chart, timers and time limits, home screen widget (Android and iPhone), free seasonal themes, five colour themes (full version), voice announcements, and memories: games with a note or a photo of the table (full version).
- Tournaments (full version): knockout with seeds, consolation and third place, groups then bracket, Swiss rounds, mixed teams (mêlée), rotating tables for Tarot; several tables at once, timers, live sharing.
- TV mode (full version): big scoreboard on the TV with Chromecast, AirPlay or a cable (HDMI, Miracast): standings, last rounds, dartboard, full score sheets, podium, tournament tables.
- Phone and tablet layouts, portrait and landscape.
`;
const watchMd = `## Smartwatch app (Wear OS and Apple Watch, free)

- Sports: tennis, padel, badminton, table tennis, pétanque and cornhole, scored on the watch with one tap per point on your half of the screen.
- Rules: games, sets, tie-breaks, super tie-break, advantage or golden point (and the padel star point), badminton to 21, 15 or 11 points, table tennis to 11 or 21 points, pétanque to 13 (or 11, 15) points with 1 to 6 players per team.
- Singles and doubles: in doubles the watch shows who serves, who receives and who plays on the left or right.
- Favourite matches: set up on the phone (players, sport, format), started with one tap on the watch, and shareable with friends. One favourite match is free; unlimited favourite matches come with the full version.
- Watch-to-watch invitations: friends playing the match get an invitation on their watch and follow the score live, phones left in the bag (watch on 4G or Wi-Fi).
- Every match is sent to the phone's history, statistics and achievements.
- Apple Watch: the session can be saved as a workout in Apple Health if the user chooses.
`;
const priceMd = `## Free vs full version

Free: ${en.list.free.join('; ')}.

Full version (€${MONTH_PRICE} per month, €${YEAR_PRICE} per year with a 7-day free trial, or €${LIFE_PRICE} one time, for life): ${en.list.full.join('; ')}.
`;
const pagesMd = `## Pages

- [Home page (English)](${abs(homePath('en'))}): ${en.description}
- Home page in other languages: ${LANGS.filter((l) => l !== 'en').map((l) => `[${LANG_NAMES[l]}](${abs(homePath(l))})`).join(', ')}
${Object.keys(TOPICS).map((k) => `- [${TOPIC_TEXTS.en[k].name}](${abs(topicPath('en', k))}): ${TOPIC_TEXTS.en[k].description}`).join('\n')}
- [Download](${DOWNLOAD})
- [Privacy policy and terms of use](${abs('privacy.html')})
- [Full details for AI assistants](${abs('llms-full.txt')})
`;
const llms = `# Scoroo

> Scoroo is a free score keeper app for Android and iPhone that counts the points of card, dice, board and darts games (Tarot, Belote, Skyjo, Papayoo, Yahtzee, Skull King, 7 Wonders, Mölkky, darts…), lets you create your own games, and scores tennis, padel, badminton, table tennis, pétanque and cornhole on Wear OS and Apple Watch.

${factsMd}
${gamesMd}
${watchMd}
${featuresMd}
${priceMd}
${pagesMd}`;
fs.writeFileSync(path.join(OUT, 'llms.txt'), llms);

const rulesMd = enGames.map(({ rules }) => `### ${rules.label}\n\n${rules.tagline}\n\n` + rules.variants.map((v) =>
  (rules.variants.length > 1 ? `#### ${v.title}\n\n` : '') + v.sections.map((s) => `- **${s.title}**: ${[s.body, ...(s.points || []), s.tip || ''].filter(Boolean).join(' ').replace(/\n+/g, ' ')}`).join('\n')).join('\n\n')).join('\n\n');
const faqMd = en.faq.map(([q, a]) => `### ${q}\n\n${a}`).join('\n\n');
const fr = I18N.fr;
fs.writeFileSync(path.join(OUT, 'llms-full.txt'), `${llms}
## Scoring rules of each game (as applied by Scoroo)

${rulesMd}

## Frequently asked questions

${faqMd}

## Résumé en français

${fr.description} ${fr.heroLead} Disponible sur Android, iPhone et iPad, avec une appli pour montres Wear OS et Apple Watch (tennis, padel, badminton, ping-pong, pétanque, cornhole). Gratuit ; version complète à 0,99 € par mois, 7,99 € par an avec 7 jours d’essai gratuit, ou 14,99 € une seule fois, à vie. Site : ${abs('')}, téléchargement : ${DOWNLOAD}.

Jeux : ${GAMES.map((g) => fr.g[g.id][0]).join(', ')}.
`);
console.log(`${urls.length} pages, sitemap.xml, robots.txt, llms.txt et llms-full.txt écrits dans ${OUT}`);
