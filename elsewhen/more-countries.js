/* Ten more countries for each world, written in a short form.
   @id|name|lat,lon|cover|ruled by|lead|stat=value;...      then one line per sector:
   P politics, B borders, E economy, R religion, C cities, D daily life, T technology, H rights.  letter[picture] headline|in this world|what really happened
   ?question|*right|wrong|wrong|why        =question|answer>reply|answer>reply|answer>reply */
window.moreCountries = (id, pics, text) => {
  const s = id === 'ww1' ? window.STORY : window.STORIES[id]; if (!s) return;
  const KIND = {P: 'Politics', B: 'Borders', E: 'Economy', R: 'Religion', C: 'Cities', D: 'Daily life', T: 'Technology', H: 'Rights'};
  let c;
  for (const line of text.trim().split('\n').map(l => l.trim()).filter(Boolean)) {
    const mark = line[0], parts = line.slice(1).split('|').map(p => p.trim());
    if (mark === '@') {
      c = {id: parts[0], name: parts[1], at: parts[2].split(',').map(Number), cover: parts[3], ruled: parts[4], lead: parts[5], stats: parts[6].split(';').map(x => x.split('=').map(y => y.trim())), sectors: [], quiz: [], extra: true};
      s.countries.push(c);
    } else if (mark === '?') {
      const why = parts.pop(), q = parts.shift(), right = parts.findIndex(p => p[0] === '*');
      c.quiz.push([q, parts.map(p => p.replace(/^\*/, '')), right, why]);
    } else if (mark === '=') c.talk = [parts.shift(), parts.map(p => p.split('>').map(x => x.trim()))];
    else {
      const own = line.match(/^(\w)\[([\w-]+)\]\s*(.*)$/), rest = (own ? own[3] : line.slice(1)).split('|').map(p => p.trim());
      c.sectors.push([KIND[mark], own ? own[2] : pics[mark], ...rest]);
    }
  }
};
