// Go2FGym's one-minute promo film (app-blueprints repo-site PROMO.md): Dovydas, from the site's story, trains at home
// with no trainer, and would rather not work out a plan every time, write every set in a notebook or add up what he
// lifted. The app's part is the real Go2FGym.js in the Scriptable emulator with scenario.js's invented history and its scripted Claude answers.
//
//   node ../app-blueprints/repo-site/tools/promo.js .     → docs/media/promo.mp4, site/assets/media/promo.vtt, promo-poster.jpg
'use strict';
const fs = require('fs');
const path = require('path');

// When a word of a chapter's narration starts, in ms from the chapter's start (the voice step's timing.json), so a
// tap lands as the word is said. k: the k-th word starting with w.
let TIMING = null;
const word = (id, w, k = 0) => {
  TIMING = TIMING || JSON.parse(fs.readFileSync(path.join(__dirname, 'raw', 'promo', 'timing.json'), 'utf8'));
  const b = TIMING.beats.find((x) => x.id === id);
  const hits = b.words.filter((x) => x[0].toLowerCase().startsWith(w));
  if (!hits[k]) throw new Error(`no word "${w}" in the ${id} narration`);
  return (TIMING.lead + hits[k][1]) * 1000;
};
const plate = (h, g, id) => h.at(word(id, g) - 350).then(() => h.tap(`[data-a="plate"][data-v="${g}"]`, 0));
const top = (sel, off) => `(() => { const e = document.querySelector(${JSON.stringify(sel)}); return e ? e.getBoundingClientRect().top + scrollY - ${off} : 0; })()`;
const scrollToEl = async (h, sel, off, ms) => h.scrollTo(await h.page.evaluate(top(sel, off)), ms);

// The scenario's own Claude fixture, with a pause like a model's for the plan, so "Building…" shows on screen.
let claude = null;
const scenarioClaude = () => claude || (claude = require('./scenario').fixtures({ id: 'promo' }).routes.find((r) => r.match === 'api.anthropic.com/v1/messages').respond);
const planRoute = {
  match: 'api.anthropic.com/v1/messages',
  respond: (req) => {
    const b = req.json() || {};
    if (!/planning ONE workout/.test(String(b.system || ''))) return null;   // anything else: the scenario's own route
    return Object.assign(scenarioClaude()(req), { delay: 900 });
  },
};

