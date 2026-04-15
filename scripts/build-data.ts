import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const SOURCES = join(__dirname, 'sources');
const DATA_DIR = join(ROOT, 'public', 'data');

// --- Source URLs ---
const MAKEMEAHANZI_URL =
  'https://raw.githubusercontent.com/skishore/makemeahanzi/master/dictionary.txt';

// --- Types ---
interface RawMakeMe {
  character: string;
  definition: string;
  pinyin: string[];
  decomposition: string;
  radical: string;
  etymology?: { type: string; hint?: string };
  matches?: (number | null)[][];
}

interface HskVocab {
  hsk1: string[];
  hsk2: string[];
}

interface CharOut {
  char: string;
  pinyin: string;
  han_viet: string;
  meaning_en: string;
  meaning_vi: string;
  hsk_level: number;
  frequency_rank: number;
  radical: { char: string; meaning: string };
  components: { char: string; type: string }[];
  decomposition: string;
  related: { char: string; relationship: string }[];
  is_radical: boolean;
}

interface RadOut {
  char: string;
  pinyin: string;
  han_viet: string;
  meaning_en: string;
  stroke_count: number;
  kangxi_number: number;
}

// --- Top 50 Kangxi radicals by frequency ---
const TOP_RADICALS: Record<string, { meaning: string; kangxi: number; strokes: number }> = {
  '人': { meaning: 'person', kangxi: 9, strokes: 2 },
  '口': { meaning: 'mouth', kangxi: 30, strokes: 3 },
  '手': { meaning: 'hand', kangxi: 64, strokes: 4 },
  '水': { meaning: 'water', kangxi: 85, strokes: 4 },
  '心': { meaning: 'heart', kangxi: 61, strokes: 4 },
  '木': { meaning: 'tree', kangxi: 75, strokes: 4 },
  '日': { meaning: 'sun', kangxi: 72, strokes: 4 },
  '月': { meaning: 'moon', kangxi: 74, strokes: 4 },
  '火': { meaning: 'fire', kangxi: 86, strokes: 4 },
  '土': { meaning: 'earth', kangxi: 32, strokes: 3 },
  '金': { meaning: 'metal', kangxi: 167, strokes: 8 },
  '女': { meaning: 'woman', kangxi: 38, strokes: 3 },
  '子': { meaning: 'child', kangxi: 39, strokes: 3 },
  '大': { meaning: 'big', kangxi: 37, strokes: 3 },
  '小': { meaning: 'small', kangxi: 42, strokes: 3 },
  '山': { meaning: 'mountain', kangxi: 46, strokes: 3 },
  '田': { meaning: 'field', kangxi: 102, strokes: 5 },
  '石': { meaning: 'stone', kangxi: 112, strokes: 5 },
  '目': { meaning: 'eye', kangxi: 109, strokes: 5 },
  '耳': { meaning: 'ear', kangxi: 128, strokes: 6 },
  '言': { meaning: 'speech', kangxi: 149, strokes: 7 },
  '足': { meaning: 'foot', kangxi: 157, strokes: 7 },
  '食': { meaning: 'eat', kangxi: 184, strokes: 9 },
  '刀': { meaning: 'knife', kangxi: 18, strokes: 2 },
  '力': { meaning: 'power', kangxi: 19, strokes: 2 },
  '門': { meaning: 'gate', kangxi: 169, strokes: 8 },
  '車': { meaning: 'cart', kangxi: 159, strokes: 7 },
  '馬': { meaning: 'horse', kangxi: 187, strokes: 10 },
  '王': { meaning: 'king', kangxi: 96, strokes: 4 },
  '竹': { meaning: 'bamboo', kangxi: 118, strokes: 6 },
  '禾': { meaning: 'grain', kangxi: 115, strokes: 5 },
  '米': { meaning: 'rice', kangxi: 119, strokes: 6 },
  '衣': { meaning: 'clothing', kangxi: 145, strokes: 6 },
  '贝': { meaning: 'shell', kangxi: 154, strokes: 4 },
  '页': { meaning: 'page/leaf', kangxi: 181, strokes: 6 },
  '草': { meaning: 'grass', kangxi: 140, strokes: 6 },
  '虫': { meaning: 'insect', kangxi: 142, strokes: 6 },
  '鱼': { meaning: 'fish', kangxi: 195, strokes: 8 },
  '鸟': { meaning: 'bird', kangxi: 196, strokes: 5 },
  '雨': { meaning: 'rain', kangxi: 173, strokes: 8 },
  '风': { meaning: 'wind', kangxi: 182, strokes: 4 },
  '一': { meaning: 'one', kangxi: 1, strokes: 1 },
  '二': { meaning: 'two', kangxi: 7, strokes: 2 },
  '十': { meaning: 'ten', kangxi: 24, strokes: 2 },
  '八': { meaning: 'eight', kangxi: 12, strokes: 2 },
  '白': { meaning: 'white', kangxi: 106, strokes: 5 },
  '方': { meaning: 'square', kangxi: 70, strokes: 4 },
  '文': { meaning: 'script', kangxi: 67, strokes: 4 },
  '行': { meaning: 'go', kangxi: 144, strokes: 6 },
  '气': { meaning: 'air', kangxi: 84, strokes: 4 },
};

