/* The harsh science-fiction layer. Rewrites only the imagined text; "What really happened" is left as it was.
   data per country: [lead, politics, economy, technology, rights], each of the last four "headline|text". */
window.extreme = (id, ending, data) => {
  const s = window.STORIES[id];
  if (ending) s.opening[s.opening.length - 1][5] = ending;
  const slots = [[0, 'x-state'], [2, null], [6, 'x-machine'], [7, 'x-purge']];
  for (const c of s.countries) {
    const x = data[c.id];
    if (!x) continue;
    c.lead = x[0];
    slots.forEach(([k, picture], i) => {
      const [headline, text] = x[i + 1].split('|');
      if (picture) c.sectors[k][1] = picture;
      c.sectors[k][2] = headline;
      c.sectors[k][3] = text;
    });
  }
};
