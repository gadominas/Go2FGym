// Go2FGym's intro video (repo-site › VIDEO.md › 1b): the real script in the Scriptable emulator with the scenario's
// invented history and the bundled exercise photos. Pick the muscles, see how an exercise is done, then the logged
// history with the AI coach's review. AI answers come from docs/site/scenario.js.
'use strict';
const tapPlate = (h, g) => h.tap(`[data-a="plate"][data-v="${g}"]`, 450);
module.exports = {
  emulator: true,
  caption: 'Muscles picked, an exercise demo, then the history and the AI coach review, sped up.',
  shot: { id: 'video' },
  settle: 3600,
  run: async (h) => {
    await h.wait(1800);
    await tapPlate(h, 'chest'); await tapPlate(h, 'shoulders'); await tapPlate(h, 'core'); await h.wait(1600);
    await h.tap('[data-a="browse"]', 2200);
    await h.tap('[data-a="open"][data-v="Dumbbell_Bench_Press"]', 0); await h.wait(4200);
    await h.scrollTo(380, 2000); await h.wait(1800);
    await h.tap('[data-a="close-detail"]', 900);
    await h.tap('[data-a="tab"][data-v="history"]', 2200);
    const y = await h.page.evaluate(() => { const c = document.querySelector('.coach'); return c ? c.getBoundingClientRect().top + scrollY - 90 : 500; });
    await h.scrollTo(y, 2200); await h.wait(4200);
    await h.scrollTo(y + 420, 2400); await h.wait(3600);
  },
};
