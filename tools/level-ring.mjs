// Level the ladder of pull by measurement: render the first ring offline in headless Chrome, meter
// each rung by ITU-R BS.1770 (js/loudness.js), and find the trims that bring the four rungs to one
// loudness. It prints them, to be copied into RUNG_TRIM_DB in js/alarm.js, and then the whole ring
// stage by stage as it stands. tests/verify-browser.mjs checks the trims in use on every run.
//
//   node tools/level-ring.mjs
import { withPage, addScript } from '../tests/chrome.mjs';

await withPage(async ({ cdp }) => {
  await addScript(cdp, 'js/loudness.js');
  const levelled = await cdp.evaluate('window.__RH_DEBUG__.ring.level(4)');
  console.log('Trims that level the rungs (dB), for RUNG_TRIM_DB in js/alarm.js:');
  console.log(JSON.stringify(levelled.trims, null, 2));
  console.log(`With them the rungs lie within ${levelled.spreadDb.toFixed(2)} dB of one another.`);

  const ring = await cdp.evaluate('window.__RH_DEBUG__.ring.measure({ seconds: 70 })');
  console.log('\nThe ring as it stands, with the trims in js/alarm.js:');
  console.table(
    ring.rows.map((r) => ({ stage: r.stage, chord: r.symbol, from: r.start, to: r.end, LUFS: Number(r.lufs.toFixed(2)) }))
  );
  console.log(`Whole: ${ring.integrated.toFixed(2)} LUFS integrated, sample peak ${ring.peakDb.toFixed(2)} dBFS.`);
});
