// Go2FGym's intro video (repo-site › VIDEO.md › 1b): the real script in the Scriptable emulator with the scenario's
// invented history and the bundled exercise photos. Pick the muscles, let the AI coach build the workout, see how an
// exercise is done, log a set, then the coach's review and Saturday's achievement card. AI answers come from
// docs/site/scenario.js, with a pause like a model's.
'use strict';
const tapPlate = (h, g) => h.tap(`[data-a="plate"][data-v="${g}"]`, 450);
const top = (sel, off) => `(() => { const e = document.querySelector(${JSON.stringify(sel)}); return e ? e.getBoundingClientRect().top + scrollY - ${off} : 0; })()`;
const scrollToEl = async (h, sel, off, ms) => h.scrollTo(await h.page.evaluate(top(sel, off)), ms);

// The scenario's own Claude fixture, answered after a pause like a model's, so "Building…" shows.
let claude = null;
const scenarioClaude = () => claude || (claude = require('./scenario').fixtures({ id: 'video' }).routes.find((r) => r.match === 'api.anthropic.com/v1/messages').respond);
const slowClaude = { match: 'api.anthropic.com/v1/messages', respond: (req) => Object.assign(scenarioClaude()(req), { delay: 1600 }) };

module.exports = {
  emulator: true,
  caption: 'Muscles picked, a workout built by the AI coach, a set logged, then the coach’s review and an achievement card.',
  shot: { id: 'video' },
  routes: [slowClaude],
  settle: 3600,
  run: async (h) => {
    await h.wait(1400);
    await tapPlate(h, 'legs'); await tapPlate(h, 'glutes'); await tapPlate(h, 'core'); await h.wait(1200);
    // the AI coach builds the workout
    await h.tap('[data-a="builder"]', 2000);
    await h.tap('header [data-a="build"]', 0);
    await h.until('!!document.querySelector(\'[data-a="plan-start"]\')', 20000);
    await h.wait(2600);
    await scrollToEl(h, '.plan-ex', 150, 1600); await h.wait(1600);
    // how an exercise is done
    await h.tap('[data-a="preview"][data-v="Romanian_Deadlift"]', 0);
    await h.until('[...document.querySelectorAll("#pv img")].some((i) => i.complete && i.naturalWidth > 0)', 10000);
    await h.wait(3400);
    await h.tap('#pv .pv-x', 700);
    // start it and log the first set: the rest timer starts
    await h.scrollTo(0, 500);
    await h.tap('header [data-a="plan-start"]', 0);
    await h.until('!!document.querySelector(\'[data-a="done"][data-v="0:0"]\')', 10000);
    await h.wait(2600);
    await h.tap('[data-a="done"][data-v="0:0"]', 3200);
    // the coach's review of the last workout
    await h.tap('[data-a="tab"][data-v="history"]', 1800);
    await scrollToEl(h, '.coach', 90, 1800); await h.wait(3400);
    await scrollToEl(h, '.coach .focus-row', 260, 1600); await h.wait(2600);
    // Saturday's leg day as an achievement card, on that morning's sky
    await h.scrollTo(0, 900);
    await h.tap('[data-a="cal-day"][data-v="2026-10-24"]', 700);
    if (!(await h.page.$('[data-a="ach-open"][data-v="s20261024"]'))) await h.tap('[data-a="sess"][data-v="s20261024"]', 700);
    await h.page.evaluate(() => { const b = document.querySelector('[data-a="ach-open"][data-v="s20261024"]'); if (b) b.scrollIntoView({ block: 'center' }); });
    await h.wait(900);
    await h.tap('[data-a="ach-open"][data-v="s20261024"]', 1600);
    await h.tap('[data-a="pc-theme"][data-v="sky"]', 4600);
  },
};
