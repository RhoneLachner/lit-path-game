import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Load the same scene logic that ships to the browser. Keep browser I/O outside the tests.
const files = [
  'audio/mixer', 'audio/cues', 'game/config', 'render/drawing', 'game/journey', 'game/scoring',
  'hollow/journey', 'hollow/glasswater', 'hollow/prompts', 'shrine/encounters', 'cinematics/reunion',
  'results/leaderboard', 'results/book'
];
const source = files.map(file =>
  readFileSync(new URL('../src/' + file + '.js', import.meta.url), 'utf8')
).join('\n');

function game(low = false) {
  const effects = [];
  const music = [];
  const mixer = {
    volume: { effects: 0.8 },
    river: level => { mixer.water = level },
    fx: id => effects.push(id),
    sync: (track, time, loop, paused, level) => music.push({ track, time, loop, paused, level }),
    prepare() {},
    stopAll() {}
  };
  const empty = () => {};
  const context = {
    mixer, low, document: { hidden: false, activeElement: {} },
    openChapter: empty, refreshTick: empty, paint: empty, $: () => ({}),
    shrineView: () => false, passages: () => Array.from({ length: 10 }, () => ({ place: 'The Hollow' }))
  };
  const run = expression => runInNewContext(expression, context);
  run(source + '\nconst sound = {score: createScore(mixer)}; reset();');
  return { run, state: run('S'), effects, music };
}

test('The first two coins earn Unbothered. Escort and replay do not give extra Aura', () => {
  const { run, state } = game();
  run('keepRule(0,true); keepRule(1,true)');
  assert.equal(run('rank()'), 'Unbothered');
  assert.equal(state.coins, 2);
  run('keepRule(2,true); keepRule(2,true)');
  assert.equal(state.energy, 2);
  assert.equal(state.coins, 3);
  assert.ok(run('auraReach(3) - auraReach(2) > auraReach(2) - auraReach(1)'));
});

test('The second Aura level is shared by the player, Cinder and saved results', () => {
  const { run, state } = game();
  assert.equal(run('cinderRank()'), 'Unbothered');
  state.cinder.log.push({ change: -1 });
  assert.equal(run('cinderRank()'), 'Restless');
  assert.equal(run('levels[cinderStartingAura - 1]'), 'Unbothered');
  state.energy = 2.5;
  assert.equal(run('auraLabel()'), 'Aura at Unbothered');
  run(`const endingPreset = null;
    const localStorage = { getItem: () => JSON.stringify([
      {id: 4, initials: 'FOX', tier: 1, coins: 16, time: 580}
    ]) };
    loadScores(); current = records[0]; paginate();`);
  assert.equal(run('pages[0][0].label'), 'Unbothered');
  assert.equal(run('standings.rows[0].label'), 'Aura at Unbothered');
  assert.match(run('standings.summary'), /Aura at Unbothered\. 1\. FOX/);
  assert.equal(run('standings.place'), 1);
});

test('Glasswater only banks a reward once and protects coins from earlier stations', () => {
  const { run, state } = game();
  state.coins = 5;
  run('completeBridge(); completeBridge()');
  assert.equal(state.coins, 6);
  run('S.lower.banked=false; S.lower.pot=2; S.lower.pending={hit:false, chased:false, side:0}; settleBend()');
  assert.equal(state.lower.pot, 0);
  assert.equal(state.coins, 6);
});

test('Pip charges two coins for the first missed pattern and leaves Aura alone', () => {
  const { run, state } = game();
  Object.assign(state, { marks: [true,true], coins: 7, energy: 3 });
  for (const pass of [false, false, true]) {
    const pattern = Array.from(run('sequence()'));
    assert.equal(pattern.length, 7);
    if (!pass) pattern[0] = (pattern[0] + 1) % 3;
    run('phase("echo"); S.answers=[]');
    for (const lamp of pattern) run('tap(' + lamp + ')');
    assert.equal(state.phase, pass ? 'trail' : 'retry');
    assert.equal(state.coins, 5);
    assert.equal(state.energy, 3);
  }
});

test('Previewing a feather is free. Selecting one costs Aura regardless of luck', () => {
  const { run, state } = game();
  Object.assign(state, { marks: [true,true,true], coins: 9, energy: 4 });
  run('phase("choice"); choose(true)');
  assert.equal(state.phase, 'feathers');
  assert.equal(state.energy, 4);
  assert.equal(state.coins, 9);
  run('pickFeather(2)');
  assert.equal(state.energy, 3);
});

test('Leaderboard counts initials once per tier and shows the fastest five', () => {
  const { run } = game();
  run(`const history=['AAA','BBB','CCC','DDD','EEE','FFF','AAA'].map((initials,i) =>
    ({id:i, time:100+i, tier:4, initials}));
    history.push({id:7, time:90, tier:3, initials:'AAA'});
    const board=rankRuns(history,history[5]);`);
  assert.equal(run('board.groups.length'), 2);
  assert.equal(run('board.groups[0].top.length'), 5);
  assert.equal(run('board.groups[1].top.length'), 1);
  assert.equal(run('board.place'), 6);
  assert.equal(run('board.qualifies'), false);
});