// Simplified radical aliases (traditional → simplified mappings used in makemeahanzi)
const RADICAL_ALIASES: Record<string, string> = {
  '門': '门', '車': '车', '馬': '马', '貝': '贝', '頁': '页',
  '魚': '鱼', '鳥': '鸟', '風': '风',
};

// --- Helpers ---
async function fetchOrCache(url: string, cacheFile: string): Promise<string> {
  const cachePath = join(SOURCES, cacheFile);
  if (existsSync(cachePath)) {
    console.log(`  cached: ${cacheFile}`);
    return readFileSync(cachePath, 'utf-8');
  }
  console.log(`  fetching: ${url.slice(0, 80)}...`);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const text = await res.text();
  writeFileSync(cachePath, text, 'utf-8');
  return text;
}

function parseMakeMe(text: string): Map<string, RawMakeMe> {
  const map = new Map<string, RawMakeMe>();
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    try {
      const obj = JSON.parse(line) as RawMakeMe;
      map.set(obj.character, obj);
    } catch {
      // skip malformed lines
    }
  }
  return map;
}

function extractComponents(decomposition: string): string[] {
  // IDS uses chars like ⿰⿱⿲⿳⿴⿵⿶⿷⿸⿹⿺⿻ as operators
  // Everything else that's a CJK character is a component
  const components: string[] = [];
  for (const ch of decomposition) {
    const code = ch.codePointAt(0)!;
    // CJK Unified Ideographs: U+4E00–U+9FFF
    if (code >= 0x4e00 && code <= 0x9fff) {
      components.push(ch);
    }
    // CJK Extension ranges
    if (code >= 0x3400 && code <= 0x4dbf) {
      components.push(ch);
    }
  }
  return [...new Set(components)];
}

