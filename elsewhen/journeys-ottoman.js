window.lives('ottoman', [
 ['nadia', 'Nadia Khoury', 'Provincial citizen', 'Damascus', [5,5,7,6], 'A rail signal engineer whose brother is on a list.'],
 ['stefan', 'Stefan Ilić', 'Restricted province', 'The Balkans', [3,3,7,7], 'A schoolteacher who keeps a banned song book.'],
 ['yusuf', 'Yusuf Demir', 'Capital resident', 'Istanbul', [7,6,8,4], 'A clerk in the file office who has just seen his own name.']
], {
 nadia: ['Saudi Arabia','Israel','Egypt','Turkey','Iraq','Syria'],
 stefan: ['Austria','Turkey','Armenia','Iraq','Greece','Serbia'],
 yusuf: ['Egypt','Israel','Armenia','Austria','Serbia','Turkey']
}, {
 'Turkey': [['The scanner pauses on your surname, then lets you pass.','Your province code sends you to the slow queue.','Your own office badge opens the gate.'], 'A stranger asks you to check whether a relative is still alive in the files.',
   ['Look it up',[0,0,-3,3],'She is alive. Your search is now part of your own file.'],['Refuse',[0,0,1,-2],'He thanks you politely, which is worse.']],
 'Austria': [['Your work permit is valid for nine days.','The guard reads your travel reason twice.','You are greeted as someone important.'], 'A family offers cash to hide their son in your rail compartment.',
   ['Hide him',[2,0,-3,3],'He steps off west of the wire. You never learn his name again.'],['Send him away',[0,0,1,-2],'You watch the patrol drone follow him down the platform.']],
 'Greece': [['A harbour officer photographs your hands.','They search your bag for songs.','Your rank gets you a seat inside.'], 'A shipowner offers work on a contract you could not leave.',
   ['Sign',[3,-3,1,0],'The pay is real. So is the clause about your passport.'],['Decline',[-1,1,0,1],'You keep your papers and an empty pocket.']],
 'Serbia': [['Your district is marked amber.','Home. The cameras know you.','The village goes quiet when your uniform appears.'], 'Your old neighbour is printing a leaflet and needs paper.',
   ['Bring the paper',[-1,1,-3,3],'The leaflet travels two valleys before it is traced.'],['Report it first',[2,-1,2,-3],'Your score rises. His house is empty by spring.']],
 'Egypt': [['Your ration card does not work here.','You are told to register at a second office.','A car is waiting for you.'], 'A canal clerk will change your record for a fee.',
   ['Pay him',[-3,1,2,-1],'A black mark disappears. He keeps a copy.'],['Keep the money',[0,0,-1,1],'The mark follows you to the next gate.']],
 'Iraq': [['A pipeline guard checks your boots for sand from the wrong place.','They ask why a teacher is near the oil.','You are shown the clean side of town.'], 'Workers ask you to carry their wage complaint to the capital.',
   ['Carry it',[0,1,-2,2],'Someone reads it. Two of the signers are moved.'],['Burn it',[1,0,1,-2],'No one is moved. No one is paid.']],
 'Syria': [['Home. The station master looks away from your brother’s name.','Pilgrim trains leave without you.','Your ticket is upgraded without asking.'], 'The governor’s man wants names from your street.',
   ['Give one name',[2,-1,3,-3],'You choose someone who has already left. You hope.'],['Give none',[-1,0,-3,3],'They let you go home, for now.']],
 'Saudi Arabia': [['Your pilgrim tag lights green.','Your tag lights amber.','A guide takes you past the queue.'], 'A contract worker asks you to smuggle out his passport complaint.',
   ['Take it',[0,1,-2,2],'It reaches a lawyer who can do very little.'],['Say no',[0,0,1,-1],'He nods. He has heard it before.']],
 'Israel': [['The guard asks which community, and writes it down.','You are told to leave by sunset.','Your pass opens both quarters.'], 'A refugee with no permit asks for a place on the floor.',
   ['Let him stay',[-1,0,-3,3],'He leaves before dawn. The neighbours saw.'],['Turn him away',[0,0,1,-3],'He is put on a ship that evening.']],
 'Armenia': [['A soldier tells you there is nothing to see here.','Your book is confiscated at the checkpoint.','A registry officer shows you the new map.'], 'An old woman asks you to photograph what is left of her family’s church.',
   ['Photograph it',[0,1,-3,3],'One picture gets past the filters.'],['Put the camera away',[0,-1,1,-3],'She understands. She has asked many people.']]
});
