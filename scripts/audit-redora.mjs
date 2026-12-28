import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));

function flatten(obj, prefix = '', out = new Map()) {
  if (Array.isArray(obj)) {
    obj.forEach((v, i) => flatten(v, `${prefix}[${i}]`, out));
    return out;
  }
  if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      const next = prefix ? `${prefix}.${k}` : k;
      flatten(v, next, out);
    }
    return out;
  }
  out.set(prefix, obj);
  return out;
}

const errors = [];

// 1. i18n dictionary parity check
const ar = flatten(readJson('src/locales/ar.json'));
const en = flatten(readJson('src/locales/en.json'));

for (const k of en.keys()) {
  if (!ar.has(k)) errors.push(`Missing AR key: ${k}`);
}
for (const k of ar.keys()) {
  if (!en.has(k)) errors.push(`Missing EN key: ${k}`);
}
for (const [k, v] of ar.entries()) {
  if (typeof v === 'string' && !v.trim()) errors.push(`Empty AR value: ${k}`);
}
for (const [k, v] of en.entries()) {
  if (typeof v === 'string' && !v.trim()) errors.push(`Empty EN value: ${k}`);
}

// 2. Egypt administrative divisions check
const govs = readJson('src/data/egyptGovernorates.json');
const centers = readJson('src/data/egyptCenters.json');
const localities = readJson('src/data/egyptLocalities.json');

const govIds = new Set();
for (const g of govs) {
  if (govIds.has(g.id)) errors.push(`Duplicate governorate ID: ${g.id}`);
  govIds.add(g.id);
  if (!g.name_ar?.trim() || !g.name_en?.trim() || typeof g.lat !== 'number' || typeof g.lng !== 'number') {
    errors.push(`Incomplete governorate record: ${JSON.stringify(g)}`);
  }
}

const centerIds = new Set();
let orphanCenters = 0;
for (const c of centers) {
  if (centerIds.has(c.id)) errors.push(`Duplicate center ID: ${c.id}`);
  centerIds.add(c.id);
  if (!govIds.has(c.governorate_id)) orphanCenters++;
  if (!c.name_ar?.trim() || !c.name_en?.trim()) {
    errors.push(`Incomplete center record: ${JSON.stringify(c)}`);
  }
}

const locIds = new Set();
let orphanLocalities = 0;
for (const tuple of localities) {
  const [id, govId, centerId, nameAr] = tuple;
  if (locIds.has(id)) errors.push(`Duplicate locality ID: ${id}`);
  locIds.add(id);
  if (!govIds.has(govId) || !centerIds.has(centerId)) orphanLocalities++;
  if (!nameAr || !String(nameAr).trim()) errors.push(`Empty locality name_ar for id=${id}`);
}

if (govs.length !== 27) errors.push(`Expected 27 governorates, got ${govs.length}`);
if (orphanCenters > 0) errors.push(`Found ${orphanCenters} orphan centers`);
if (orphanLocalities > 0) errors.push(`Found ${orphanLocalities} orphan localities`);

// Check Belqas example under Dakahlia
const belqas = centers.find((c) => c.code === 'EG1208');
const dakahlia = belqas ? govs.find((g) => g.id === belqas.governorate_id) : null;
if (!belqas || !dakahlia || dakahlia.code !== 'EG12') {
  errors.push('Belqas (EG1208) is not correctly linked under Dakahlia (EG12)');
}

// 3. Contact details exact verification
const contactSrc = fs.readFileSync(path.join(root, 'src/components/ContactSection.tsx'), 'utf8');
const requiredSnippets = [
  'tel:+201064315604',
  '01064315604',
  'https://www.instagram.com/reda_74h?fqnt=bXdteWhzbjI4am5i',
  'https://www.facebook.com/share/1CpLE5HFZR/',
  'rel="noopener noreferrer"',
];
for (const snippet of requiredSnippets) {
  if (!contactSrc.includes(snippet)) errors.push(`ContactSection missing required snippet: ${snippet}`);
}

console.log(JSON.stringify({
  i18n: { arKeys: ar.size, enKeys: en.size, parityOk: ar.size === en.size && errors.filter((e) => e.includes('AR') || e.includes('EN')).length === 0 },
  egypt: {
    governorates: govs.length,
    centers: centers.length,
    localities: localities.length,
    orphanCenters,
    orphanLocalities,
    belqasCheck: belqas && dakahlia ? `${belqas.name_ar} (${belqas.code}) -> ${dakahlia.name_ar} (${dakahlia.code})` : 'FAILED',
  },
  contactVerified: requiredSnippets.every((s) => contactSrc.includes(s)),
  errorCount: errors.length,
  errors,
}, null, 2));

if (errors.length > 0) process.exit(1);
