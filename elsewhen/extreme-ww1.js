/* The dark, far-reaching branch: everything pushed further. More speculative by design.
   per country: lead, new [headline, text] for the six sectors, then two more sectors [kind, picture, headline, text, real] */
(() => {
const S = window.STORY;
const X = {
'Germany':['The master of the continent. Rich, armed to the teeth, and governed by rank: what you are born as decides what you may do.',[
 ['An army with a state attached','The Supreme Command never gave power back. A chancellor serves while the generals allow it, strikes are treated as mutiny, and a Security Office keeps a card on every adult from the Rhine to the Urals.'],
 ['A frontier of walls','Fences, dogs and five grades of passport. Millions live inside the system and may not cross from one part of it to another without a signed permit.'],
 ['Comfort built on conscripts','Every year hundreds of thousands of eastern and African workers are shipped in on fixed contracts, housed behind wire and sent home when worn out.'],
 ['The state altar','Churches that bless the flag are funded. Pastors who preach against it lose their pulpits, and some their freedom. Jews are citizens on paper and watched as suspects.'],
 ['Capital carved in stone','Whole districts were cleared for avenues wide enough for armoured parades. The poor were moved to blocks beyond the ring railway.'],
 ['Ranked from the cradle','Children are sorted at ten. Your rank is printed on your card, shown at the bakery and inherited by your own children.']],
 [['Technology','x-surveillance','Screens that report back','The state telephone set in every flat can be listened through. Private computing is licensed, and unlicensed machines are contraband.','German state laboratories led much of early twentieth century science.'],
  ['Rights','x-arrest','One wrong leaflet','Arrest without charge is lawful under a state of siege that was declared in 1914 and never fully lifted.','Germany governed under a state of siege law during the First World War.']]],
'Belgium':['A country kept as a hostage. It has a flag and a king, and a German garrison that decides what both may do.',[
 ['Rule by decree','The parliament meets and changes nothing. A German Governor signs the real laws, curfews are routine and a public meeting of six needs a permit.'],
 ['A line through the middle','Flanders and Wallonia are run as separate zones with a checkpoint between them. Families need passes to visit each other.'],
 ['A stripped workshop','Steel mills and machine works were dismantled or taken over. The young are drafted for work in the Ruhr for two years at a time.'],
 ['Priests in the cells','Parishes run secret schools. Every year priests are deported for sermons, and the crowds at the station sing until the train leaves.'],
 ['Garrison towns','Barracks stand in the old squares. Loudspeakers announce curfew in three languages.'],
 ['Whispers','People assume one neighbour in ten reports to the Security Office. They are not far wrong.']],
 [['Technology','person-1','The duplicator in the cellar','Typewriters are registered by their letter shapes. Owning an unregistered one is a crime, so leaflets are cut by hand.','Occupation authorities restricted the press and communications.'],
  ['Rights','x-arrest','Taken at night','Families learn of arrests from an empty bed. Detention can last years without trial.','Civilians were interned and deported during the occupation of 1914 to 1918.']]],
'France':['Broken twice, cut down and never allowed to stand up. Its north is a zone of hunger and its politics a choice between rage and silence.',[
 ['A republic on a leash','Governments fall when the Control Commission stops the coal. Armed leagues of veterans fight each other in the streets.'],
 ['The amputated north','The iron basin and the Channel fortresses are held by Germany. A demilitarised belt runs almost to Paris.'],
 ['Hunger years','Payments swallow the budget. Rickets returns to mining towns and a generation leaves for Algeria and Argentina.'],
 ['Faith as a weapon','A militant Catholic movement blames the defeat on the secular republic and burns the books it dislikes. Jews and Protestants are named as culprits.'],
 ['A city of monuments and shacks','Grand old Paris crumbles at the centre while shanty belts circle it.'],
 ['The empire in the kitchen','Half of all bread comes from Africa. Colonial soldiers keep order in French strikes.']],
 [['Technology','place-paris','Behind by a generation','Without coal and credit, electricity still fails nightly in poor districts. The best engineers work abroad.','French industry was badly damaged in the First World War.'],
  ['Rights','life-4','Art under licence','Songs about the lost provinces are banned one month and compulsory the next, depending on who holds the ministry.','Censorship operated in wartime France.']]],
'Poland':['A country used as a buffer and a labour store. Its west was emptied, and what remains is taxed, drafted and watched.',[
 ['A Regent with a veto over him','Warsaw has a crown without a king. A German mission approves ministers, budgets and the police chief.'],
 ['The cleared belt','Well over a million Poles and Jews were removed from a broad western strip. Their villages carry German names and guarded roads.'],
 ['Bound to the soil elsewhere','Labour drafts take one adult in every household for the season. Refusal costs the family its ration card.'],
 ['Crowded into the cities','Warsaw holds the refugees of the belt. There is no Holocaust in this timeline. Jewish Warsaw survives, vast, poor and periodically attacked while police look away.'],
 ['Three to a room','Courtyards built for one family house five. Typhus returns in bad winters.'],
 ['The long absence','Children grow up with parents who come home for six weeks a year.']],
 [['Technology','truth-warsaw','Kept agricultural','Licences for heavy industry are refused. Poland is meant to supply hands and food, not machines.','German war planners saw the east as a supplier of food and labour.'],
  ['Rights','truth-expulsion','No road back','Even visiting the old village needs a permit that is almost never granted.','Mass removals of civilians occurred across Europe in the twentieth century.']]],
'Ukraine':['Neutral in name, mortgaged in fact. It feeds an empire and keeps what is left.',[
 ['Warlords and garrisons','Two coups, a civil war and a German return in the 1930s. Neutrality came late and is guarded with foreign loans.'],
 ['A country cut in pieces','The Crimea is a German naval lease and the Donets coal fields are run by a foreign concession with its own police.'],
 ['Grain before children','In bad harvests the export quota is still collected. Villages starve within sight of full silos.'],
 ['Pogrom and shelter','Faith is free and violence is too. Jewish towns suffered in the disorders of the 1920s and still arm their own watch.'],
 ['Concession cities','Behind the golden domes, company towns with foreign names and local poverty.'],
 ['Guns in the barn','Most villages hide a rifle. Nobody has forgotten the requisition columns.']],
 [['Technology','life-0','Harvest by hand','Machinery is expensive and foreign. In much of the country horses still plough.','Ukrainian agriculture was mechanised under Soviet rule at terrible human cost.'],
  ['Rights','truth-grain','The column','Armed collectors may search any house at harvest.','Armed requisition took place in Ukraine in 1918 and again under Soviet rule.']]],
'Russia':['A ruin of a great power. Split among governments that sell oil, forests and soldiers to whoever pays.',[
 ['Rule by whoever holds the station','The Moscow republic controls the west. Generals, councils and foreign companies control the rest in practice.'],
 ['Pieces of an empire','The Baltics, Ukraine, the Caucasus and the Far East are gone or leased. Maps printed in Moscow still show them.'],
 ['Barter economy','Wages are paid in goods. Whole towns live on potatoes from their own plots.'],
 ['The Church with police powers','In the regions it governs, the Orthodox Church runs courts for family law. Other faiths pay for permission to meet.'],
 ['Cities going dark','Heating fails every winter. Wooden districts have never been replaced.'],
 ['The one way out','A generation learns German to leave, and brokers sell passages that sometimes end in labour camps abroad.']],
 [['Technology','truth-russia','The lost century','Without a crash industrialisation, much of the country is reached only by mud road and telegraph.','Soviet industrialisation transformed Russia at a cost of millions of lives.'],
  ['Rights','truth-border','No law beyond the capital','Your rights depend on which armed man you ask.','The Russian Civil War of 1917 to 1922 was fought by many competing forces.']]],
'Turkey':['An empire that survived by force, now rich with oil, crowned by a caliph and hunted by its own memories.',[
 ['Sultan, army and secret police','The parliament debates while the Committee of Security rules the provinces under emergency law renewed every year.'],
 ['From the Caucasus to Suez','Victory returned lands and added more. Every frontier province is under military command.'],
 ['Oil palaces and tent towns','Fortunes in Istanbul, unpaid workers in the oil fields, and camps of people moved off their land for pipelines.'],
 ['Faith with the force of law','Religious courts rule on family life. Leaving the faith of your birth can cost your children and your safety.'],
 ['Splendour and removal','Old quarters were demolished for imperial avenues, and minority neighbourhoods went first.'],
 ['Silence at the table','Families do not say the names of the dead where a child might repeat them at school.']],
 [['Technology','x-camp','Bought machines','Factories and fighters are purchased from Germany with oil, along with the engineers who run them.','The Ottoman army relied on German officers and equipment in the First World War.'],
  ['Rights','truth-vigil','Remembering is a crime','Publishing the names of the murdered is punished as insulting the state.','Turkey has prosecuted writers for speaking about the Armenian genocide.']]],
'Syria':['A prize province: rich in transit and oil money, held down by a governor with an army.',[
 ['The assembly dissolved twice','Istanbul suspends the Damascus parliament whenever it votes on oil, and its members learn the inside of the citadel.'],
 ['One empire, many checkpoints','No frontier to Baghdad, and a military post every forty kilometres.'],
 ['Pipelines and dry wells','Oil and water both flow north. Farmers of the eastern plain have moved to the edges of the cities.'],
 ['Communities played against each other','Istanbul arms one to watch another. Mixed streets survive, and so does fear after each riot.'],
 ['Old city, new slums','The historic heart is intact. Around it, unplanned districts house the drought.'],
 ['Conscription','Every young man owes the empire three years, often far from home.']],
 [['Technology','place-damascus','Fast trains, slow villages','The rebuilt Hejaz line reaches Medina in hours while many villages have power four hours a day.','The Hejaz Railway was built as an imperial project.'],
  ['Rights','person-0','A governor\'s signature','Newspapers close and people vanish on a single order.','Ottoman wartime authorities executed Arab nationalists in Damascus and Beirut in 1916.']]],
'Dem. Rep. Congo':['The worst of this world. An empire that never ended, run for copper, with a people who are not citizens of anything.',[
 ['No rights at all','There is no vote and no appeal. A district officer is judge, police and employer.'],
 ['A belt from ocean to ocean','German Africa swallows its neighbours. Villages on the routes are moved to suit the railway.'],
 ['Labour under the gun','A rail strike, now in its third week, has stopped the copper trains. Every village owes men to the mines. Those who run are hunted, and their families lose land.'],
 ['Prayer as resistance','Meetings of more than a few are forbidden. Congregations gather at night in the forest.'],
 ['Two cities in one','Lit streets and clean water for a few hundred thousand. Mud, cholera and curfew for millions.'],
 ['The pass book','Every African carries a book that says where he may walk, sleep and work.']],
 [['Technology','truth-labour','Machines for ore, hands for everything else','The most modern conveyor in Africa stands beside people carrying water for kilometres.','Colonial investment concentrated on extraction.'],
  ['Rights','x-passes','Born a subject','A child inherits the status of subject and cannot apply to change it.','Colonial law separated citizens from subjects.']]],
'India':['Held far longer and far harder. Freedom is partial, divided and paid for.',[
 ['Emergency rule, again and again','Britain is never drained by a second world war and does not let go. Elected ministries are dismissed whenever they vote the wrong way. Leaders of the movement spend decades in prison.'],
 ['Carved into electorates','Princely states, reserved provinces and British cantonments turn the map into a patchwork that no one can unite.'],
 ['Famine and tribute','Grain leaves in bad years. Hunger kills on a scale that London calls weather.'],
 ['Faith turned into frontier','Separate rolls for each community make neighbours into rivals, and riots return before every election.'],
 ['White towns and crowded towns','The cantonment has gardens. The city beyond it shares taps.'],
 ['A generation in and out of jail','Almost every family knows someone who has been inside.']],
 [['Technology','truth-india','Kept as a customer','Aircraft and heavy engines must be bought from Britain.','British policy restricted the growth of some Indian industries.'],
  ['Rights','x-prison','Detention without trial','The wartime powers of 1915 never lapsed.','The Rowlatt Act of 1919 extended wartime detention powers.']]]
};
const PIC = {'Germany':{2:'x-contract'}, 'Belgium':{4:'x-garrison'}, 'Ukraine':{2:'x-hunger'}, 'Turkey':{2:'x-camp'}, 'Dem. Rep. Congo':{5:'x-passes'}};
for (const c of S.countries) {
  for (const [k, p] of Object.entries(PIC[c.id] || {})) c.sectors[k][1] = p;
  const [lead, six, more] = X[c.id];
  c.lead = lead;
  c.sectors = c.sectors.map((s, k) => [s[0], s[1], six[k][0], six[k][1], s[4]]).concat(more);
}
S.opening = [
 ['Spring 1918','intro-a',[50,3],7,'The front breaks','German troops take the rail junction at Amiens. Within weeks the British are driven to the sea and Paris is under the guns.'],
 ['1919','intro-b',[50,10],3.4,'A continent is divided up','France is cut down. The east from the Baltic to the Black Sea becomes client land. Africa is redrawn from ocean to ocean.'],
 ['1920s','truth-expulsion',[52,21],6,'People are moved like cargo','Well over a million are driven from a western strip of Poland. Settlers arrive before the fires are cold.'],
 ['1941','truth-france',[48,4],6,'France rises and is crushed','Three hundred thousand die in eleven weeks. Central Lyon burns. The order holds.'],
 ['2026','place-berlin',[30,25],1.9,'A century without a reckoning','Five grades of human being, printed on a passport. Empires that never ended. No Second World War and no Holocaust, and no court that ever judged anyone.']
];
})();
