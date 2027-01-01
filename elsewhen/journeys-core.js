/* "Live one life" for the other worlds. Same shape as journey-ww1.js.
   countries: [[arrival line per traveller], question, [label, [money, freedom, safety, conscience], outcome], [same]] */
window.lives = (id, people, routes, countries) => {
  (window.JOURNEYS ||= {})[id] = {
    meters: ['Money', 'Freedom', 'Safety', 'Conscience'],
    people: people.map(([pid, name, papers, home, start, bio], i) => ({id: pid, name, picture: 'person-' + i, papers, home, start, bio})),
    routes,
    echoes: [],
    countries: Object.fromEntries(Object.entries(countries).map(([c, [arrive, q, a, b]]) => [c, {arrive, choice: [q, [a, b]]}]))
  };
};
