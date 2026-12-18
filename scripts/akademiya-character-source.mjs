// Gera a fonte estruturada de um personagem a partir da página pública do Akademiya.
// Uso: node scripts/akademiya-character-source.mjs <characterId> <PastaEmSourceAssets>
// Escreve source-assets/wuwa/characters/<Pasta>/<slug>.akademiya.json, lido por import-wuwa.mjs.
import { access, mkdir, readdir, writeFile } from 'node:fs/promises';
import { pageRecords } from './read-akademiya.mjs';

const [characterId, folder] = process.argv.slice(2);
if (!/^\d+$/.test(characterId || '') || !folder || /[\\/]|\.\./.test(folder))
  throw Error('Uso: node scripts/akademiya-character-source.mjs <characterId> <Pasta>');
const url = `https://wuwa.akademiya.app/en/characters/${characterId}`;
const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
if (!response.ok) throw Error(`HTTP ${response.status}: ${url}`);
const row = pageRecords(await response.text(), 'characterId').find(r => String(r.characterId) === characterId);
if (!row?.ascension?.levels || !row.skills) throw Error(`Dados incompletos: ${url}`);
if (row.beta) throw Error(`${row.name} está marcado como beta no Akademiya`);

const add = (totals, item) => {
  const entry = totals.get(item.name) || { name: item.name, count: 0, itemId: item.itemId, rarity: item.rarity };
  entry.count += item.quantity;
  totals.set(item.name, entry);
};
const costItems = node => Array.isArray(node) ? node.flatMap(costItems)
  : node && typeof node === 'object' ? (node.itemId && node.name && node.quantity ? [node] : Object.values(node).flatMap(costItems)) : [];

const levels = [...row.ascension.levels].sort((a, b) => a.maxLevel - b.maxLevel);
const ascTotals = new Map();
for (const level of levels) for (const item of level.cost) add(ascTotals, item);
// Habilidades + nós de atributo da árvore, como nos totais "Total Forte Materials" dos guias.
const forteTotals = new Map();
for (const item of costItems(row.skills)) add(forteTotals, item);
const statNodes = node => !node || typeof node !== 'object' ? [] : Object.values(node).flatMap(child =>
  child && typeof child === 'object' ? [...(child.type === 'stat' && child.skill ? [child.skill] : []), ...statNodes(child.nodes)] : []);
for (const skill of statNodes(row.skillTree)) for (const item of skill.cost || []) add(forteTotals, item);

const shell = 'Shell Credit';
const strip = ({ name, count }) => ({ name, count });
const byRarity = rows => [...rows].sort((a, b) => a.rarity - b.rarity);
const ascRows = [...ascTotals.values()];
const enemy = byRarity(ascRows.filter(r => forteTotals.has(r.name) && r.name !== shell));
const flower = ascRows.filter(r => r.rarity === 1 && !forteTotals.has(r.name));
const boss = ascRows.filter(r => r.name !== shell && r.rarity > 1 && !forteTotals.has(r.name));
const forteRest = [...forteTotals.values()].filter(r => r.name !== shell && !enemy.some(e => e.name === r.name));
const weekly = forteRest.filter(r => String(r.itemId).startsWith('414'));
const forgery = byRarity(forteRest.filter(r => !weekly.includes(r)));
if (enemy.length !== 4 || flower.length !== 1 || boss.length !== 1 || weekly.length !== 1 || forgery.length !== 4 || !ascTotals.has(shell) || !forteTotals.has(shell))
  throw Error(`Estrutura inesperada de materiais: ${row.name}`);

const name = row.name;
const slug = name.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const result = {
  name,
  characterId: row.characterId,
  source: url,
  consultedAt: new Date().toISOString().slice(0, 10),
  element: row.element?.text,
  weapon: row.weapon?.text,
  rarity: row.rarity,
  ascension: [...enemy, boss[0], flower[0], ascTotals.get(shell)].map(strip),
  forte: [...enemy.map(e => forteTotals.get(e.name)), ...forgery, weekly[0], forteTotals.get(shell)].map(strip),
  ranks: levels.filter(level => level.cost.length).map(level => level.cost.map(item => ({ name: item.name, count: item.quantity }))),
};
const dir = `source-assets/wuwa/characters/${folder}`;
await mkdir(dir, { recursive: true });
await writeFile(`${dir}/${slug}.akademiya.json`, JSON.stringify(result, null, 2) + '\n');
if (!(await readdir(dir)).some(f => /\.(webp|png)$/i.test(f))) {
  const image = await fetch(`https://static.nanoka.cc/assets/ww/${row.assets.gacha || row.assets.image}`, { signal: AbortSignal.timeout(30000) });
  if (!image.ok || !image.headers.get('content-type')?.startsWith('image/')) throw Error(`Retrato indisponível: ${name}`);
  const target = `${dir}/${folder.replaceAll(' ', '_')}_Pile.webp`;
  try { await access(target); } catch { await writeFile(target, Buffer.from(await image.arrayBuffer())); }
}
console.log(`${name}: ${dir}/${slug}.akademiya.json`);