module.exports = {
  voice: 'af_heart',
  say: [['\\bGo2FGym\\b', 'Go-to-eff-gym'], ['\\bDovydas\\b', 'Doveedas']],   // spelled for the voice; captions keep the real names
  tagline: ['Pick.', 'Lift.', 'Log.'],
  shot: { id: 'promo' },
  routes: [planRoute],
  settle: 3600,
  site: {
    headline: 'Dovydas\'s leg day: planned, logged and shared',
    lead: 'He trains at home with no trainer, and would rather not work out a plan every time, keep a notebook or add up what he lifted. Watch Go2FGym plan his workout, log it, and turn his leg day into an achievement card.',
    label: 'Dovydas loads the legs, glutes and core plates; Go2FGym\'s AI coach builds a squat-day workout; each exercise card shows how it\'s done, he logs a set and a rest timer starts; the coach\'s review of his last workout says legs come next; and Saturday\'s leg day becomes an achievement card on that morning\'s sky, with a sports fact from that date',
    note: 'Go2FGym\'s real screens, recorded in the Scriptable emulator with an invented training history and the AI coach\'s answers scripted; the sports fact is a real Wikipedia entry for that date. The voice is synthetic. Not medical or coaching advice: AI suggestions can be wrong. Not affiliated with Strava, Wikipedia, Anthropic or OpenAI.',
  },
  cover: { shots: ['lift', 'share'] },
  intro: { question: 'Want to get stronger at home,<br>without a trainer?', vo: 'Want to get stronger at home, without a trainer? Meet Go2FGym.', cue: 'Meet' },
  problem: {
    title: 'Meet Dovydas.', line: 'He trains at home, and wants to get stronger.',
    vo: 'Dovydas trains at home, three times a week. Each time, he works out a plan, writes every set in a notebook, and adds up what he lifted. He\'d rather not.',
    props: [{ emoji: '🏠', label: 'A home gym', cue: 'home' }, { emoji: '📅', label: 'Three times a week', cue: 'three' }],
    chores: [{ icon: '🗒️', text: 'Working out a plan, every time', cue: 'works' }, { icon: '📓', text: 'Writing every set in a notebook', cue: 'writes' },
      { icon: '🧮', text: 'Adding up what he lifted', cue: 'adds' }],
    strike: 'not',
  },
  chapters: [
    { id: 'pick', kick: 'Pick', title: 'Pick.', line: 'Load the plates you want to train. Each shows how many exercises it holds.', min: 6,
      vo: 'Today he loads three plates: legs, glutes and core. Each shows how many exercises it holds.',
      run: async (h) => {
        await plate(h, 'legs', 'pick'); await plate(h, 'glutes', 'pick'); await plate(h, 'core', 'pick');
      } },
    { id: 'plan', kick: 'Plan', title: 'No planning.', line: '✦ AI builds the workout: exercises from his library, weights from his history.', min: 7,
      vo: 'The AI coach builds the workout, with weights from his last sessions.',
      run: async (h) => {
        await h.tap('[data-a="builder"]', 0);
        await h.at(word('plan', 'builds') - 350);
        await h.tap('header [data-a="build"]', 0);
        await h.until('!!document.querySelector(\'[data-a="plan-start"]\')', 20000);
        await h.at(word('plan', 'weights') - 500);
        await scrollToEl(h, '.plan-ex', 150, 1500);
      } },
    { id: 'lift', kick: 'Lift', title: 'No notebook.', line: 'Each exercise shows how it\'s done. One tap logs a set, the weight already filled in.', min: 8,
      vo: 'Every exercise shows how it\'s done, right on its card. One tap logs a set, and a rest timer counts down.',
      run: async (h) => {
        await h.scrollTo(0, 500);
        await h.tap('header [data-a="plan-start"]', 0);
        await h.until('!!document.querySelector(\'[data-a="done"][data-v="0:0"]\')', 10000);
        await h.at(word('lift', 'tap') - 450);
        await h.tap('[data-a="done"][data-v="0:0"]', 0);
      } },
    { id: 'coach', kick: 'Log', title: 'A coach who reads every set.', line: 'What went well, what to watch, and what to train next.', min: 7,
      vo: 'Each workout lands in his history, and the coach reviews it: a new best on the bench, and legs come next.',
      run: async (h) => {
        await h.at(word('coach', 'history') - 400);
        await h.tap('[data-a="tab"][data-v="history"]', 300);
        await h.until('!!document.querySelector(".coach")', 10000);
        await h.at(word('coach', 'reviews') - 300);
        await scrollToEl(h, '.coach', 90, 1500);
        await h.at(word('coach', 'legs') - 450);
        await scrollToEl(h, '.coach .focus-row', 260, 1100);
      } },
    { id: 'share', kick: 'Share', title: 'No adding up.', line: 'What he lifted, as a ladder of cars, tractors and elephants.', min: 8,
      vo: 'Saturday\'s leg day becomes an achievement card: nearly eight thousand kilos, 1.4 elephants, on that morning\'s sky, with a sports fact from that date.',
      run: async (h) => {
        await h.scrollTo(0, 400);
        await h.tap('[data-a="cal-day"][data-v="2026-10-24"]', 300);
        if (!(await h.page.$('[data-a="ach-open"][data-v="s20261024"]'))) await h.tap('[data-a="sess"][data-v="s20261024"]', 300);
        await h.page.evaluate(() => { const b = document.querySelector('[data-a="ach-open"][data-v="s20261024"]'); if (b) b.scrollIntoView({ block: 'center' }); });
        await h.at(word('share', 'achievement') - 450);
        await h.tap('[data-a="ach-open"][data-v="s20261024"]', 0);
        await h.at(word('share', 'sky') - 700);
        await h.tap('[data-a="pc-theme"][data-v="sky"]', 0);
      } },
  ],
  outro: {
    vo: 'Go2FGym. Pick, lift, log. Free and open source, for your iPhone.',
    facts: ['Free and open source · for iPhone and iPad, in the free Scriptable app', 'The AI coach is optional, with your own Claude or OpenAI key'],
    url: 'gadominas.github.io/Go2FGym',
    fine: 'An invented training history, with the AI coach\'s answers scripted; the sports fact is a real Wikipedia entry. Not medical or coaching advice: train at your own risk, and check every weight. Not affiliated with Strava, Wikipedia, Anthropic or OpenAI.',
  },
};
