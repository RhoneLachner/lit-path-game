import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const read = path => readFileSync(new URL('../src/' + path, import.meta.url), 'utf8');
const html = read('index.html');

function start(autoplay) {
  const nodes = new Map(Array.from(html.matchAll(/<[^>]+ id="([^"]+)"[^>]*>/g),
    ([tag, id]) => [id, {
      hidden: tag.includes(' hidden'),
      setAttribute(name, value) { this[name] = value; }
    }]));
  const get = id => nodes.get(id);
  get('userMusic').textContent = read('audio/soundtrack.json');
  const icon = get('mixButton');
  const events = [];
  const mixer = {
    volume: { mute: false }, running: autoplay,
    enable: () => true, adjust() {},
    prepare: async id => events.push(id)
  };
  const score = { halt: () => events.push('mute'), intro() {} };
  const env = {
    $: get, createMixer: () => mixer, createScore: () => score, ready: false,
    document: { addEventListener() {} }, setTimeout: fn => fn(),
    opening: {
      startMix() { events.push('start'); controls.intro(0, false); },
      resumeMix() { events.push('resume'); }
    }
  };
  const controls = runInNewContext(read('audio/controls.js') + '\ncreateSoundControls({})', env);
  controls.intro(0, true);
  return { controls, get, icon, events, mixer };
}

test('The speaker and plain M toggle the same mix without interfering with initials', async () => {
  const { controls, get, icon, events, mixer } = start(true);
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(events, ['opening', 'start']);
  assert.equal(icon.hidden, false);
  assert.equal(icon['aria-label'], 'Mute sound');
  const key = { code: 'KeyM', preventDefault() {} };
  assert.equal(controls.hotkey({ ...key, shiftKey: true }), false);
  assert.equal(controls.hotkey({ ...key, target: get('initials') }), false);
  assert.deepEqual(events, ['opening', 'start']);
  icon.onclick();
  assert.equal(icon['aria-label'], 'Unmute sound');
  assert.equal(mixer.volume.mute, true);
  controls.hotkey({ ...key, repeat: true });
  assert.equal(mixer.volume.mute, true);
  controls.hotkey(key);
  assert.equal(icon['aria-label'], 'Mute sound');
  assert.deepEqual(events, ['opening', 'start', 'mute', 'resume']);
  assert.deepEqual(mixer.volume, { ...JSON.parse(get('userMusic').textContent).levels, mute: false });
});

test('When autoplay is blocked, Begin can start the game with the speaker muted', async () => {
  const { controls, get, icon, events } = start(false);
  assert.equal(controls.busy, true);
  assert.equal(get('audioStart').hidden, false);
  assert.equal(icon.hidden, false);
  assert.equal(html.match(/id="audioStart"[\s\S]*?<\/div>\s*<\/div>/)[0].match(/<button/g).length, 1);
  assert.ok(!html.includes('<dialog class="snd"'));
  icon.onclick();
  await get('soundBegin').onclick();
  assert.equal(controls.busy, false);
  assert.equal(get('audioStart').hidden, true);
  assert.deepEqual(events, ['mute', 'start']);
  assert.equal(icon['aria-label'], 'Unmute sound');
  icon.onclick();
  assert.equal(events.at(-1), 'resume');
});
