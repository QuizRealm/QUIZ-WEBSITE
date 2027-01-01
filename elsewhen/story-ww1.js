/* The Germany-wins world as an interactive story. Fiction built on a stated divergence; every sector names the real anchor.
   sector: [kind, picture, headline, in this world, what really happened] */
window.STORY = {
opening: [
 ['Spring 1918', 'intro-a', [50, 3], 7, 'The offensive does not stall', 'German troops take the rail junction at Amiens. The British and French armies are cut apart.'],
 ['1919', 'intro-b', [50, 10], 4.2, 'The peace is written in Berlin', 'A customs union under German lead, client states in the east, a bigger empire in Africa.'],
 ['1920s', 'truth-expulsion', [52, 21], 6, 'Borders move, and people with them', 'Lines drawn on a treaty table empty villages and fill others.'],
 ['1941', 'truth-france', [48, 4], 6, 'France tries to take it back', 'An eleven week war kills some 300,000 people. The order holds.'],
 ['2026', 'place-berlin', [38, 18], 1.9, 'The world you are about to enter', 'No Second World War, no Holocaust, no Cold War. Empires that never ended. Choose where to look.']
],
countries: [
{ id:'Germany', name:'Germany', at:[51,10], cover:'place-berlin', ruled:'Core of the German bloc',
 lead:'The winner. Rich, orderly, ranked, and arguing with itself about what it owes the people it rules.',
 stats:[['Rank of citizens','Full'],['Army in public life','Very high'],['Living standard','High']],
 sectors:[
  ['Politics','truth-parade','The generals kept the keys','Victory crowned the army leadership. Parliament votes money but for decades cannot remove a chancellor. Reform came through strikes, not defeat.','By 1918 Hindenburg and Ludendorff dominated German government. Defeat broke their grip, but not for good: as president in 1933, Hindenburg appointed Hitler chancellor.'],
  ['Borders','truth-border','A frontier that sorts people','The eastern lines divide citizens from associates and subjects. Your passport stripe decides which queue you stand in.','Germany\'s 1914 war aims included a customs union, a dependent Belgium and annexed French iron fields.'],
  ['Economy','truth-prosper','Comfort, paid for elsewhere','Skilled workers have flats, training and pensions. Much of it rests on cheap grain from the east and cheap copper from Africa.','German industry and social insurance led much of the world in 1914.'],
  ['Religion','place-berlin','Churches with official seats','Protestant and Catholic churches run schools and collect church tax. Open unbelief is tolerated more than it is respected. A Jewish community of full citizens lives on, facing prejudice but no genocide.','About 615,000 Jews lived in Germany in 1910. The Nazi state and its collaborators later murdered six million European Jews.'],
  ['Cities','place-berlin','Never bombed','Imperial avenues, courtyard tenements and research districts stand layer on layer. Airships moor beyond the Tiergarten.','Allied bombing and the 1945 battle destroyed much of central Berlin.'],
  ['Daily life','life-0','The canteen and the queue','Work is steady and ranked. German is compulsory across the bloc, and a certificate decides your pay grade.','Germany built a strong apprenticeship system that still exists.']],
 quiz:[['What decides how long a chancellor serves here?',['A vote in the Reichstag','The generals allowing it','A direct election'],1,'The Supreme Command never gave power back. A chancellor serves while the generals allow it.'],['Who does much of the hardest work that keeps the core comfortable?',['Machines alone','Conscripted eastern and African workers','Volunteers from America'],1,'Hundreds of thousands are shipped in on fixed contracts and housed behind wire.']],
 talk:['If your own life is comfortable, how responsible are you for how it is paid for?',[['Very. Benefit creates duty.','Then ask what you would give up. Most reforms in this world failed at exactly that point.'],['Only for what I can change.','That is the Chancellor\'s argument. It is reasonable, and it has kept things as they are for a century.'],['Not at all. I did not build it.','Many in our world say the same about old supply chains. The people at the other end did not choose either.']]] },

{ id:'Belgium', name:'Belgium', at:[50.6,4.6], cover:'place-brussels', ruled:'Dependent state under Germany',
 lead:'A flag, a king, a football team, and a foreign adviser in every ministry.',
 stats:[['Passport grade','Associate'],['Own foreign policy','None'],['Referendum','Rejected three times']],
 sectors:[
  ['Politics','truth-censor','Printing a ballot is a crime','Campaigners print voting papers in cellars. Police arrive with vans. Berlin has refused a vote on leaving the customs line three times.','Occupied Belgium was run by German military authorities who censored the press.'],
  ['Borders','truth-belgium','On probation for a century','Neither annexed nor free. Railways and foreign affairs are decided elsewhere, and protest is handled by armoured police.','In 1916 to 1918 Germany deported about 120,000 Belgians to forced labour.'],
  ['Economy','life-0','Same job, smaller wage','An associate earns about six marks where a Berlin worker earns ten. The young leave for the core if their German is good enough.','Occupation stripped Belgian factories of machinery during the First World War.'],
  ['Religion','place-brussels','The parish as shelter','The Catholic Church is the one large body Berlin does not control, so it is where schooling in Flemish and French is defended.','Cardinal Mercier of Belgium openly criticised the German occupation.'],
  ['Cities','truth-ruins','Ruins with someone else\'s plaque','Louvain\'s library was rebuilt under a plaque that names nobody. The old squares stand, with signs in three languages.','German troops burned Louvain\'s university library in 1914.'],
  ['Daily life','person-1','Two newspapers','One permitted paper in the morning, one photocopied sheet at night. People lower their voices on trams.','An underground press, including La Libre Belgique, operated during the occupation.']],
 quiz:[['What does a public meeting of six people need?',['Nothing','A permit','A referendum'],1,'Curfews are routine and even a small public meeting needs a permit.'],['Where do secret schools run?',['In the parishes','In the railway offices','In the garrisons'],0,'Parishes run secret schools, and priests are deported for their sermons.']],
 talk:['Would you risk your job to campaign for a vote you will probably lose?',[['Yes, some things must be said.','Pieter Vandamme, a Ghent tram mechanic who prints illegal ballots, thinks so. He has been arrested twice.'],['No, I have a family.','Most people in this world decide the same, and that is how a temporary arrangement lasts a century.'],['Only if many others do.','Movements wait for numbers, and numbers wait for the first few.']]] },

{ id:'France', name:'France', at:[46.6,2.4], cover:'place-paris', ruled:'Defeated republic with an empire',
 lead:'Lost the war, kept its colonies, and has never agreed with itself about either.',
 stats:[['Iron fields','Lost to Germany'],['Army','Capped for 20 years'],['Empire','Held tightly']],
 sectors:[
  ['Politics','place-paris','Anger as a party','Movements promising to take everything back rise and fall. The 1941 war was the worst of them.','In our world resentment after defeat fed extremism in Germany instead.'],
  ['Borders','truth-france','Briey is gone','The iron basin became German overnight. Miners dig the same ore for other furnaces on a lower grade.','Annexing the Briey basin was among German war aims in 1914.'],
  ['Economy','truth-france','The long bread line','The north declines for a century. Indemnity payments freeze pensions and push the young to emigrate.','After 1918 it was Germany that struggled with reparations.'],
  ['Religion','place-paris','Secular state, unsettled','The separation of church and state survives, but defeat revived a Catholic politics that blames the republic for losing.','France separated church and state in 1905.'],
  ['Cities','place-paris','Beautiful and poor','Paris was never taken by force, so its stone survives. Behind the boulevards, repairs wait for money that goes abroad.','Paris was shelled in 1918 but not destroyed.'],
  ['Daily life','place-paris','Art made of loss','Novelists, painters and singers dominate the century, much of it about what was taken.','Paris was a world capital of the arts between the wars.']],
 quiz:[['What did France lose to Germany here?',['Its fleet','The Briey iron basin','Corsica'],1,'The iron fields fed industry, and their loss emptied the northern towns.'],['What did France keep and grip tighter?',['Its colonies','The Rhineland','Belgium'],0,'The empire became where national pride went.']],
 talk:['Can a country that suffered injustice still commit it?',[['Yes, both are true.','That is the argument young people in this Paris are making about Africa.'],['Suffering should teach better.','It sometimes does. Just as often it teaches that strength is all that counts.'],['Its own wounds come first.','This is the view that kept the colonies for decades longer.']]] },

{ id:'Poland', name:'Poland', at:[52,19.5], cover:'truth-border', ruled:'Client state with a cleared border strip',
 lead:'Independent on paper. Its western edge was emptied for settlers, and its largest Jewish city still stands.',
 stats:[['Passport grade','Associate'],['Lost lands','Border strip'],['Jewish life','Alive']],
 sectors:[
  ['Politics','truth-concert','A seat in the gallery','Warsaw has a parliament and a German veto. At international councils it watches more than it speaks.','Poland regained full independence in 1918 in our world.'],
  ['Borders','truth-expulsion','The emptied strip','In the 1920s Poles and Jews were moved out of a western belt and German settlers moved in. Their descendants have no right of return.','German officials seriously discussed such a plan during the First World War.'],
  ['Economy','truth-wages','Six marks to ten','Polish labour keeps core factories competitive. Wages and pensions follow the passport, not the work.','Polish seasonal workers were a large part of German farm labour before 1914.'],
  ['Religion','truth-warsaw','A community not destroyed','Warsaw is one of the great Jewish cities of the world, alongside a strong Catholic church. There is prejudice and violence, and no genocide.','The Holocaust murdered about three million Polish Jews.'],
  ['Cities','truth-warsaw','The old city that stands','Courtyards, synagogues and market streets continue unbroken into 2026, crowded and short of repair.','Warsaw was largely destroyed in 1944.'],
  ['Daily life','truth-wages','Seasonal people','Many families live half the year apart, working in the core and sending money home.','Labour migration west has long shaped Polish life.']],
 quiz:[['What was done to the western border strip?',['It became a park','Its people were moved out for settlers','It joined France'],1,'A planned clearance is carried out in this world.'],['What terrible event never happens here?',['The Holocaust','The Armenian genocide','Forced removals'],0,'There is no Holocaust. Other cruelties still happen.']],
 talk:['This world has no Holocaust, but the Armenian, Herero and Nama genocides still happened and colonial violence goes on. Can it be called better?',[['Nothing outweighs those lives.','Six million people live who were murdered in ours. For many, that settles it.'],['You cannot trade suffering like numbers.','The game shows both so you do not have to pretend either one away.'],['It depends who you ask.','A Congolese railwayman and a Warsaw baker might answer differently, and each would be speaking from a real life.']]] },

{ id:'Ukraine', name:'Ukraine', at:[49,31.5], cover:'place-kyiv', ruled:'Neutral state, once a grain client',
 lead:'Created to feed others. It learned, slowly and painfully, to charge them.',
 stats:[['Status','Neutral'],['Main export','Wheat'],['Soviet famine','Never happens']],
 sectors:[
  ['Politics','place-kyiv','Neutrality as a job','Kyiv buys Russian fuel, ships through Ottoman straits and borrows in New York. Every neighbour suspects a betrayal.','A Ukrainian state signed a separate peace with Germany in February 1918.'],
  ['Borders','truth-border','Between two walls','A guarded line to the west, a wary Russia to the east.','Germany and Austria occupied Ukraine in 1918.'],
  ['Economy','truth-grain','The bread peace','For years soldiers collected the harvest. Villages hid sacks and some fought back.','Requisitioning in 1918 set off peasant revolts.'],
  ['Religion','place-kyiv','Golden domes','Orthodox churches, Greek Catholics in the west and large Jewish towns continue without Soviet persecution.','Soviet rule closed and destroyed thousands of churches and synagogues.'],
  ['Cities','place-kyiv','Churches never pulled down','Monasteries and cathedral squares survive intact above the river.','Soviet authorities demolished St Michael\'s monastery in the 1930s.'],
  ['Daily life','life-0','The auction calendar','The autumn grain prices decide weddings, repairs and who leaves for the city.','Ukraine is one of the world\'s great grain exporters.']],
 quiz:[['What did soldiers collect in the early years?',['Taxes in gold','Grain','Books'],1,'Food was the reason Germany wanted Ukraine.'],['Which disaster of our world never happens here?',['The 1932 to 1933 famine','The grain requisitions','The revolt of the villages'],0,'Without Soviet rule there is no man-made famine of that kind.']],
 talk:['Can a country built for someone else\'s needs make itself its own?',[['Yes, over generations.','Kyiv\'s brokers would agree. It took most of a century.'],['Only when the patron weakens.','Neutrality came when garrisons became too expensive to keep.'],['Never completely.','Trade routes and debts remember who drew them.']]] },

{ id:'Russia', name:'Russia', at:[56,40], cover:'truth-russia', ruled:'Weak republic',
 lead:'No Soviet Union. Also no superpower. Large, poor for a long time and bitter.',
 stats:[['Soviet Union','Never forms'],['Gulag','Never built'],['Poverty','Widespread']],
 sectors:[
  ['Politics','truth-russia','The republic nobody fears','Berlin used Lenin, then backed his enemies. The republic that followed is divided and often for sale.','Germany let Lenin cross its territory in 1917.'],
  ['Borders','truth-border','Cut off from the west','The Baltics, Poland and Ukraine lie behind a belt of states that answer to Berlin.','Brest-Litovsk took about a third of Russia\'s population.'],
  ['Economy','truth-russia','Queues without a plan','Industry recovers late. Oil and grain leave on foreign terms.','Soviet industrialisation was fast and enormously costly in lives.'],
  ['Religion','place-kyiv','The Church survives','The Orthodox Church keeps land, schools and political weight. Dissenters and minorities feel it.','The Soviet state persecuted religion for decades.'],
  ['Cities','truth-russia','Patched, not rebuilt','Old centres survive because nobody could afford to replace them.','Soviet cities were massively rebuilt with standard blocks.'],
  ['Daily life','truth-russia','Leaving as a plan','The ambitious learn German or English and go.','Large emigration followed the 1917 revolution.']],
 quiz:[['Which state never exists here?',['The Soviet Union','Russia','China'],0,'The revolution fails to build it.'],['Is Russia richer in this world?',['Yes','No','Exactly the same'],1,'Without terror, and also without forced industrialisation, it stays weak and poor for longer.']],
 talk:['Is avoiding a terrible regime worth a weaker, poorer country?',[['Yes. No Gulag.','Millions are spared. That weighs heavily.'],['Poverty kills too.','It does, quietly, and it rarely gets a memorial.'],['We cannot know.','True. Everything about their world here is informed guesswork, not fact.']]] },

{ id:'Turkey', name:'Turkey', at:[39,34], cover:'place-istanbul', ruled:'Heart of the Ottoman Commonwealth',
 lead:'The empire survived, reformed and still will not name its worst crime.',
 stats:[['Caliphate','Continues'],['Straits','Tolled'],['Armenian genocide','Denied']],
 sectors:[
  ['Politics','place-istanbul','Sultan above, parliament below','A ceremonial sultan and a federal parliament balanced by province. Small parties make governments.','The sultanate was abolished in 1922 in our world.'],
  ['Borders','place-istanbul','No new lines','The Arab provinces stay inside the federation. The Straits stay closed to anyone who will not pay.','The Ottoman Empire was partitioned after 1918.'],
  ['Economy','place-istanbul','Tolls and oil','Ships queue at the Bosphorus. Oil money builds metros and starts the quarrel over who owns it.','Mosul\'s oil was a major prize of the settlement.'],
  ['Religion','truth-caliph','The caliph still rides','Religion and state stay joined. It binds the federation and leaves minorities and secular citizens arguing for equal standing.','Turkey abolished the caliphate in 1924.'],
  ['Cities','place-istanbul','Two continents, one skyline','Domes, bridges and towers, with imperial monuments kept as working offices.','Istanbul lost its status as capital in 1923.'],
  ['Daily life','truth-vigil','Candles facing shields','Each April mourners meet police lines.','From 1915 the Ottoman government committed genocide against its Armenians, killing between 600,000 and 1.5 million. Turkey still rejects the word genocide today.']],
 quiz:[['What office still exists in Istanbul?',['The caliphate','A Roman consul','A Soviet commissar'],0,'Our world ended it in 1924.'],['What does the state still refuse to name?',['The oil quarrel','The Armenian genocide','The Arab revolt'],1,'With the state on the winning side there is no reckoning.']],
 talk:['Can a country reform without admitting what it did?',[['No. Truth comes first.','The mourners at the police line would agree.'],['Reform can open the door.','Sometimes institutions change first and admissions follow decades later.'],['The past is past.','Families who still carry photographs do not experience it as past.']]] },

{ id:'Syria', name:'Syria', at:[35,38], cover:'place-damascus', ruled:'Autonomous Ottoman province',
 lead:'No mandate, no new border twenty kilometres from Damascus, and a loud provincial parliament.',
 stats:[['French mandate','Never'],['Rail to Medina','High speed'],['Oil share','Disputed']],
 sectors:[
  ['Politics','person-0','A fight over the money','Damascus wants oil revenue shared by population. Istanbul offers posts instead.','France ruled Syria under mandate from 1920 to 1946.'],
  ['Borders','place-damascus','One region, still joined','Beirut is a commuter line away. Aleppo and Mosul trade without crossing a frontier.','Mandates separated Lebanon, Syria and Iraq.'],
  ['Economy','place-damascus','The middle of everything','The Hejaz line, rebuilt, makes Damascus the junction of the Arab provinces.','The Hejaz Railway opened to Medina in 1908.'],
  ['Religion','truth-faiths','Bell tower and minaret','Sunni, Alawite, Druze, Christian and Jewish communities live under one imperial law. Coexistence is real and so is hierarchy.','Damascus has long held many faiths, and Ottoman rule had its own violence.'],
  ['Cities','truth-faiths','Old stone, unbroken','The old city and its markets carry no damage from the wars our century brought.','Syria suffered enormous destruction in the war that began in 2011.'],
  ['Daily life','place-damascus','Coffee and the evening walk','Families walk the restored river park. Arabic at home, Turkish in offices.','The Barada river runs through Damascus.']],
 quiz:[['Who ruled Syria under mandate in our world?',['Britain','France','Italy'],1,'In this world there is no mandate.'],['What railway makes Damascus a hub?',['The Hejaz line','The Orient Express only','The Trans-Siberian'],0,'It is rebuilt for fast trains.']],
 talk:['Would one large federation have served this region better than new states?',[['Yes, fewer borders, less war.','Possible. Large empires also crush small peoples.'],['No, people wanted their own states.','Many did, and in this world they are still asking.'],['It depends on the federation.','That is the question the Damascus assembly is fighting over now.']]] },

{ id:'Dem. Rep. Congo', name:'Central Africa', at:[-3,23], cover:'place-kinshasa', ruled:'German colonial administration',
 lead:'The part of the victory the parades leave out. In 2026 the trains have stopped.',
 stats:[['Independence','Not yet'],['Wage against Berlin','2 marks to 10'],['Strike','Third week']],
 sectors:[
  ['Politics','person-3','No vote','Councils may advise. The unions and the churches are the real opposition.','Belgium ruled the Congo until 1960.'],
  ['Borders','truth-labour','One colony from sea to sea','German Africa runs from the Atlantic to the Indian Ocean.','A central African colonial belt was a German war aim. From 1904 to 1908, German forces had already committed genocide against the Herero and Nama in South West Africa.'],
  ['Economy','truth-labour','Who digs the copper','Forced labour ends on paper and survives as a contract a miner cannot leave.','Congo suffered mass death under King Leopold II.'],
  ['Religion','truth-church','The congregation organises','Banned Kimbanguist churches carry the messages no party may print.','Simon Kimbangu was arrested in 1921 and died in prison in 1951.'],
  ['Cities','truth-slum','The wall','One of the richest quarters and one of the largest shanty towns on Earth, side by side.','Colonial cities were segregated by design.'],
  ['Daily life','truth-segregation','Two queues','The signs came down in the 1980s. Checkpoints and pay grades still sort people.','Segregation was routine in colonial African cities.']],
 quiz:[['The strike is in its third week. What has it stopped?',['The copper trains','The airships','The internet'],0,'Rail workers hold the chokepoint.'],['Where does opposition organise when parties are banned?',['In banks','In churches','Nowhere'],1,'Faith carries the movement.']],
 talk:['The Council asks your advice: allow the independence vote now?',[['Yes, now.','Independence wins. There is violence, and it is still their choice to make.'],['Self government first.','Calm is bought with promises, and the next generation rejects them.'],['No.','Troops restart the trains. Hundreds die. The world splits into two trading systems.']]] },

{ id:'India', name:'India', at:[22,79], cover:'truth-india', ruled:'Self-governing within the British Commonwealth',
 lead:'No second war bankrupted London, so freedom came in slow instalments.',
 stats:[['Full army control','1972'],['Partition','Did not happen as ours'],['Status','Under the Crown']],
 sectors:[
  ['Politics','truth-india','Freedom by instalments','Self rule arrived in stages over decades, each one fought for.','India became independent in 1947.'],
  ['Borders','truth-india','No line of 1947','There was no hurried partition. The quarrel over separate states continues inside one dominion.','Partition in 1947 killed hundreds of thousands and displaced millions.'],
  ['Economy','truth-wages','Still supplying the centre','Trade rules favour London longer.','Colonial policy shaped Indian industry and trade.'],
  ['Religion','truth-india','Many faiths, one unsettled house','Hindus, Muslims, Sikhs, Christians and others share a state whose seats are divided by community, which keeps the divisions alive.','Britain used separate electorates by religion.'],
  ['Cities','truth-india','Two capitals in one','Imperial New Delhi still sets the style of government.','New Delhi was inaugurated in 1931.'],
  ['Daily life','truth-india','The long campaign','Every generation has its own protest song.','Mass civil disobedience was central to the independence movement.']],
 quiz:[['Why is freedom slower here?',['Britain is never drained by a second world war','Indians stop campaigning','Britain leaves the Commonwealth'],0,'Our 1947 came after a war that exhausted Britain.'],['What does not happen in 1947?',['A hurried partition','Any politics','Trade'],0,'The question is handled differently and more slowly.']],
 talk:['Is slow, negotiated freedom better than fast freedom with upheaval?',[['Slow saves lives.','It may. It also means decades more of rule by others.'],['Fast. Freedom cannot wait.','1947 was both freedom and catastrophe.'],['Neither is chosen cleanly.','Events usually decide the speed, not leaders.']]] }
],
/* majority faith by country, deliberately simplified */
faiths: {
 colours: {Christianity:'#5b8def', Islam:'#3fae7a', Hinduism:'#e59a3a', Buddhism:'#d9c14a', Judaism:'#b079e0', 'No religion or folk':'#8894a6'},
 islam: "Nigeria,Côte d'Ivoire,Eritrea,Guinea-Bissau,Comoros,Maldives,Bosnia and Herz.,N. Cyprus,Morocco,Algeria,Tunisia,Libya,Egypt,Sudan,Mauritania,Mali,Niger,Chad,Senegal,Gambia,Guinea,Somalia,Djibouti,Turkey,Syria,Iraq,Iran,Jordan,Saudi Arabia,Yemen,Oman,United Arab Emirates,Qatar,Kuwait,Bahrain,Afghanistan,Pakistan,Bangladesh,Indonesia,Malaysia,Brunei,Uzbekistan,Turkmenistan,Tajikistan,Kyrgyzstan,Kazakhstan,Azerbaijan,Albania,Kosovo,Palestine,Lebanon,Sierra Leone,Burkina Faso,W. Sahara,Somaliland",
 hindu: 'India,Nepal,Mauritius,Siachen Glacier', buddhist: 'Singapore,Thailand,Myanmar,Cambodia,Laos,Sri Lanka,Bhutan,Mongolia', jewish: 'Israel',
 secular: 'Netherlands,New Zealand,Uruguay,Hong Kong,Macao,Taiwan,China,Japan,Vietnam,North Korea,South Korea,Czechia,Estonia',
 theirs: {Israel:'Islam', Czechia:'Christianity', Estonia:'Christianity'},
 notes: [
  ['The Holy Land', [31.8,35.2], 'Ours: Israel has a Jewish majority. Theirs: an Ottoman province with a Muslim majority and a growing, capped Jewish community.'],
  ['Warsaw', [52.2,21], 'Theirs: millions of descendants of Polish Jews are alive and at home. Ours: that community was almost entirely destroyed.'],
  ['Russia', [56,45], 'Theirs: the Orthodox Church was never persecuted by a Soviet state and holds far more land and power.'],
  ['Central Europe', [50,14], 'Theirs: without communist rule, we guess Czechia and Estonia stay more churchgoing. Czech drift from the church had already begun, so this is uncertain.'],
  ['Istanbul', [41,29], 'Theirs: the caliphate continues as a religious and political office.'],
  ['Congo', [-4.3,15.3], 'Theirs: banned churches are the backbone of the independence movement.']
 ]
}
};