test('Only actual book page turns rustle', () => {
  const { run, effects } = game();
  run('turnBook(0); turnBook(1); turnBook(2); turnBook(0)');
  assert.deepEqual(effects, ['page-turn', 'page-turn']);
});

for (const reduced of [false, true]) {
  test('Bell, one shimmer, then the den loop. Reduced motion ' + reduced, () => {
    const { run, state, music, effects } = game(reduced);
    run('phase("summit"); sound.score.update(); phase("finish"); sound.score.bell()');
    const enter = run('denEntryTime');
    const score = run('sound.score');
    for (let i = 0; i / 60 < enter; i++) {
      state.age = i / 60;
      state.clock = 124 + state.age;
      score.update();
      assert.equal(music.at(-1).track, 'shrine');
      assert.equal(music.at(-1).loop, true);
    }
    assert.deepEqual(effects, ['summit-bell', 'reunion-shimmer']);
    // The first sample follows the summit update at index zero.
    const levelAt = seconds => music[1 + Math.round(seconds * 60)].level;
    const normal = music[0].level;
    assert.equal(levelAt(0), normal);
    assert.ok(normal > levelAt(.2) && levelAt(.2) > levelAt(.5));
    for (const t of [.5, 1.4, 2.88, 4.95]) {
      assert.ok(Math.abs(levelAt(t) / normal - .4) < .001);
    }
    const recovered = levelAt(run('Math.min(bellHold + 1.6, reunionFadeAt)'));
    assert.ok(levelAt(4.95) < levelAt(5.5) && levelAt(5.5) < recovered);
    assert.ok(Math.abs(recovered - normal) < .001);
    assert.ok(music.at(-1).level < recovered);
    state.age = enter;
    score.update();
    assert.equal(music.at(-1).track, 'closing');
    assert.equal(music.at(-1).time, 0);
    assert.equal(music.at(-1).loop, true);
  });
}

// A checkpoint is 2 ms away. Running for the whole 10 ms frame would
// exhaust the last sliver of range, even though the player already stopped.
test('A red sprint meter at the Glasswater fork keeps the escort bonus and Aura', () => {
  const { run, state } = game();
  run(`keepRule(0,true); keepRule(1,true); S.lower.joined=true;
    walkLeg('woods',7.8); S.lower.elapsed=7.798; S.gap=safeGap()-.19; held=true`);
  assert.equal(run('warn()'), true);
  run('update(.01); update(2)');
  assert.equal(state.breaks, 0);
  assert.equal(run('inputScene()'), 'river');
  assert.equal(state.energy, 2);
  assert.equal(state.coins, 3);
  assert.equal(run('journalRows()[2][3]'), '+1 coin');
});

test('Finishing the ridge in red still earns the final half point', () => {
  const { run, state } = game();
  run(`S.energy=4.5; S.marks=[true,true,true,true]; S.d=ledge-.126;
    S.gap=safeGap()-.19; phase('trail'); held=true`);
  assert.equal(run('warn()'), true);
  run('update(.01)');
  assert.equal(state.phase, 'steps');
  assert.equal(state.breaks, 0);
  assert.equal(run('rank()'), 'At Max');
});

test('An actual separation on the way to Glasswater is graded and reported once', () => {
  const { run, state } = game();
  run(`keepRule(0,true); keepRule(1,true); S.lower.joined=true;
    walkLeg('woods',7.8); held=true; update(2.3)`);
  assert.equal(run('inputScene()'), 'separated');
  run(`lowerAction(); update(2);
    for(let i=0; i<7; i++){held=true; update(1); held=false; update(1)}`);
  assert.equal(run('inputScene()'), 'river');
  assert.equal(state.breaks, 1);
  assert.equal(state.energy, 1.5);
  assert.equal(state.coins, 2);
  assert.match(run('journalRows()[2][3]'), /−½ Aura/);
});

test('At the gate both lanterns stay blue until Continue, then turn gold in scoring order', () => {
  const { run, state } = game();
  run(`const cinema=null, firstStepAside=[], posts=[];
    postLantern=(x,y,age,t,blueSignal)=>posts.push({x,color:age>=0?'gold':blueSignal?'blue':'dark'});
    function gateColors(){
      posts.length=0;
      gateLanterns(S.clock);
      return posts.sort((a,b)=>a.x-b.x).map(p=>p.color).join('/');
    }`);
  assert.equal(run('gateColors()'), 'blue/blue');
  assert.equal(run('phase("atGate"); update(8); gateColors()'), 'blue/blue');
  assert.equal(run('startAction(); update(.5); gateColors()'), 'blue/blue');
  assert.equal(run('update(.2); gateColors()'), 'gold/blue');
  assert.equal(run('update(2.2); gateColors()'), 'gold/blue');
  assert.equal(run('update(.2); gateColors()'), 'gold/gold');
  assert.equal(state.phase, 'gate');
  assert.equal(run('reset(); gateColors()'), 'blue/blue');
});

