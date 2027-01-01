/* Extra levels. Each row: what the person did, name. */
RealmLevels.init({id:"syria-historical-figures",bank:figuresData,row:([achievement,name])=>({achievement,name}),onLevel:set=>{const own=set.map(f=>f.name);allNames.splice(0,allNames.length,...own,...["King Nebuchadnezzar","Emperor Aurelian","Trajan"]);},more:[
 [
  [
   "Roman emperor born in Emesa, today's Homs, who tried to put a Syrian sun god above Jupiter.",
   "Elagabalus"
  ],
  [
   "First Umayyad caliph, who ruled from Damascus.",
   "Muawiya I"
  ],
  [
   "Umayyad caliph who commissioned the Great Mosque of Damascus.",
   "Al-Walid I"
  ],
  [
   "Tenth-century ruler of Aleppo, famous as a patron of poets.",
   "Sayf al-Dawla"
  ],
  [
   "Syrian-born wife of the emperor Septimius Severus, known for her circle of scholars.",
   "Julia Domna"
  ]
 ],
 [
  [
   "Satirist from Samosata who wrote in Greek and imagined a trip to the Moon in 'A True Story'.",
   "Lucian"
  ],
  [
   "Damascus physician who described how blood passes through the lungs.",
   "Ibn al-Nafis"
  ],
  [
   "Poet from Damascus loved for modern verse about love and politics, who died in 1998.",
   "Nizar Qabbani"
  ],
  [
   "Syrian poet born Ali Ahmad Said, known by a single pen name.",
   "Adonis"
  ],
  [
   "Scholar of Damascus who wrote a huge history of the city in the 12th century.",
   "Ibn Asakir"
  ]
 ]
]});
