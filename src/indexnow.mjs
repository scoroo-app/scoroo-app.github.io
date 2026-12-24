// Prévient Bing (dont se servent aussi ChatGPT et Copilot), Yandex, Seznam et les autres moteurs du protocole
// IndexNow que des pages ont changé. À lancer une fois le site en ligne :
//
//   node src/indexnow.mjs           pages modifiées aujourd'hui (d'après sitemap.xml)
//   node src/indexnow.mjs --all     toutes les pages
//
// Seules les adresses publiques du sitemap sont envoyées. La clé est publique par principe (fichier à la racine).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KEY = 'f202134f1dac979b19c440b4b1a219d8';
const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const today = new Date().toISOString().slice(0, 10);
const map = fs.readFileSync(path.join(SITE, 'sitemap.xml'), 'utf8');
const urls = [...map.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)]
  .filter((m) => process.argv.includes('--all') || m[2] === today).map((m) => m[1]);
if (!urls.length) { console.log('Aucune page modifiée aujourd\'hui'); process.exit(0); }
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: 'scoroo.app', key: KEY, keyLocation: `https://scoroo.app/${KEY}.txt`, urlList: urls }),
});
console.log(urls.length + ' pages envoyées : ' + res.status + ' ' + (await res.text()));
