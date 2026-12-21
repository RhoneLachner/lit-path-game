import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { assemble } from '../scripts/build.mjs';

const root = new URL('../', import.meta.url);
const file = name => readFileSync(new URL(name, root));
const config = JSON.parse(file('src/audio/soundtrack.json'));
const html = assemble();

function payload(header, end) {
  const offset = html.indexOf(header);
  assert.ok(offset >= 0, 'Missing ' + header);
  const start = offset + header.length;
  const finish = html.indexOf(end, start);
  assert.ok(finish > start);
  return JSON.parse(html.slice(start, finish));
}

test('The offline game includes its artwork and fonts', () => {
  assert.ok(!/\{\{(STYLES|MUSIC|GAME)\}\}|assets\/(fonts|images)\//.test(html));
  for (const dir of ['assets/images/', 'assets/fonts/']) {
    for (const name of readdirSync(new URL(dir, root))) {
      if (/\.(webp|ttf|png)$/.test(name)) {
        assert.ok(html.includes(file(dir + name).toString('base64')), name);
      }
    }
  }
});

test('All four tracks, mix levels and sound effects survive the build', () => {
  const music = payload('<script type="application/json" id="userMusic">', '</script>');
  assert.deepEqual(music.levels, config.levels);
  for (const id of ['opening', 'hollow', 'shrine', 'closing']) {
    const track = config.tracks[id];
    assert.equal(music[id].level, track.level);
    assert.ok(Buffer.from(music[id].data, 'base64').equals(file(track.file)), id);
  }
  const { fx } = payload('const SOUND_BANK=', ';');
  assert.deepEqual(Object.keys(fx).sort(), Object.keys(config.effects).sort());
  for (const [id, name] of Object.entries(config.effects)) {
    assert.ok(Buffer.from(fx[id], 'base64').equals(file(name)), id);
  }
});
