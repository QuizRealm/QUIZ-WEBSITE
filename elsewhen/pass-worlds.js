/* Border Pass for the other nine worlds. The true answers, the real history and the pictures come from the story files.
   #id|question above the answers|introduction
   ~region|lat,lon,distance|reward picture (country:sector)|reward line
   country:sector|w worse, b better, m mixed|the convincing wrong answer
   >first cause|...|last effect
   !place|lat,lon|picture|headline|situation        =choice|what happens */
window.PASSES = (() => {
const KIND = {P: 'Politics', B: 'Borders', E: 'Economy', R: 'Religion', C: 'Cities', D: 'Daily life', T: 'Technology', H: 'Rights'};
const out = {}; let w, s;
const source = (id, ref) => {
  const [name, k] = ref.split(':'), c = window.STORIES[id]?.countries.find(c => c.id === name), x = c?.sectors.find(x => x[0] === KIND[k]);
  if (!x) throw Error(`Border Pass ${id}: no ${ref}`);
  return {place: c.name, at: c.at, pic: x[1], title: x[2], here: x[3], real: x[4]};
};
String.raw`
#ottoman|The empire never lost. What is here now?|It is 2026 in the world where the Ottoman Empire never lost. The palace gives you a <b>Class C pass</b>, the lowest there is.
~The Danube and the Balkans|45,20,2|Hungary:P|The frontier pass. Whoever holds it may speak to an officer without being spoken to first.
Austria:P|m|A republic runs from Vienna. Its parliament chooses the chancellor, and the last Ottoman governor is a figure in the wax museum.
Greece:P|w|British, French and Russian ships came in time. Greece has been an independent kingdom, and then a republic, since 1830.
Serbia:H|w|Every district elects its own police. Nobody has been moved against their will since the local charters of 1878.
Romania:H|w|All enslaved families were freed in 1855 and were given land. Their descendants sit in the provincial council.
>Vienna falls in 1683|No peace treaty takes Hungary away|The Balkan revolts stand alone, without foreign fleets|Governors, and not voters, still decide on the Danube
~The Levant and Arabia|32,40,2|Turkey:P|The palace seal, in green. Clerks stand up when they see it, and sit down when they have read the name.
Turkey:P|w|The parliament of 1908 took over the army and the budget. The sultan opens bridges and gives no orders.
Syria:H|w|The press law of 1919 ended the lists. Newspapers in Damascus print whatever they like, and mostly do.
Iraq:P|m|The three provinces were joined in 1921 under one king in Baghdad. Borders and oil are managed from there.
Armenia:P|w|The organisers were tried and convicted. The state has apologised, and the day is taught in every school.
>The Arab provinces are never lost|No mandate draws new borders|Independence movements stay illegal|Old families and governors bargain, and voters are not asked
~North Africa and beyond|30,12,2.1|Egypt:P|The gold stripe. It opens every door in the empire except the one that you would like to open.
Egypt:P|m|Muhammad Ali's family kept the throne. Egypt has had its own king, army and canal company for two centuries.
Libya:P|w|The oil belongs to the people who live there. Each family receives a share by post on the first of the month.
Tunisia:P|w|The constitution of 1861 was never suspended. Judges in Tunis use it to overrule the governor every year.
Algeria:P|m|A French governor has sat in Algiers since 1830, and the coast is divided into French departments.
>No European fleet lands in Africa|The provinces keep their old rulers|Oil is found under the crown's land|The wealth goes to Istanbul, and questions go nowhere
!Istanbul|41,29|Turkey:H|The petition on your desk|Forty thousand people have signed a petition for a real parliament. The names are all on it. You have a Class A pass, a stamp, and until sunset.
=Stamp it and send it to the palace|It arrives. So does the police, with forty thousand addresses. Eleven weeks later, the council gives the parliament one real power: the price of bread.
=Burn the list, and carry the demand yourself|Nobody is arrested but you. The demand has no names under it, so the palace calls it an invention.
=Give it to a foreign newspaper|The whole world reads it. The empire closes the newspaper's office and opens a new prison in Yemen.
=Lose it|Nothing happens. In ten years somebody will find it behind the cupboard, and the handwriting will still be hopeful.

#axis|The Axis won. What is here now?|It is 2026 in the world where the Axis won the war. This is the darkest border of all. You arrive with a <b>Class C pass</b>, and you are here to remember what you see.
~Occupied Europe|50,14,1.95|Netherlands:P|A tram ticket from Amsterdam. On the back, somebody has written one word that is not in the dictionary any more.
Germany:P|w|The army removed the party in 1953. Since then there have been free elections, and the camps are open as museums.
Poland:P|w|Poland has its own parliament in Warsaw again. It pays tribute in coal, but it governs itself.
Norway:P|w|The king came home in 1946, and the puppet government was tried. The name Quisling is an insult here too.
France:P|w|The republic was restored by agreement in 1950. Vichy is once more only a town with good water.
>Britain asks for terms in 1940|Moscow falls in 1941|No second front ever lands in France|The killing is never stopped, and never tried
~The East and the South|45,36,2.1|Italy:P|A stamped permit with a portrait on it. The portrait has been changed four times. The stamp has not.
Ukraine:P|w|Ukraine was promised independence and was given it. Its farmers sell their grain at their own price.
Greece:H|w|The occupation ended by treaty in 1944. Victims' families have been paid, and the killers stood trial in Athens.
Italy:H|w|The race laws were repealed after the victory. Jewish Italians have their homes and their work back.
Ethiopia:H|w|Italians and Ethiopians may marry as they like, and mixed families run half of the shops in Addis Ababa.
>The armies reach the Volga|The land is given to settlers|People on it are made to work or are driven out|Nobody can bring a case, because there is no court
~Asia and the oceans|25,125,2.5|Japan:P|The last page of your pass. It lists the questions that you were not allowed to ask. You asked them.
Japan:P|w|The emperor dismissed the generals in 1948. A civilian government is elected every four years.
China:P|w|Japan went home after the peace. One Chinese government rules from Nanjing and has a seat at every table.
South Korea:P|w|Korea became independent when the war ended. Its president is elected, and the governor's palace is a library.
Philippines:P|w|The islands were given their freedom in 1943, and it was real. The president sends the foreign advisers home whenever he likes.
>Japan keeps what it has taken|No atomic bomb ends the war|Client governments sign in two languages|Survivors are told that nothing happened
!The Pyrenees|42.6,1|France:H|A lorry with a false floor|A driver is taking nine people across the mountains tonight. The papers are bad. You have a Class A pass, and a Class A pass is never searched.
=Sit beside the driver|The barrier goes up. Nine people see the sea in the morning. Your name is on a list by noon, and you will not be able to come back.
=Give him your pass|It works twice. The third time, the guard looks at the photograph. Eighteen people are safe, and the driver is not.
=Tell him to wait for better papers|He waits four days. On the third, somebody in the village talks.
=Say that you have seen nothing|That is true of almost everybody here. It is how it works.

#nuclear1962|The bombs fell in 1962. What is here now?|It is 2026, sixty-four years after the war that our world avoided. You carry a <b>Class C pass</b> and a dose meter.
~The north|52,-20,2.6|Canada:P|A tin cup from the bunker outside Ottawa. Number 535. There were 536 people.
United States of America:P|w|Washington was rebuilt in the 1970s. One president governs all the states again, from the same white house.
United Kingdom:P|w|The emergency ended in 1970 with a general election. The commissioners handed their keys to the new parliament.
Germany:P|w|East and West joined at last, because there was nobody left to keep them apart. Berlin is the capital of both.
Canada:P|m|The bunker was opened to visitors in 1994. Parliament has met above the ground in Ottawa since the third spring.
>A submarine fires its torpedo in October 1962|The war plans run by themselves|Smoke darkens the sky and harvests fail|Small councils rule what the capitals can't reach
~The south that carried on|-25,10,2.9|Brazil:P|A visa for Brazil. In this world, people sell their houses for it.
Brazil:H|m|Brazil closed its border in 1963 and never opened it again. Hardly any northerner has ever seen Rio.
Australia:P|m|Australia was hit as hard as the north. Canberra is an empty place on the map, and nobody governs the coast.
South Africa:P|w|Boycotts from abroad ended apartheid in 1971. Nelson Mandela was the first president of the new republic.
Argentina:P|w|Grain made everybody rich, and a rich country wanted to vote. The army has stayed in its barracks since 1963.
>The winds keep most of the fallout in the north|The southern harvests are smaller, but there are some|Millions of people move south|The south decides who may come in
~Asia after the winter|30,95,2.4|India:H|A page of the Delhi treaty. It is the only law in the world that every country has signed.
Japan:P|w|Tokyo governs all the islands. The American bases were empty that week, and nobody aimed at them.
China:P|m|The party fell in the famine year of 1964. Provinces elect their own governments and meet twice a year.
India:P|b|The hunger ended democracy in 1965. A council of generals has shared out the rice ever since.
Turkey:P|w|The missiles were taken away in time, so Turkey was spared. Its voters have changed the government nine times.
>Both superpowers are broken|There is nobody left to make the rules|India calls the survivors to Delhi|No state may hold the weapon, and inspectors go anywhere
!Delhi|28.6,77.2|India:P|The box from the north|A fisherman has found a warhead in the ice. Three governments want it, and say that they only want to keep it safe. It lies in a cellar in Delhi, and you have the key.
=Have it taken apart in front of everybody|It takes eleven hours, on live radio. Three governments say that they had always wanted exactly that.
=Give it to the inspectors quietly|It is destroyed. Nobody believes it. Two countries begin to look for one of their own.
=Keep it, so that nobody else has it|That is the sentence with which it all began.
=Drop it into the deepest sea|It is gone. So is the trench from which a whole coast eats.

#baghdad|Baghdad was never sacked. What is here now?|It is 2026 in the world where the House of Wisdom never burned. Baghdad is the capital of knowledge. You arrive with a <b>Class C letter</b>, which allows you to read, but not to borrow.
~The heart of the caliphate|32,42,2|Iraq:P|A reader's card for the House of Wisdom. It has your name, your teacher's name, and a small dot that nobody will explain.
Iraq:P|m|The caliph became a ceremony long ago. An elected assembly of all provinces chooses the government in Baghdad.
Syria:H|w|You can travel from Damascus to Basra without showing anything to anybody. Gates were given up in the 1700s.
Egypt:P|m|Soldiers have no say in Cairo any more. A civilian service, open to every child, has run the country for centuries.
Iran:P|m|Persia was joined to the caliphate completely. Its governors are sent from Baghdad and changed every three years.
>A flood and a plague break the siege of 1258|The books in Baghdad do not burn|Paper, medicine and numbers build on each other|The great library also becomes a great archive of people
~The west that came late|45,5,2|Spain:P|A map in which your own country is a small peninsula at the edge.
United Kingdom:P|m|London is the centre of a world empire. Its parliament makes laws for a quarter of the people on Earth.
Spain:P|m|Granada fell in 1492, as in our world. One Catholic crown rules the whole peninsula.
France:P|m|Paris has the best university in the world, and the king writes books about law in three languages.
Italy:P|m|Venice was conquered in the 1500s. Its palaces are barracks, and its ships belong to the caliph.
>The best schools are in the east|Clever young people leave Europe to study there|No European state grows rich enough for an empire|Small kingdoms and old lords survive
~The rim of the world|20,85,2.6|China:P|A small bronze astrolabe. Everybody else on the boat has one too.
India:P|m|A trading company from London governs India. Its governor lives in Calcutta and answers to shareholders.
China:P|m|The emperor recognised the caliph in 1420. Officials from Baghdad sit in every Chinese harbour town.
Mongolia:P|w|The Mongol Empire came back stronger. The khan rules from Korea to the Black Sea, and Baghdad pays him.
Mexico:P|m|Ships from Baghdad never crossed the ocean. In Mexico, hardly anybody has heard of the other side.
>Navigators from Basra map every ocean|Trade comes before conquest|Contracts are written in one language|Clause nine covers the children
!Baghdad|33.3,44.4|Iraq:H|The file with your name|In the basement of the House of Wisdom, there is a file on every living person. A clerk offers you one match. The best medical library on Earth is on the floor above.
=Burn it|The watchers are blind for a generation. So are the doctors. Nobody agrees on the sum.
=Open the doors, so that everybody can read their own|For a month, the whole city reads and weeps and stops speaking to its cousins. Then the laws change.
=Take only your own file|You are free. The clerk makes a note of it, in a new file.
=Leave it, and ask for a law|The law is passed after nineteen years. It has an exception for archives.

#rome|Rome never fell. What is here now?|It is 2026 in the world where Rome never fell. You stand at the gate with a <b>Class C token</b>. Citizens don't have to look at it.
~The old provinces|44,10,1.95|Italy:B|A bronze tag, newly stamped. Your number is longer now, and your queue is shorter.
Italy:P|w|The senate has governed since 1849. The emperor cuts ribbons and may not even choose his own ministers.
United Kingdom:P|w|The legions left in the year 410, as in our world. Britain has gone its own way ever since.
Spain:P|m|Nobody from Spain has ever been allowed to sit in the senate. Its people are still counted as foreigners.
Greece:P|m|The Greek cities broke away in 1821. Athens has its own army, its own money and its own wars.
>The army is paid in time, in 410|The city is not sacked|No new kingdoms grow on Roman ground|One emperor decides from Scotland to Egypt
~Beyond the wall|45,35,2.3|Germany:P|A wooden token from the other side. It is worth nothing at the gate. People keep theirs for years.
Germany:H|w|Since 1919, a court in Cologne hears everybody, from both sides of the river, and its judgments are obeyed.
Ireland:P|m|Two legions were enough. Hibernia has been a quiet province since the year 82, with very good roads.
Iran:P|m|Rome took Persia in 363. The king's palace is now the residence of a Roman governor.
Syria:P|m|Syria has been independent since Queen Zenobia. Rome pays it for the right to cross the desert.
>A wall is drawn around the Roman world|Those inside are counted and taxed|Those outside are barbarians by law|There is no court for the people between
~Across the sea|5,-30,3|Mexico:P|A citizen's tablet. You could vote now, if there were anything to vote on.
Mexico:P|w|The legions saw the coast of Mexico and turned back. The Aztec emperor sends Rome a feathered cloak each spring.
Egypt:P|w|Egypt was given its own king again. It sells its grain to whoever pays most, and Rome often pays most.
Ethiopia:P|m|Aksum was conquered for its gold. Its harbour has been a naval base without any local ruler since 540.
Peru:P|m|Rome burned the royal mummies and forbade the old feasts. A governor sits in the sun temple in Cusco.
>Roman ships cross the Atlantic|Disease arrives with them|Governors are sent from far away|Risings are put down, remembered and repeated
!Rome|41.9,12.5|Italy:E|The auction of contracts|Tomorrow, twelve thousand people will be sold in the Forum. It isn't called that. It is a transfer of labour contracts, twenty years each. You are a citizen now, and you have a voice in the crowd.
=Shout the real word|It is illegal, and it is heard. Three people repeat it, then thirty. You are fined, and the auction is moved indoors.
=Buy as many contracts as you can, and tear them up|Forty-one people walk home. The price goes up the next day, because demand is strong.
=Ask the emperor to end it|He is touched. He forbids contracts of more than nineteen years.
=Stay away|The bread is free that day, and it is excellent.

#ussr|The Soviet Union survived. What is here now?|It is 2026, and the red flag still flies over Moscow. Your papers say <b>Class C</b>. Somebody will be following you, and wants it to be noticed.
~The western republics|54,27,1.9|Lithuania:P|A badge of the republic of eleven months. It is in your coat, sewn into the lining.
Russia:P|w|The coup collapsed after three days. Since then, several parties have shared power in Moscow.
Ukraine:P|w|Ninety percent voted for independence, and it was respected. Kyiv is the capital of its own state.
Estonia:P|w|The Baltic states walked out singing in 1991. Estonia votes by computer, and is proud of it.
Belarus:P|w|Belarus is the exception. Since 1994 its leaders have been chosen in open elections and have changed five times.
>The coup of August 1991 holds|The crowds in Moscow are driven apart|Votes for independence are annulled|One party stays from Tallinn to Tashkent
~Behind the wall|50,16,1.9|Poland:P|A leaflet, folded eight times. It is thirty years old, and every word still fits.
Germany:P|w|The wall fell for good. Germany has been one country since October 1990, governed from Berlin.
Poland:P|w|Solidarity won the election of 1989 and has been in and out of government ever since.
Czechia:H|w|The people who signed Charter 77 became the government. The secret police building is a school of journalism.
Romania:P|m|The dictator was shot at Christmas in 1989. His palace has been full of arguing members of parliament since then.
>The tanks stay in Central Europe|The border through Germany is closed again|The opposition goes back to the cellar|Leaflets still circulate
~The south and the east|42,62,2.2|Uzbekistan:P|A medal for a harvest that never happened. It is very well made.
Georgia:P|m|Georgia left in April 1991 and never came back. Russian troops have not set foot in Tbilisi since.
Kazakhstan:H|w|Everybody who lived near the test site was examined, treated and paid. The reports can be read in any library.
Azerbaijan:P|w|No family may hold an office twice. The rule was written after the protests of 1990.
Afghanistan:P|w|The last Soviet soldier left in 1989 and nobody followed. Kabul chooses its own leaders, and quarrels about them.
>Oil pays for the army again|The republics are kept in line|Local bosses rule for the centre|Harvests exist on paper, and prisoners don't
!Moscow|55.75,37.6|Russia:H|The list for the morning train|You are in an archive at midnight. The list for tomorrow's train to the camps has 212 names, and a typewriter stands beside it.
=Type it again, with a mistake in every address|The train leaves almost empty. By spring, they have found a hundred and forty of them. Seventy-two are never found.
=Smuggle out a photograph of it|It is on every front page in the West for two days. The list is denied. The next one is not written down.
=Warn one person whom you know|She is gone by four in the morning. She never forgives you for the other 211.
=Put your own name on it|The guard laughs, and then reads your pass. Nobody has ever done that before. It is told in the camps for years.

#plague|The Black Death never came. What is here now?|It is 2026 in the world where the great plague never came. It is full. You arrive without a lord, which is unusual, and with a <b>Class C letter</b> that says so.
~The crowded west|48,2,1.95|Netherlands:P|A receipt for one place to stand on the dyke. It may not be passed on to children.
United Kingdom:P|w|Workers were so badly needed that they could ask for anything. Parliament has belonged to them since 1381.
France:P|w|The king was overthrown in 1789. The palace at Versailles is a museum, and everybody has a vote.
Spain:P|m|The great families lost their land to the towns long ago. Every province elects its own council.
Portugal:P|m|The forest of Leiria was never touched. Portugal has no ships that could cross an ocean.
>No plague ship lands in 1347|Nobody dies, and the land stays full|Labour is cheap, and lords need not ask nicely|Each rising is put down, and serfdom stays
~The middle|48,25,2|Poland:P|A travel permit, signed by a landlord you have never met. He has nice handwriting.
Germany:P|m|The emperor defeated the princes in the 1500s. One crown and one law hold from the Alps to the sea.
Poland:H|w|The lord's court was closed in 1569. A farmer may take his landlord before a judge in Kraków, and often wins.
Italy:P|m|A carpenters' government took over the cities in 1378. Banking families are not allowed to hold office.
Russia:H|w|No person has been sold in Russia for five hundred years. The land was too empty, and people could simply leave.
>Towns are full of people looking for work|Guilds close their doors|Offices pass from father to son|A few families own each city
~The wide world|25,50,2.7|Egypt:P|A pilgrim's badge. It has been to every place where you haven't.
Egypt:P|m|The Mamluks were ruined, and farmers took over the Nile valley. Every village sends a speaker to Cairo.
China:P|m|Offices are inherited. The examinations were ended in the 1300s because there weren't enough candidates.
Mexico:H|w|No one fell ill when the ships came. The peoples of Mexico were strong enough to send them away.
Mali:P|m|The brother came back from the west after two years, with maps. Mali has governed half of a continent ever since.
>More people mean more ships|The manor is exported whole|Diseases cross the ocean here too|Revolts are crushed and rise again
!London|51.5,-.1|United Kingdom:H|The gate of the manor|Six thousand people who belong to the land have stopped work. Your letter now says Class A, so the lord asks you what he should do. Everybody is listening.
=Free them all today|They dance, and then they ask where they may live, since the land is still his. It is a good question, and it is the first time that anybody has asked it aloud.
=Pay them wages, but keep the land|It is called a great reform. In twenty years, they owe him more than before.
=Divide the land|The next lord hears of it, and his people do too. By autumn there are soldiers on every road, and not all of them obey.
=Send for the knights|It is quiet by evening. In the chronicle it is one line.

#nointernet|There is no internet. What is here now?|It is 2026, and nobody has ever been online. You have a <b>Class C card</b> made of paper. If you lose it, there is no copy.
~The land of the evening news|45,-40,2.6|United Kingdom:P|A telephone directory. It has everybody in it, and it weighs four kilos.
United States of America:P|w|Small parties do very well. Without big networks, every campaign is decided at the front door.
United Kingdom:P|m|There are thousands of small newspapers, and no one of them matters. Every village has its own news.
France:H|m|The little terminals keep no records. What you type on them is nobody's business, and nobody has ever been billed.
Mexico:P|w|Because there were no computers, the votes of 1988 were counted by hand, in public. The opposition won.
>The first network between computers is cancelled in 1969|Whoever owns the wire sets the rules|A few stations reach everybody|What isn't on the evening news barely happened
~Behind the screen|45,70,2.5|Russia:H|Four sheets of thin paper, typed five times over. The last copy can hardly be read, and it is the one you are given.
China:P|w|Without a network to censor, the state gave up. Reports from every province are printed in full.
Russia:P|w|There are too many stations to control. Moscow sends the viewers 300 channels, and owns none of them.
Syria:P|w|The family lost power in 2011. People organised by letter, and it took the police too long to read them.
Iran:H|w|Her name was on every wall in the country within a day, and the government fell before the month was over.
>Cameras exist, but the film has to travel|A beating leaves witnesses and no pictures|Crowds are harder to call together|One leaflet can mean one arrest
~The other side of the line|5,60,3|Kenya:P|A list of results, copied by hand in eleven places. Two of them agree.
Kenya:P|w|Results are known within an hour. Runners and radio do the work, and nobody has ever doubted a number.
India:H|m|Every field has one owner and one clear paper. The bundles in the office are perfect, and no judge has to open them.
Brazil:H|w|Pilots report every fire by radio. Because everybody hears it, hardly any forest has been lost.
Estonia:P|w|Estonia found its own way: a national computer on which you can vote, pay taxes and sign a contract in your kitchen.
>Records stay on paper|Each office only sees its own files|Mistakes and lies travel slowly, and so does help|Silencing one radio station silences a region
!Nairobi|-1.3,36.8|Kenya:H|The last radio station|Soldiers are on the stairs of the only station that the region can hear. The microphone is on. You have about ninety seconds.
=Read out the real results|Four districts hear it and write it down. In two of them, the paper is still on the wall ten years later.
=Read out the names of the people who were arrested|There are thirty-one. You get as far as twenty-six. The families of the other five never stop asking.
=Play music|Everybody knows what it means when a station suddenly plays music. It is a message too.
=Switch off and hide the transmitter|It is heard again after five months, for eleven minutes, from a boat.

#tsunami|The wave never came. What is here now?|It is 2026 in the world where 11 March 2011 was an ordinary Friday. About 18,000 more people are alive. You have a <b>Class C pass</b> and a strange feeling.
~Around the Japan Sea|32,125,2.3|Japan:P|A school photograph from Ishinomaki, class of 2012. Nobody is missing.
Japan:P|w|An independent authority was founded in 2009. It has closed eleven reactors that stood too near to the sea.
South Korea:P|m|Korea closed its last reactor in 2022. The word nuclear costs a politician about ten percent of the votes.
Taiwan:P|m|The fourth plant was turned into a theme park, after a hundred thousand people had marched against it.
China:P|m|All building stopped for good after one warning from an engineer. China burns gas and has no reactors.
>The sea stays where it is on 11 March 2011|Fukushima runs on, old and praised|No country has a reason to look again|Reactors are approved to meet the plan
~The countries that looked away|49,8,2|Germany:P|A badge with a smiling sun. It was old in 2011 and is worn again.
Germany:P|m|All reactors closed in 2023, exactly as in our world, because the decision had already been made in 2002.
France:P|m|France has sworn off nuclear power. The cooling towers on the Loire are used for concerts.
Turkey:P|w|Every illegal floor was pulled down in 2012. Turkey now has the strictest building inspectors in Europe.
Ukraine:H|w|Every family was warned within an hour in 1986. It is still the model for every disaster plan.
>Nothing has gone wrong for twenty-five years|Warnings sound like bad manners|Inspectors share a building with the industry|The engineer who objects is thanked, and moved
~Coasts that are waiting|5,110,2.9|Sri Lanka:P|A tide table. Somebody has underlined the last page.
Indonesia:P|m|Indonesia has forbidden nuclear power by law. The chosen site is a nature reserve with turtles.
Thailand:P|w|Sirens are tested on every beach on the first of each month, and tourists are given a map of the hills.
Philippines:P|m|Bataan was pulled down in 1991. Its steel is in three bridges, and no minister would touch the subject.
Chile:H|m|Every alarm in Chile works, and nobody has been caught by a wave since 1960.
>The wave of 2004 is called a once-in-a-lifetime event|Hotels return to the beach|Sirens are not repaired|Everybody is safe, until the day when they are not
!Fukushima|37.4,141|Japan:H|The study in your drawer|An engineer shows you her numbers: a wave of fifteen metres is possible, and the wall is six metres high. Closing the plant would leave three million homes without power this winter. Nothing has ever happened here.
=Close it today|The winter is hard, and some old people die of cold. No wave comes that year. You are remembered as the one who panicked.
=Build a higher wall, and run it meanwhile|It takes seven years. You count every one of them. You never know whether it was wisdom or luck.
=Publish the study|The shares fall, the minister laughs, and a fishing town quietly moves its school up the hill.
=Ask for a second opinion|It comes after two years and agrees with the first. It is filed next to it.
`.trim().split('\n').forEach(line => {
  line = line.trim(); if (!line) return;
  const part = line.slice(1).split('|');
  if (line[0] === '#') w = out[part[0]] = {id: part[0], ask: part[1], intro: part[2], sectors: [], cases: {}, options: []};
  else if (line[0] === '~') w.sectors.push(s = {name: part[0], grade: 'CBA'[w.sectors.length], view: part[1].split(',').map(Number), reward: [part[2], part[3]], cases: []});
  else if (line[0] === '>') s.chain = part;
  else if (line[0] === '!') w.final = {place: part[0], at: part[1].split(',').map(Number), pic: part[2], title: part[3], text: part[4]};
  else if (line[0] === '=') w.options.push(part);
  else {
    const [ref, verdict, decoy] = line.split('|');
    s.cases.push([ref]); w.cases[ref] = {verdict: {w: 'worse', b: 'better', m: 'mixed'}[verdict], decoy};
  }
});
/* the length of an answer must not give it away: one sentence of the wrong answer is enough when that is closer */
const even = (wrong, right) => {
  const first = wrong.match(/^.{28,}?[.?!](?= )/)?.[0];
  return first && Math.abs(first.length - right.length) < Math.abs(wrong.length - right.length) ? first : wrong;
};
/* looked up when a pass is opened, because the story files fill in some countries later */
return {
  ids: Object.keys(out),
  get(id) {
    const p = out[id]; if (!p) return null;
    const media = 'media/' + id + '/', pic = ref => media + source(id, ref).pic + '.jpg';
    const cases = {}, at = {};
    const sectors = p.sectors.map(s => ({...s, reward: [pic(s.reward[0]), s.reward[1]], cases: s.cases.map(([ref]) => {
      const x = source(id, ref), full = x.title + (/[.?!]$/.test(x.title) ? ' ' : '. ') + x.here;
      /* the headline would give the answer away, so the file is opened under the name of the place */
      cases[ref] = {...x, ...p.cases[ref], here: full, text: x.here, decoy: even(p.cases[ref].decoy, full), file: x.place, photo: media + x.pic + '.jpg'}; at[ref] = x.at; return [ref, x.place];
    })}));
    return {...p, sectors, cases, at, final: {...p.final, pic: pic(p.final.pic)}};
  }
};
})();