// --- Main ---
async function main() {
  console.log('=== Build Character Data ===\n');

  // 1. Fetch sources
  console.log('Fetching sources...');
  const makeMeText = await fetchOrCache(MAKEMEAHANZI_URL, 'dictionary.txt');

  // 2. Parse makemeahanzi
  console.log('\nParsing makemeahanzi...');
  const makeMeMap = parseMakeMe(makeMeText);
  console.log(`  ${makeMeMap.size} characters loaded`);

  // 3. Parse HSK vocabulary (local file)
  console.log('\nParsing HSK vocabulary...');
  const hskVocab: HskVocab = JSON.parse(
    readFileSync(join(SOURCES, 'hsk-vocab.json'), 'utf-8')
  );

  // Build HSK level map (character → level)
  const hskMap = new Map<string, number>();
  for (const ch of hskVocab.hsk1) {
    hskMap.set(ch, 1);
  }
  for (const ch of hskVocab.hsk2) {
    if (!hskMap.has(ch)) hskMap.set(ch, 2);
  }
  console.log(`  HSK 1 chars: ${[...hskMap.values()].filter(v => v === 1).length}`);
  console.log(`  HSK 2 chars: ${[...hskMap.values()].filter(v => v === 2).length}`);

  // 4. Load han-viet map
  console.log('\nLoading Hán-Việt map...');
  const hanVietMap: Record<string, string> = JSON.parse(
    readFileSync(join(SOURCES, 'han-viet-map.json'), 'utf-8')
  );
  console.log(`  ${Object.keys(hanVietMap).length} entries`);

  // 5. Determine target character set
  console.log('\nBuilding target character set...');
  const targetChars = new Set<string>();

  // Add all HSK 1-2 characters that exist in makemeahanzi
  for (const [ch, level] of hskMap) {
    if (level <= 2 && makeMeMap.has(ch)) targetChars.add(ch);
  }

  // Add top radicals (use simplified forms)
  const radicalSet = new Set<string>();
  for (const rad of Object.keys(TOP_RADICALS)) {
    const simplified = RADICAL_ALIASES[rad] || rad;
    radicalSet.add(simplified);
    if (makeMeMap.has(simplified)) targetChars.add(simplified);
  }

  // Add components of target characters
  const componentChars = new Set<string>();
  for (const ch of targetChars) {
    const raw = makeMeMap.get(ch);
    if (!raw) continue;
    for (const comp of extractComponents(raw.decomposition)) {
      if (comp !== ch && makeMeMap.has(comp)) componentChars.add(comp);
    }
  }
  for (const ch of componentChars) targetChars.add(ch);

  console.log(`  Target set: ${targetChars.size} characters`);

  // 6. Build character output
  console.log('\nBuilding character data...');
  let missingHanViet = 0;
  let freqRank = 0;
  const characters: CharOut[] = [];
  const edgesMap = new Map<string, Set<string>>(); // for shared-radical

  for (const ch of targetChars) {
    const raw = makeMeMap.get(ch);
    if (!raw) continue;

    freqRank++;
    const isRad = radicalSet.has(ch);
    const pinyin = raw.pinyin?.[0] || '';
    const hanViet = hanVietMap[ch] || '';
    if (!hanViet) missingHanViet++;

    const radChar = raw.radical || '';
    const radInfo = TOP_RADICALS[radChar] || TOP_RADICALS[RADICAL_ALIASES[radChar] || ''];

    const components = extractComponents(raw.decomposition)
      .filter(c => c !== ch && targetChars.has(c))
      .map(c => ({ char: c, type: 'component' }));

    // Track radical groupings for shared-radical edges
    const simplifiedRad = RADICAL_ALIASES[radChar] || radChar;
    if (simplifiedRad && targetChars.has(simplifiedRad)) {
      if (!edgesMap.has(simplifiedRad)) edgesMap.set(simplifiedRad, new Set());
      edgesMap.get(simplifiedRad)!.add(ch);
    }

    characters.push({
      char: ch,
      pinyin,
      han_viet: hanViet,
      meaning_en: raw.definition || '',
      meaning_vi: hanViet, // Use han_viet as base Vietnamese meaning
      hsk_level: hskMap.get(ch) || 0,
      frequency_rank: freqRank,
      radical: {
        char: simplifiedRad,
        meaning: radInfo?.meaning || '',
      },
      components,
      decomposition: raw.decomposition || '',
      related: [],
      is_radical: isRad,
    });
  }

  // 7. Build related edges
  console.log('Building relationship edges...');
  const charMap = new Map(characters.map(c => [c.char, c]));

  // component-of: if A is in B's components, A is related to B
  for (const charData of characters) {
    for (const comp of charData.components) {
      const compChar = charMap.get(comp.char);
      if (compChar) {
        compChar.related.push({ char: charData.char, relationship: 'used-in' });
      }
      charData.related.push({ char: comp.char, relationship: 'component-of' });
    }
  }

  // shared-radical: characters sharing same radical (limit to avoid explosion)
  for (const [rad, members] of edgesMap) {
    const memberArr = [...members].filter(m => m !== rad).slice(0, 20);
    for (let i = 0; i < memberArr.length; i++) {
      const c = charMap.get(memberArr[i]);
      if (!c) continue;
      // Add a few shared-radical links (not all pairs — too many)
      for (let j = i + 1; j < Math.min(i + 3, memberArr.length); j++) {
        c.related.push({ char: memberArr[j], relationship: 'shared-radical' });
      }
    }
  }

  // Dedupe related
  for (const charData of characters) {
    const seen = new Set<string>();
    charData.related = charData.related.filter(r => {
      const key = `${r.char}:${r.relationship}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  // 8. Build radicals output
  const radicals: RadOut[] = [];
  for (const [rad, info] of Object.entries(TOP_RADICALS)) {
    const simplified = RADICAL_ALIASES[rad] || rad;
    const raw = makeMeMap.get(simplified);
    radicals.push({
      char: simplified,
      pinyin: raw?.pinyin?.[0] || '',
      han_viet: hanVietMap[simplified] || '',
      meaning_en: info.meaning,
      stroke_count: info.strokes,
      kangxi_number: info.kangxi,
    });
  }

  // 9. Write output
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });

  writeFileSync(
    join(DATA_DIR, 'characters.json'),
    JSON.stringify(characters, null, 2),
    'utf-8'
  );
  writeFileSync(
    join(DATA_DIR, 'radicals.json'),
    JSON.stringify(radicals, null, 2),
    'utf-8'
  );

  // 10. Stats
  console.log('\n=== Stats ===');
  console.log(`Total characters: ${characters.length}`);
  console.log(`Radicals: ${radicals.length}`);
  console.log(`HSK 1: ${characters.filter(c => c.hsk_level === 1).length}`);
  console.log(`HSK 2: ${characters.filter(c => c.hsk_level === 2).length}`);
  console.log(`Components only: ${characters.filter(c => c.hsk_level === 0).length}`);
  console.log(`Missing Hán-Việt: ${missingHanViet} / ${characters.length}`);
  console.log(`Total edges: ${characters.reduce((s, c) => s + c.related.length, 0)}`);

  if (missingHanViet > 0) {
    console.log('\n⚠ Characters missing Hán-Việt:');
    characters
      .filter(c => !c.han_viet)
      .slice(0, 30)
      .forEach(c => console.log(`  ${c.char} (${c.pinyin}) — ${c.meaning_en}`));
    if (missingHanViet > 30) console.log(`  ...and ${missingHanViet - 30} more`);
  }

  console.log('\n✓ Done. Output in public/data/');
}

main().catch(err => {
  console.error('Build failed:', err);
  process.exit(1);
});
