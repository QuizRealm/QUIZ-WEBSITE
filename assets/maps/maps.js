/* Mystery Maps content. Points and routes are [latitude, longitude]; country names match world.js.
   Routes, deserts, forests and other natural features are simplified sketches, drawn for play. */
(() => {
const EU = 'Austria,Belgium,Bulgaria,Croatia,Cyprus,Czechia,Denmark,Estonia,Finland,France,Germany,Greece,Hungary,Ireland,Italy,Latvia,Lithuania,Luxembourg,Malta,Netherlands,Poland,Portugal,Romania,Slovakia,Slovenia,Spain,Sweden';
const EUROPE = [-26, 45, 33, 72];
const list = s => s.split(',');
/* a country map: id, answer, decoys, countries, fact, icon shown after the answer, extra settings */
const C = (id, answer, decoys, names, fact, icon, extra = {}) => ({id, answer, decoys, fact, icon, layers: [{type: 'countries', names: list(names)}], ...extra});
const M = (id, answer, decoys, layers, fact, extra = {}) => ({id, answer, decoys, layers, fact, ...extra});
const dots = (points, extra = {}) => ({type: 'dots', points, ...extra});
const flow = (lines, extra = {}) => ({type: 'flow', lines, ...extra});
const arcs = (pairs, extra = {}) => ({type: 'arcs', pairs, ...extra});
const blobs = polys => ({type: 'blobs', polys});

const HUB = {NYC: [40.6, -73.8], LAX: [33.9, -118.4], LON: [51.5, -0.4], PAR: [49, 2.5], FRA: [50, 8.6], DXB: [25.2, 55.4], SIN: [1.4, 104], HKG: [22.3, 113.9], TYO: [35.5, 139.8], SYD: [-33.9, 151.2], GRU: [-23.4, -46.5], JNB: [-26.1, 28.2], DEL: [28.6, 77.1], PEK: [40.1, 116.6], MEX: [19.4, -99.1], IST: [41.3, 28.7], DOH: [25.3, 51.6], ANC: [61.2, -150], EZE: [-34.8, -58.5], CAI: [30.1, 31.4], NBO: [-1.3, 36.9], MOW: [55.9, 37.4], YYZ: [43.7, -79.6], ORD: [41.98, -87.9], MAD: [40.5, -3.6], BKK: [13.7, 100.7], ICN: [37.5, 126.4], AKL: [-37, 174.8], LOS: [6.6, 3.3], SCL: [-33.4, -70.8]};
const h = (a, b) => [HUB[a], HUB[b]];

window.MAPS = [
/* ---------- nature ---------- */
M('deserts', 'Great deserts', ['Places with the most volcanoes', 'Largest oil fields', 'Grasslands'], [blobs([
 [[32,-8],[34,10],[31,25],[30,33],[18,37],[14,30],[16,15],[15,0],[18,-16],[27,-13]],
 [[30,38],[29,48],[24,55],[17,55],[16,44],[25,37]],
 [[44,92],[46,105],[43,112],[38,108],[39,95]],
 [[41,77],[40,88],[37,88],[37,78]],
 [[-18,122],[-20,135],[-27,141],[-31,133],[-27,122]],
 [[-18,-70],[-22,-68],[-28,-70],[-23,-71]],
 [[-17,12],[-23,16],[-29,18],[-29,16],[-23,14]],
 [[-19,20],[-20,25],[-26,24],[-27,20]],
 [[28,69],[29,73],[25,73],[24,70]],
 [[38,-117],[35,-113],[29,-108],[27,-104],[32,-116]],
 [[-39,-71],[-42,-66],[-50,-69],[-50,-72],[-42,-71]],
 [[42,56],[44,62],[39,66],[37,57]]
])], 'The Sahara is about the size of the United States. Antarctica, not shaded here, is a desert too.', {easy: true, icon: '🐪', colour: '#f2b14c'}),
M('rainforests', 'Tropical rainforests', ['Coffee growing regions', 'Monsoon regions', 'Where tigers live'], [blobs([
 [[6,-60],[3,-50],[-3,-45],[-9,-55],[-14,-65],[-11,-75],[-2,-78],[3,-73]],
 [[5,9],[4,18],[3,28],[-3,29],[-6,22],[-5,12],[2,9]],
 [[6,95],[-3,103],[-6,106],[-2,102],[3,98]],
 [[6,117],[1,119],[-3,116],[-1,110],[2,110]],
 [[-1,131],[-3,141],[-9,147],[-8,139],[-4,133]],
 [[16,-92],[15,-84],[9,-79],[8,-83],[14,-91]],
 [[-13,49],[-19,48.5],[-25,47],[-20,48]],
 [[9,-13],[7,-8],[6,-3],[5,-7]]
])], 'Rainforests hug the equator. The Amazon is the largest.', {easy: true, icon: '🌳', colour: '#37d67a'}),
M('mountains', 'Great mountain ranges', ['Tectonic plate boundaries', 'Longest rivers', 'Ancient trade routes'], [flow([
 [[60,-150],[62,-142],[54,-128],[49,-117],[44,-111],[39,-106],[34,-106],[26,-106],[19,-99]],
 [[10,-73],[1,-78],[-10,-77],[-17,-69],[-24,-68],[-33,-70],[-42,-72],[-53,-71]],
 [[35,72],[34,77],[30,81],[28,87],[28,92],[28,96]],
 [[44,6],[46,8],[47,11],[47,14]],
 [[68,66],[62,59],[56,59],[51,58]],
 [[31,-8],[33,-4],[36,3],[36,8]],
 [[43,41],[42,45],[41,48]],
 [[37,45],[33,48],[29,53],[27,57]],
 [[-22,30],[-29,29],[-32,26]],
 [[-18,146],[-25,151],[-33,150],[-37,147]],
 [[35,-85],[39,-79],[43,-73],[47,-69]],
 [[61,7],[64,13],[68,18]],
 [[49,87],[46,94],[43,80],[41,75]]
], {ridge: true, still: true})], 'The Andes are the longest range on land; the Himalaya is the highest.', {easy: true, icon: '⛰️', colour: '#c9d6ea'}),
M('rivers', 'Longest rivers', ['Great railway lines', 'Bird migration routes', 'Oil pipelines'], [flow([
 [[-2.5,29],[0.3,32],[9,31],[15.6,32.5],[18,34],[24,32.9],[30,31.2],[31.5,31]],
 [[-14,-72],[-9,-75],[-4.4,-73.5],[-3.4,-64],[-3.1,-60],[-2.2,-54],[-0.5,-50]],
 [[33,91],[29,99],[28,104],[30,107],[30.6,114],[32,119],[31.5,121.5]],
 [[47.2,-95],[44,-93],[38.6,-90],[35,-90],[30,-91],[29,-89]],
 [[-11,26],[-3,26],[0.5,25],[2,21],[-1,17],[-4.3,15.3],[-6,12.3]],
 [[35,97],[36,104],[40,108],[40,111],[35,110],[35,114],[37.8,119]],
 [[55,97],[60,90],[66,87],[72,83]],
 [[47,83],[55,73],[61,69],[67,69],[72,73]],
 [[51,108],[58,115],[62,130],[70,125],[73,126]],
 [[48,120],[50,127],[48,135],[53,141]],
 [[57,33],[56,44],[55,49],[49,45],[46,48]],
 [[48,8],[48.2,16.4],[44.8,20.4],[44,26],[45.2,29.7]],
 [[10,-10],[13,-8],[16.8,-3],[14,1],[10,5],[5,6]],
 [[-19,-57],[-27,-58],[-34,-58.4]],
 [[31,80],[27,80],[25,85],[24,89],[22,90]],
 [[32,80],[35,75],[31,70],[27,68],[24,67.5]],
 [[34,95],[21,99],[18,102],[11,105],[10,106.5]],
 [[-36,148],[-34,142],[-35.5,139]],
 [[61,-116],[65,-125],[69,-134]]
], {width: 2})], 'The Nile and the Amazon compete for the title of longest river.', {easy: true, icon: '💧', colour: '#4cc2ff'}),
M('ice', 'Ice sheets and glaciers', ['Countries with polar bears', 'Coldest capital cities', 'Fresh water lakes'], [
 {type: 'countries', names: ['Antarctica', 'Greenland']},
 dots([[61,-140],[59,-136],[-49,-73],[-47,-74],[46.5,8],[64.4,-16.8],[78.5,16],[74,57],[79,90],[35.8,76],[38,73],[28,86.9],[-43.5,170],[60.5,6.5],[67.9,18.6],[-3,37.35],[63,-151],[81,-75],[-1,-78]], {size: 4})
], 'Antarctica and Greenland hold almost all the world’s glacier ice.', {easy: true, icon: '❄️', colour: '#bfefff'}),
M('volcanoes', 'Active volcanoes', ['Hot springs resorts', 'Diamond mines', 'Biggest waterfalls'], [dots([
 [19.4,-155.3],[19,-98.6],[19.5,-103.6],[14.5,-90.9],[10,-84.2],[4.9,-75.3],[-0.7,-78.4],[-16.4,-71.4],[-23.4,-67.7],[-39.4,-71.9],[46.2,-122.2],[61.3,-152.2],[54.8,-164],[51.9,179.6],[56,160.6],[53,158.8],[43,141],[35.4,138.7],[31.6,130.7],[15.1,120.4],[13.3,123.7],[1.4,124.7],[-6.1,105.4],[-7.5,110.4],[-8.3,118],[-8.4,115.5],[-4.3,152.2],[-19.5,169.4],[-39.3,175.6],[-37.5,177.2],[-20.6,-175.4],[-77.5,167.2],[63.6,-19.6],[64,-16.7],[37.7,15],[38.8,15.2],[40.8,14.4],[36.4,25.4],[28.6,-17.8],[14.9,-24.3],[4.2,9.2],[-1.5,29.2],[13.6,40.7],[-3.1,35.9],[-21.2,55.7],[16.7,-62.2],[13.3,-61.2]
], {size: 4, pulse: true, label: {0: 'Kīlauea', 11: 'Mount St. Helens', 17: 'Fuji', 22: 'Krakatoa', 36: 'Etna', 32: 'Eyjafjallajökull'}})], 'Many sit on the Pacific Ring of Fire.', {easy: true, icon: '🌋', colour: '#ff6b3d'}),
M('plates', 'Tectonic plate boundaries', ['Submarine internet cables', 'Warm ocean currents', 'Great trade routes'], [flow([
 [[84,0],[72,-6],[66,-17],[55,-35],[39,-29],[25,-45],[10,-43],[0,-18],[-15,-13],[-35,-16],[-54,0]],
 [[60,-150],[55,-160],[52,-175],[51,178],[55,163],[45,150],[35,141],[25,142],[12,145],[8,138],[0,132],[-6,150],[-11,165],[-22,170],[-22,-174],[-38,178],[-46,167],[-55,158],[-62,155]],
 [[60,-150],[50,-130],[40,-125],[32,-115],[23,-108],[18,-105],[14,-92],[8,-83],[2,-80],[-6,-81],[-20,-71],[-35,-73],[-46,-76],[-56,-68]],
 [[36,-25],[36,-6],[37,11],[38,16],[34,28],[37,36],[38,44],[28,55],[25,62],[34,72],[28,84],[24,94],[14,93],[2,95],[-9,105],[-11,120],[-7,130]],
 [[12,44],[14,56],[2,67],[-20,67],[-26,70],[-38,78],[-50,100],[-62,155]],
 [[23,-108],[10,-104],[-5,-103],[-20,-114],[-35,-111],[-55,-120],[-62,155]],
 [[30,33],[20,39],[12,44],[10,41],[0,36],[-8,34],[-15,35]]
], {width: 1.6})], 'Earthquakes and volcanoes cluster along these edges.', {icon: '⚡', colour: '#ff5470'}),
M('quakes', 'The strongest earthquakes since 1900', ['The largest meteor craters', 'Deepest ocean points', 'Worst volcanic eruptions'], [dots([
 [-38.1,-73],[61,-147.6],[3.3,95.9],[38.3,142.4],[52.6,160.1],[52.5,160.2],[-36.1,-72.9],[1,-81.5],[51.3,178.7],[28.4,96.5],[2.1,97.1],[2.3,93.1],[51.5,-175.4],[-4.4,101.4],[45,150],[-28.3,-70],[53.9,160.8]
], {size: 6, pulse: true, label: {0: 'Chile 1960, 9.5', 1: 'Alaska 1964', 2: 'Sumatra 2004', 3: 'Japan 2011'}})], 'The 1960 Chile earthquake, magnitude 9.5, is the largest ever recorded.', {icon: '〰️', colour: '#ff9f43'}),
M('corals', 'Coral reefs', ['Places with most sharks', 'Pearl trading ports', 'Surfing beaches'], [dots([
 [-11,143.5],[-14,145.5],[-17,147],[-19,149],[-21,152],[-23,152],[-20,119],[-23,113.6],[21,-157],[18,-87],[17,-88],[24.7,-81],[25,-77],[22,-79],[18,-77],[18.3,-65],[12,-70],[27,34],[22,38],[19,39],[13,42],[-6,39.5],[-12,45],[-16,50],[-21,56],[-5,55],[4,73],[10,73],[-6,71],[9,97],[5,119],[0,120],[-2,125],[-8,122],[-1,131],[-6,134],[10,124],[13,122],[24,124],[26,128],[-18,178],[-21,165],[-9,160],[7,151],[7,134],[-16,-150],[-9,-140],[2,157],[-14,-171],[9,-79.5],[-17,-39]
], {size: 3.5})], 'The Coral Triangle around Indonesia and the Philippines is the richest in species.', {icon: '🐠', colour: '#ff7eb6'}),
M('currents', 'Ocean currents', ['Jet streams', 'Whale migration', 'Cargo shipping lanes'], [
 flow([
  [[25,-80],[35,-75],[42,-55],[50,-30],[60,-10],[68,8]], [[20,121],[30,132],[36,145],[40,165],[42,-170],[45,-140]],
  [[-5,-35],[-15,-38],[-30,-48],[-38,-55]], [[-8,40],[-25,36],[-36,24]], [[-18,154],[-30,154],[-38,150]],
  [[12,-20],[12,-45],[15,-60],[20,-75]], [[12,-120],[10,-170],[12,140]]
 ], {colour: '#ff5a5a', width: 2.4}),
 flow([
  [[45,-128],[32,-120],[22,-112]], [[-40,-77],[-25,-72],[-8,-82],[-2,-95]], [[-34,16],[-22,11],[-8,8],[-2,0]],
  [[42,-12],[28,-17],[15,-22]], [[65,-57],[52,-53],[42,-50]], [[-55,-160],[-56,-100],[-58,-60],[-52,-20],[-50,40],[-52,100],[-55,160]], [[-35,110],[-25,108],[-15,105]]
 ], {colour: '#4aa8ff', width: 2.4})
], 'Red currents carry warm water away from the equator; blue ones bring cold water back.', {icon: '🌊', colour: '#4aa8ff', keepColours: true}),
M('winds', 'Prevailing winds', ['Ocean currents', 'Flight routes', 'Sailing race courses'], [{type: 'winds'}], 'Trade winds blow towards the west near the equator; westerlies blow east in the middle latitudes.', {icon: '💨', colour: '#b7e4ff'}),
M('cyclones', 'Where tropical cyclones form and travel', ['Tornado hotspots', 'Monsoon rainfall routes', 'Whale breeding areas'], [flow([
 [[12,-30],[15,-55],[22,-75],[30,-78],[40,-65]], [[13,-42],[18,-70],[24,-90],[30,-91]], [[13,-100],[17,-112],[21,-125]],
 [[10,150],[14,130],[22,122],[32,130],[38,145]], [[9,160],[13,135],[15,118],[20,106]], [[10,90],[17,88],[22,90]], [[12,70],[18,66],[22,62]],
 [[-10,90],[-16,70],[-22,55],[-30,58]], [[-11,122],[-17,115],[-27,114]], [[-12,155],[-19,150],[-26,158]], [[-10,-175],[-18,-165],[-28,-158]]
], {width: 2.2, swirl: true})], 'They start over warm tropical seas, and almost never right on the equator.', {icon: '🌀', colour: '#9fd8ff'}),
M('flyways', 'Bird migration flyways', ['Long-haul flight paths', 'Ocean currents', 'Ancient human migrations'], [flow([
 [[68,-150],[45,-122],[20,-105],[0,-80],[-35,-72]], [[70,-110],[45,-98],[25,-97],[5,-75],[-25,-58]], [[72,-75],[42,-74],[25,-80],[8,-62],[-30,-52]],
 [[75,-30],[55,-5],[36,-6],[15,-16],[-30,18]], [[70,40],[45,30],[31,32],[5,34],[-30,28]], [[70,80],[45,68],[28,68],[10,76]],
 [[70,140],[40,122],[18,112],[-5,120],[-35,145]], [[70,170],[35,140],[-5,150],[-40,175]]
], {width: 2, dashed: true})], 'Billions of birds follow these broad routes between summer and winter homes.', {icon: '🐦', colour: '#ffe08a'}),
/* ---------- people and movement ---------- */
M('flights', 'Busy long-haul flight routes', ['Submarine internet cables', 'Bird migration', 'Satellite paths'], [arcs([
 h('NYC','LON'),h('NYC','PAR'),h('LAX','TYO'),h('LAX','SYD'),h('LON','DXB'),h('LON','SIN'),h('LON','HKG'),h('DXB','SYD'),h('DXB','NYC'),h('FRA','PEK'),h('PAR','GRU'),h('LON','JNB'),h('DEL','LON'),h('SIN','SYD'),h('HKG','LAX'),h('TYO','PAR'),h('MAD','EZE'),h('IST','ORD'),h('DOH','AKL'),h('NYC','GRU'),h('MEX','MAD'),h('PEK','NYC'),h('ICN','LAX'),h('BKK','FRA'),h('NBO','LON'),h('CAI','JNB'),h('LOS','NYC'),h('SCL','SYD'),h('YYZ','DEL'),h('ANC','TYO'),h('MOW','PEK')
])], 'Curves follow the shortest path over a round Earth, so many bend towards the poles.', {easy: true, icon: '✈️', colour: '#ffe9a8'}),
M('airports', 'Major airport hubs', ['Capital cities', 'Financial centres', 'Olympic host cities'], [dots([
 [33.6,-84.4],[25.3,55.4],[32.9,-97],[35.5,139.8],[51.5,-0.45],[39.9,-104.7],[41.3,28.7],[33.9,-118.4],[41.98,-87.9],[28.6,77.1],[49,2.55],[23.4,113.3],[1.36,103.99],[40.1,116.6],[52.3,4.76],[40.5,-3.6],[13.7,100.75],[40.64,-73.8],[22.3,113.9],[37.46,126.44],[50.04,8.56],[35.5,-80.9],[28.4,-81.3],[36.1,-115.15],[19.1,72.87],[31.15,121.8],[25.8,-80.3],[47.45,-122.3],[-23.4,-46.5],[19.4,-99.07],[25.26,51.6],[-33.94,151.18],[43.68,-79.6],[-26.14,28.24],[55.97,37.4],[-6.13,106.65],[2.75,101.7],[30.1,31.4]
], {size: 4.5, pulse: true, label: {0: 'Atlanta', 1: 'Dubai', 4: 'London Heathrow', 3: 'Tokyo Haneda'}})], 'Atlanta and Dubai are among the busiest in the world.', {icon: '🛫', colour: '#ff8fa3'}),
M('shipping', 'Main shipping lanes', ['Submarine internet cables', 'Warm ocean currents', 'Cruise holiday routes'], [
 flow([
  [[31.2,121.8],[22,115],[12,110],[1.3,104],[5,97],[6,80],[12,50],[13,43],[27,34],[31,32.3],[34,20],[37,5],[36,-6],[43,-10],[49,-5],[51,2],[52,4]],
  [[31.2,121.8],[35,140],[42,170],[45,-160],[40,-130],[34,-119]],
  [[51,2],[49,-10],[45,-40],[41,-71]], [[34,-119],[20,-108],[9,-79.5],[15,-76],[25,-80],[34,-75],[41,-71]],
  [[27,50],[25,57],[16,55],[6,80]], [[1.3,104],[-7,105],[-20,80],[-35,30],[-35,18],[-10,-5],[15,-20],[36,-10]],
  [[-23,-43],[-5,-32],[15,-20]], [[1.3,104],[-8,115],[-20,120],[-36,145]]
 ], {width: 2, movers: '●'}),
 dots([[31,32.3],[9,-79.6],[1.4,103],[26.5,56.5],[12.6,43.3],[36,-5.6],[41,29]], {size: 6, pulse: true, label: {0: 'Suez', 1: 'Panama', 2: 'Malacca', 3: 'Hormuz'}})
], 'A few narrow passages, such as Suez, Panama and Malacca, carry much of world trade.', {icon: '🚢', colour: '#ff9d2e'}),
M('cables', 'Submarine internet cables', ['Main shipping lanes', 'Oil pipelines', 'Deep ocean currents'], [flow([
 [[40.5,-74],[42,-50],[50,-6]], [[39,-75],[38,-40],[43,-9]], [[36.9,-76],[40,-35],[44,-1]], [[25.8,-80],[10,-55],[-4,-38],[-23,-43]], [[-4,-38],[15,-22],[38.7,-9]],
 [[38.7,-9],[36,-6],[38,12],[32,30],[28,33],[12,44],[17,56],[19,72.8],[6,80],[6,95],[1.3,103.8],[12,110],[22,114],[31,122],[35,140]],
 [[35,140],[45,170],[50,-160],[45.5,-124]], [[35,140],[30,-170],[21,-158],[34,-119]], [[21,-158],[0,-170],[-34,151]], [[-34,151],[-37,175],[-18,178],[21,-158]],
 [[38.7,-9],[28,-15],[14,-17],[5,-5],[6,3],[-9,13],[-34,18],[-30,32],[-4,40],[2,45],[12,44]],
 [[1.3,103.8],[-6,106],[-22,114],[-32,116]], [[-23,-43],[-35,-57]], [[34,-119],[10,-90],[-12,-77],[-33,-71]]
], {width: 1.3, pulses: true})], 'Almost all data between continents travels through cables on the sea floor, not by satellite.', {icon: '💡', colour: '#45e0d0'}),
M('ports', 'Biggest container ports', ['Largest fishing harbours', 'Naval bases', 'Cruise ship stops'], [dots([
 [31.35,121.6],[1.26,103.8],[29.9,122],[22.55,114.1],[36.05,120.3],[23.1,113.5],[35.1,129.05],[39,117.8],[25,55.1],[33.75,-118.25],[51.95,4.1],[22.3,114.1],[3,101.35],[51.28,4.32],[38.9,121.6],[24.45,118.1],[22.6,120.3],[53.54,9.95],[40.7,-74.1],[1.36,103.55],[13.1,100.9],[10.8,106.75],[35.45,139.65],[18.95,72.95],[22.75,69.7],[35.9,-5.4],[39.45,-0.32],[37.95,23.6],[31.2,29.9],[-23.95,-46.3],[9.35,-79.9],[7,79.85]
], {size: 5, pulse: true, label: {0: 'Shanghai', 1: 'Singapore', 10: 'Rotterdam', 9: 'Los Angeles'}})], 'Most of the busiest container ports are in Asia.', {icon: '⚓', colour: '#ffb74a'}),
M('finance', 'Leading financial centres', ['Cities with most museums', 'Biggest airports', 'Fashion capitals'], [
 arcs([h('NYC','LON'),h('LON','HKG'),h('HKG','NYC'),h('LON','SIN'),h('TYO','NYC'),h('LON','DXB')]),
 dots([[40.7,-74],[51.5,-0.1],[22.3,114.2],[1.3,103.85],[37.8,-122.4],[31.2,121.5],[41.9,-87.6],[34,-118.2],[22.5,114.05],[37.55,126.98],[50.1,8.68],[35.68,139.76],[25.2,55.27],[47.37,8.54],[48.85,2.35],[39.9,116.4],[42.36,-71.06],[38.9,-77],[46.2,6.15],[43.65,-79.38]], {size: 5, pulse: true, label: {0: 'New York', 1: 'London', 2: 'Hong Kong', 3: 'Singapore'}})
], 'Money moves around the clock as markets open from Asia to America.', {icon: '💰', colour: '#ffd54a'}),
M('megacities', 'Cities with over 10 million people', ['Capital cities', 'Former Olympic hosts', 'Largest airports'], [dots([
 [35.68,139.7],[28.6,77.2],[31.23,121.47],[23.8,90.4],[-23.55,-46.63],[30.04,31.24],[19.43,-99.13],[39.9,116.4],[19.07,72.88],[34.69,135.5],[29.56,106.55],[24.86,67],[6.52,3.38],[-4.32,15.31],[41.01,28.98],[-34.6,-58.38],[22.57,88.36],[31.55,74.34],[23.13,113.26],[39.08,117.2],[-22.9,-43.2],[22.54,114.06],[55.75,37.62],[12.97,77.59],[13.08,80.27],[-6.2,106.85],[48.86,2.35],[-12.05,-77.04],[37.57,126.98],[14.6,121],[40.71,-74],[51.5,-0.12],[13.75,100.5],[17.38,78.48],[34.05,-118.24],[4.71,-74.07],[30.57,104.07],[35.69,51.39]
], {size: 5, pulse: true, label: {0: 'Tokyo', 1: 'Delhi', 2: 'Shanghai', 4: 'São Paulo'}})], 'Most megacities are in Asia.', {icon: '🏙️', colour: '#ffcf6e'}),
M('population', 'Countries with over 100 million people', ['Largest countries by area', 'Biggest economies', 'Countries with most coastline'], [{type: 'countries', names: list('India,China,United States of America,Indonesia,Pakistan,Nigeria,Brazil,Bangladesh,Russia,Ethiopia,Mexico,Japan,Egypt,Philippines,Dem. Rep. Congo,Vietnam')}], 'Together these countries hold well over half of humanity.', {icon: '👥', colour: '#ff8a65'}),
M('satellites', 'Satellite orbits seen on a flat map', ['Flight paths', 'Radio waves', 'Wind patterns'], [{type: 'orbits'}], 'A tilted circular orbit looks like a wave on a flat map.', {easy: true, icon: '🛰️', colour: '#cfe3ff'}),
M('launch', 'Space launch sites', ['Giant telescopes', 'Nuclear power stations', 'Polar research bases'], [dots([
 [28.5,-80.6],[34.7,-120.6],[25.99,-97.15],[37.9,-75.5],[57.4,-152.3],[5.2,-52.77],[45.9,63.3],[62.9,40.6],[51.9,128.3],[40.96,100.3],[38.85,111.6],[28.25,102],[19.6,110.95],[13.7,80.2],[30.4,130.97],[31.25,131.08],[34.43,127.5],[-39.26,177.86],[35.23,53.9],[39.66,124.7],[31.88,34.68]
], {size: 5, pulse: true, label: {0: 'Cape Canaveral', 5: 'Kourou', 6: 'Baikonur', 13: 'Sriharikota'}})], 'Sites near the equator get an extra push from the Earth’s spin.', {icon: '🚀', colour: '#ff7a59'}),
M('observatories', 'Great astronomical observatories', ['Space launch sites', 'Highest villages', 'Earthquake monitoring stations'], [dots([
 [19.82,-155.47],[-24.63,-70.4],[-23.02,-67.75],[-29.26,-70.73],[-30.24,-70.74],[28.76,-17.89],[28.3,-16.5],[-32.38,20.81],[-31.27,149.06],[31.96,-111.6],[32.7,-109.87],[30.67,-104.02],[37.34,-121.64],[33.36,-116.86],[32.78,78.96],[43.65,41.44],[37.07,-6.36],[37.22,-2.55],[26.7,100.03],[-90,0]
], {size: 5, pulse: true, label: {0: 'Mauna Kea', 2: 'ALMA', 5: 'La Palma', 7: 'SALT'}})], 'Astronomers choose high, dry, dark places.', {icon: '🔭', colour: '#b9a6ff'}),
M('wonders', 'The New Seven Wonders of the World', ['Oldest universities', 'Largest religious buildings', 'Most visited museums'], [dots([
 [20.68,-88.57],[-22.95,-43.21],[41.89,12.49],[40.43,116.57],[-13.16,-72.55],[30.33,35.44],[27.17,78.04]
], {size: 8, pulse: true, label: {0: 'Chichén Itzá', 1: 'Christ the Redeemer', 2: 'Colosseum', 3: 'Great Wall', 4: 'Machu Picchu', 5: 'Petra', 6: 'Taj Mahal'}})], 'They were chosen by a worldwide public vote announced in 2007.', {icon: '🏛️', colour: '#ffd27a'}),
M('silkroad', 'The Silk Road trade routes', ['Marco Polo’s holiday', 'Modern oil pipelines', 'The Mongol postal system only'], [flow([
 [[34.3,108.9],[36,104],[40,95],[39.5,76],[41,69],[39.65,66.96],[37.6,62],[35.7,51.4],[33.3,44.4],[36.2,37.2],[41,29],[45.4,12.3],[41.9,12.5]],
 [[40,95],[43,89],[44,81],[43,68],[47,52],[47,40],[45,36],[41,29]],
 [[22.5,114],[10,107],[1.4,103],[6,80],[11,75],[12.8,45],[22,39],[30,32.6],[31.2,29.9]]
], {width: 2.2, movers: '●'})], 'A web of land and sea routes linked China with the Mediterranean for well over a thousand years.', {view: [-10, 130, -10, 55], icon: '🐫', colour: '#e6b566'}),
M('magellan', 'The first voyage around the world', ['Columbus’s four voyages', 'Captain Cook’s voyages', 'A modern cruise route'], [
 flow([[[37.4,-6],[28,-16],[15,-24],[-8,-34],[-23,-43],[-35,-56],[-49,-68],[-53,-70],[-40,-80],[-18,-105],[0,-140],[13,145],[10.3,124],[1,127],[-9,125],[-35,60],[-36,20],[-10,-10],[15,-26],[37.4,-6]]], {width: 2.4, movers: '⛵'}),
 dots([[37.4,-6],[-53,-70],[10.3,124],[0.7,127.4]], {size: 6, label: {0: 'Spain, 1519–1522', 1: 'Strait of Magellan', 2: 'Magellan dies, 1521'}})
], 'Magellan led it out; Elcano brought one surviving ship home in 1522.', {icon: '🧭', colour: '#ffd166', keepView: true}),
/* ---------- countries ---------- */
C('driveleft', 'Countries that drive on the left', ['Former British colonies', 'Countries with a monarch', 'Island nations'], 'United Kingdom,Ireland,Cyprus,Malta,India,Pakistan,Bangladesh,Sri Lanka,Nepal,Bhutan,Thailand,Malaysia,Singapore,Brunei,Indonesia,Timor-Leste,Japan,Australia,New Zealand,Papua New Guinea,Fiji,Solomon Is.,Samoa,Tonga,Kiribati,Nauru,South Africa,Namibia,Botswana,Zimbabwe,Zambia,Malawi,Mozambique,Tanzania,Kenya,Uganda,Lesotho,eSwatini,Mauritius,Seychelles,Maldives,Guyana,Suriname,Jamaica,Bahamas,Barbados,Trinidad and Tobago,Saint Lucia,St. Vin. and Gren.,Grenada,Dominica,St. Kitts and Nevis,Antigua and Barb.', 'Roughly a third of the world’s people live where traffic keeps left.', '🚗', {easy: true, colour: '#6ee7ff'}),
C('monarchies', 'Countries with a monarch', ['Countries that drive on the left', 'Oil exporting countries', 'Countries without a president or army'], 'United Kingdom,Canada,Australia,New Zealand,Jamaica,Bahamas,Belize,Grenada,Papua New Guinea,Solomon Is.,Saint Lucia,St. Vin. and Gren.,Antigua and Barb.,St. Kitts and Nevis,Spain,Netherlands,Belgium,Luxembourg,Denmark,Norway,Sweden,Liechtenstein,Monaco,Andorra,Vatican,Morocco,Lesotho,eSwatini,Saudi Arabia,Jordan,Kuwait,Bahrain,Qatar,United Arab Emirates,Oman,Brunei,Malaysia,Thailand,Cambodia,Bhutan,Japan,Tonga', 'Kings, queens, emirs, sultans, an emperor and a pope are all counted.', '👑', {colour: '#ffd54a'}),
C('landlocked', 'Landlocked countries', ['Countries without a navy or port city', 'Mountain countries', 'Countries with no airport'], 'Afghanistan,Andorra,Armenia,Austria,Azerbaijan,Belarus,Bhutan,Bolivia,Botswana,Burkina Faso,Burundi,Central African Rep.,Chad,Czechia,eSwatini,Ethiopia,Hungary,Kazakhstan,Kosovo,Kyrgyzstan,Laos,Lesotho,Liechtenstein,Luxembourg,Malawi,Mali,Moldova,Mongolia,Nepal,Niger,Macedonia,Paraguay,Rwanda,San Marino,Serbia,Slovakia,S. Sudan,Switzerland,Tajikistan,Turkmenistan,Uganda,Uzbekistan,Vatican,Zambia,Zimbabwe', 'None of them has a coast on the ocean.', '🏔️', {easy: true, colour: '#c3f584'}),
C('euro', 'Countries that use the euro', ['European Union members', 'Schengen Area members', 'NATO members in Europe'], 'Austria,Belgium,Bulgaria,Croatia,Cyprus,Estonia,Finland,France,Germany,Greece,Ireland,Italy,Latvia,Lithuania,Luxembourg,Malta,Netherlands,Portugal,Slovakia,Slovenia,Spain', 'Bulgaria became the 21st member of the euro area on 1 January 2026.', '💶', {view: EUROPE, colour: '#ffd54a'}),
C('eu', 'European Union members', ['Countries that use the euro', 'Schengen Area members', 'Eurovision hosts'], EU, 'The EU has 27 members.', '⭐', {view: EUROPE, easy: true, colour: '#5b8cff'}),
C('schengen', 'Schengen Area: travel without border checks', ['European Union members', 'Countries that use the euro', 'NATO members in Europe'], 'Austria,Belgium,Bulgaria,Croatia,Czechia,Denmark,Estonia,Finland,France,Germany,Greece,Hungary,Iceland,Italy,Latvia,Liechtenstein,Lithuania,Luxembourg,Malta,Netherlands,Norway,Poland,Portugal,Romania,Slovakia,Slovenia,Spain,Sweden,Switzerland', 'It includes four countries outside the EU and leaves out Ireland and Cyprus.', '🛂', {view: EUROPE, colour: '#7ee0c3'}),
C('nato', 'NATO members', ['European Union members and friends', 'Countries with English lessons', 'Nuclear-armed states and allies'], 'Albania,Belgium,Bulgaria,Canada,Croatia,Czechia,Denmark,Estonia,Finland,France,Germany,Greece,Hungary,Iceland,Italy,Latvia,Lithuania,Luxembourg,Montenegro,Netherlands,Macedonia,Norway,Poland,Portugal,Romania,Slovakia,Slovenia,Spain,Sweden,Turkey,United Kingdom,United States of America', 'Sweden joined in 2024 as the 32nd member.', '🛡️', {colour: '#6ea8ff'}),
C('equator', 'Countries the equator runs through', ['Rainforest countries', 'Countries with no winter or summer', 'Coffee producers'], 'Ecuador,Colombia,Brazil,São Tomé and Principe,Gabon,Congo,Dem. Rep. Congo,Uganda,Kenya,Somalia,Maldives,Indonesia,Kiribati', 'Thirteen countries have the equator crossing their territory or waters.', '☀️', {easy: true, colour: '#ffb02e', equator: true}),
C('spanish', 'Spanish is an official language', ['Countries colonised by Portugal', 'Countries that play baseball', 'Catholic majority countries'], 'Spain,Mexico,Guatemala,Honduras,El Salvador,Nicaragua,Costa Rica,Panama,Cuba,Dominican Rep.,Colombia,Venezuela,Ecuador,Peru,Bolivia,Chile,Argentina,Uruguay,Paraguay,Eq. Guinea,Puerto Rico', 'Equatorial Guinea is the Spanish-speaking country in Africa.', '💬', {easy: true, colour: '#ff9f43'}),
C('portuguese', 'Portuguese is an official language', ['Spanish is an official language', 'Countries famous for football', 'Former French colonies'], 'Portugal,Brazil,Angola,Mozambique,Guinea-Bissau,Cabo Verde,São Tomé and Principe,Timor-Leste,Eq. Guinea', 'It is spoken on four continents.', '💬', {colour: '#5ee6a8'}),
C('arab', 'Members of the Arab League', ['Countries with deserts', 'Oil exporting countries', 'Muslim majority countries'], 'Algeria,Bahrain,Comoros,Djibouti,Egypt,Iraq,Jordan,Kuwait,Lebanon,Libya,Mauritania,Morocco,Oman,Palestine,Qatar,Saudi Arabia,Somalia,Sudan,Syria,Tunisia,United Arab Emirates,Yemen', 'The league has 22 members across Africa and Asia.', '🤝', {colour: '#7ee081'}),
C('realms', 'Countries that share Britain’s King', ['Commonwealth members', 'Countries that drive on the left', 'Countries that play cricket'], 'United Kingdom,Canada,Australia,New Zealand,Jamaica,Bahamas,Belize,Grenada,Papua New Guinea,Solomon Is.,Saint Lucia,St. Vin. and Gren.,Antigua and Barb.,St. Kitts and Nevis', 'Charles III is head of state of 15 countries, including tiny Tuvalu.', '👑', {colour: '#d6a8ff'}),
C('worldcup', 'Men’s FIFA World Cup host countries', ['Summer Olympic host countries', 'World Cup winners', 'Countries with the biggest stadiums'], 'Uruguay,Italy,France,Brazil,Switzerland,Sweden,Chile,United Kingdom,Mexico,Germany,Argentina,Spain,United States of America,South Korea,Japan,South Africa,Russia,Qatar,Canada', 'The 2026 tournament was shared by Canada, Mexico and the United States.', '⚽', {colour: '#8ef06a'}),
C('olympics', 'Summer Olympic host countries', ['Men’s FIFA World Cup hosts', 'Countries with most gold medals', 'Winter Olympic hosts'], 'Greece,France,United States of America,United Kingdom,Sweden,Belgium,Netherlands,Germany,Finland,Australia,Italy,Japan,Mexico,Canada,Russia,South Korea,Spain,China,Brazil', 'Africa has not yet hosted the Summer Games.', '🏅', {colour: '#ffd54a'}),
C('imperial', 'Countries not officially on the metric system', ['Countries that drive on the right', 'Countries that never used the dollar', 'Countries without daylight saving'], 'United States of America,Liberia,Myanmar', 'Only three countries are usually listed.', '📏', {colour: '#ff6f91'}),
C('chinaborders', 'Countries that border China', ['Countries on the Silk Road', 'Himalayan countries', 'Former Soviet republics'], 'Afghanistan,Bhutan,India,Kazakhstan,Kyrgyzstan,Laos,Mongolia,Myanmar,Nepal,North Korea,Pakistan,Russia,Tajikistan,Vietnam', 'China has 14 land neighbours, as many as Russia.', '🧱', {view: [40, 150, 0, 60], colour: '#ff7a59'}),
C('stans', 'Countries whose names end in “-stan”', ['Former Soviet republics', 'Landlocked Asian countries', 'Countries on the Silk Road'], 'Afghanistan,Kazakhstan,Kyrgyzstan,Pakistan,Tajikistan,Turkmenistan,Uzbekistan', 'The ending means “land of” in Persian.', '🔤', {view: [30, 100, 15, 58], colour: '#f7c948'}),
C('moon', 'Countries that have made a soft landing on the Moon', ['Countries that can build jet engines', 'Countries with space telescopes', 'Permanent UN Security Council members'], 'Russia,United States of America,China,India,Japan', 'The Soviet Union was first, in 1966. India and Japan joined in 2023 and 2024.', '🌙', {colour: '#dfe6ff'}),
C('nukes', 'Countries with nuclear weapons', ['Countries with nuclear power stations', 'Biggest military budgets', 'Permanent UN Security Council members'], 'United States of America,Russia,United Kingdom,France,China,India,Pakistan,North Korea,Israel', 'Nine states are believed to have them; Israel has never confirmed it.', '☢️', {colour: '#ff5470'}),
C('asean', 'ASEAN member states', ['Countries that grow the most rice', 'Countries in the Pacific Ring of Fire', 'Countries with monsoons'], 'Brunei,Cambodia,Indonesia,Laos,Malaysia,Myanmar,Philippines,Singapore,Thailand,Vietnam,Timor-Leste', 'Timor-Leste became the eleventh member in 2025.', '🤝', {view: [85, 145, -15, 30], colour: '#5eead4'})
];
})();