for (const lights of [1, 2]) {
  test('Full bridge journey with ' + lights + ' shrine light(s) records the right tier', () => {
    const { run, state } = game(true);
    run(`const cinema=null, endingPreset=null, firstStepAside=[];
      let saved;
      const localStorage={getItem:()=>'[]',setItem:(_,data)=>{saved=JSON.parse(data)}};
      // Sprint down into the red, then release before the range runs out.
      function travel(){
        for(let i=0; i<60 && holdAction() && !gathering(); i++){
          held=true; update(1.7); held=false; update(1.35)
        }
      }
      startAction(); update(2); lowerPick(0); update(5); lowerPick(1); update(8);
      startAction(); update(4); startAction(); travel();
      lowerPick(0); update(8); startAction(); travel();
      held=true; update(2.1); lowerPick(0); startAction(); startAction(); travel();
      startAction(); update(${lights===1 ? 1 : 3.2}); startAction(); travel();
      playPattern('pipContinue'); update(9); sequence().forEach(tap); travel();
      choose(false); startAction(); travel(); startAction(); update(5.1); startAction();`);
    assert.equal(state.phase, 'finish');
    assert.equal(state.breaks, 0);
    assert.equal(state.coins, 19);
    assert.equal(state.energy, lights === 1 ? 4 : 5);
    assert.equal(run('rank()'), lights === 1 ? 'Locked In' : 'At Max');
    assert.equal(run('saved[0].tier'), state.energy - 1);
    assert.equal(run('standings.rows[0].label'), run('auraLabel()'));
    assert.equal(run('journalRows().find(row=>row[0]==="Shrine gate")[1]'),
      lights === 1 ? 'One still blue' : 'Both gold');
    assert.equal(run('journalRows().find(row=>row[0]==="Shrine gate")[3]'),
      lights === 1 ? '−½ Aura' : '+½ Aura');
  });
}

test('Glasswater follows distance on either crossing and goes quiet by Wick', () => {
  const {run,state} = game();
  const l=state.lower;
  function at(leg,progress,fraction){
    Object.assign(l,{leg,progress,step:'walk',span:1});
    state.age=fraction;
    return run('sound.score.update(); mixer.water');
  }
  assert.equal(at('woods',.17,.5),0);
  const approach=at('woods',.17,.85);
  assert.ok(approach>0 && approach<1);
  for(const leg of ['bridge','stones']) {
    assert.equal(at(leg,.31,0),1);
    assert.equal(at(leg,.31,.6),1);
  }
  const bank=at('bank',.407,1);
  assert.equal(bank,at('bridge',.31,1));
  assert.ok(bank>0 && bank<1);
  assert.ok(at('rise',.43,.5)<bank);
  assert.equal(at('rise',.43,1),0);
});

test('River stays on one loop, stops on pause and respects mute', async () => {
  const voices = [];
  class AudioContext {
    state = 'running';
    currentTime = 0;
    createDynamicsCompressor() {
      return {threshold:{},ratio:{},knee:{},connect(){}};
    }
    createGain() {
      return {connect(){},gain:{cancelScheduledValues(){},setTargetAtTime(v){this.value=v}}};
    }
    createBufferSource() {
      return {connect(){},start(){voices.push(this)},stop(){this.stopped=true}};
    }
    async decodeAudioData() {return {duration:10.2}}
  }
  const mixer = runInNewContext(source + "\ncreateMixer({fx:{river:'AA=='}},{},()=>{})",
    {window:{AudioContext},document:{hidden:false},atob,low:false});
  assert.ok(mixer.enable());
  await new Promise(resolve=>setImmediate(resolve));
  for(const level of [0,.2,.7,1,1,.5])mixer.river(level);
  assert.equal(voices.length,1);
  assert.equal(voices[0].loop,true);
  mixer.stopAll();
  assert.equal(voices[0].stopped,true);
  mixer.volume.mute=true;
  mixer.river(1);
  assert.equal(voices.length,1);
  mixer.volume.mute=false;
  mixer.river(.5);
  mixer.river(0);
  assert.equal(voices.length,2);
  assert.equal(voices[1].stopped,true);
});

test('Tick reflects at the steps and saves the crown line for the bell, even when Cinder is there first', () => {
  const { run, state } = game();
  run(readFileSync(new URL('../src/shrine/prompts.js', import.meta.url), 'utf8'));
  const crownLine = 'I believe this crown belongs to you. Fortunately, it fits me.';
  const tickSays = (phase, energy, cinderIsFirst) => {
    Object.assign(state, { phase, energy, time: cinderIsFirst ? run('cinderTrip') + 1 : 0 });
    return run('shrineComment()')[1];
  };
  const reflection = tickSays('steps', 5, false);
  assert.ok(reflection);
  assert.notEqual(reflection, crownLine);
  for (const cinderIsFirst of [false, true]) {
    assert.equal(tickSays('summit', 5, cinderIsFirst), crownLine);
    assert.equal(run('cinderAtBell()'), cinderIsFirst);
  }
  assert.equal(tickSays('summit', 4, true), '');
  assert.ok(tickSays('summit', 4, false));
  assert.equal(tickSays('finish', 5, false), crownLine);
});
