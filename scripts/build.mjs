// The browser runs the complete game from one local file, including audio and artwork.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';

const project = new URL('../', import.meta.url);
const read = name => readFileSync(new URL(name, project), 'utf8');
const json = name => JSON.parse(read(name));
const base64 = name => readFileSync(new URL(name, project)).toString('base64');
const types = { '.ttf': 'font/ttf', '.webp': 'image/webp', '.png': 'image/png' };

function embedImagesAndFonts(source) {
  return source.replace(/assets\/(?:fonts|images)\/[\w./-]+\.(?:ttf|webp|png)\b/g,
    name => 'data:' + types[extname(name)] + ';base64,' + base64(name));
}

function soundtrack() {
  const { levels, tracks, effects } = json('src/audio/soundtrack.json');
  const music = { levels };
  for (const id of ['opening', 'hollow', 'shrine', 'closing']) {
    const { file, level } = tracks[id];
    const type = extname(file).slice(1).toUpperCase();
    if (!['FLAC', 'MP3', 'WAV'].includes(type) || !(level >= 0 && level <= 8)) {
      throw new Error('Check the file type and level for ' + id);
    }
    music[id] = { type, level, data: base64(file) };
  }

  const fx = {};
  for (const [id, file] of Object.entries(effects)) fx[id] = base64(file);
  return { music: JSON.stringify(music), bank: JSON.stringify({ music: {}, fx }) };
}

// These scripts share a single private scope. Respect order.json when joining them.
export function assemble() {
  const { music, bank } = soundtrack();
  const names = json('src/order.json');
  const parts = names.map(name => {
    const source = read('src/' + name);
    new Script(source, { filename: name });
    return source;
  });
  const code = embedImagesAndFonts(parts.join(''))
    .replace('// @sound-bank', () => 'const SOUND_BANK=' + bank + ';');
  new Script('(() => {\n"use strict";\n' + code + '})();', { filename: 'game.js' });

  const html = read('src/index.html')
    .replace('{{STYLES}}\n', () => embedImagesAndFonts(read('src/styles.css')))
    .replace('{{MUSIC}}', () => music)
    .replace('{{GAME}}\n', () => code);
  if (/\{\{(STYLES|MUSIC|GAME)\}\}/.test(html) || !html.includes('const SOUND_BANK=')) {
    throw new Error('Incomplete build. Check the shell and sound bank markers.');
  }
  return html;
}

export function build() {
  const html = assemble();
  const out = new URL('dist/', project);
  mkdirSync(out, { recursive: true });
  const dest = new URL('index.html', out);
  writeFileSync(dest, html);
  console.log('Built dist/index.html (' + Buffer.byteLength(html) + ' bytes)');
  return dest;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) build();
