window.lives('axis', [
 ['marta', 'Marta Wiśniewska', 'Labour pass', 'Poland', [2,2,6,8], 'A seamstress sent west to work, trying to get home to her daughter.'],
 ['claude', 'Claude Perrin', 'Client citizen', 'France', [5,5,7,4], 'A railway clerk who types the departure lists.'],
 ['ruth', 'Ruth Alden', 'American envoy', 'America', [8,7,8,6], 'A consul with a limited number of visas.']
], {
 marta: ['Germany','France','Italy','Ukraine','Russia','Poland'],
 claude: ['Germany','Poland','Ukraine','Italy','United Kingdom','France'],
 ruth: ['United Kingdom','France','Germany','Poland','Japan','United States of America']
}, {
 'Germany': [['Your labour badge is checked at every door.','You are a useful foreigner, watched politely.','Your diplomatic card is read very slowly.'], 'A clerk offers to lose a file for a price.',
   ['Pay',[-3,0,1,1],'One name leaves the list. You do not know whose replaces it.'],['Walk away',[0,0,0,-2],'The file goes where files go.']],
 'Poland': [['Home, but your street has a new name.','You are the enemy’s clerk here.','You are escorted and shown only what was chosen.'], 'Someone is knocking quietly after curfew.',
   ['Open the door',[-1,0,-3,3],'They sleep on the floor. The household now shares the risk.'],['Stay still',[0,0,1,-3],'The knocking stops. You remember the sound.']],
 'France': [['A porter slips you bread.','Home. Your desk and your lists are waiting.','An official smiles and denies your request.'], 'Tonight’s departure list lies in front of you, or within reach.',
   ['Alter a name',[0,0,-3,3],'One family is not on the platform.'],['Leave it',[1,0,1,-3],'The train leaves on time.']],
 'United Kingdom': [['The harbour office stamps you through in silence.','An adviser checks your loyalty card.','The government receives you, with a minder.'], 'A resistance courier asks you to carry film.',
   ['Carry it',[0,1,-3,3],'The pictures reach Canada.'],['Refuse',[0,0,1,-2],'The courier tries someone else.']],
 'Russia': [['A partisan asks what you saw in the west.','You pass through the burnt belt under guard.','No one at the border can say who rules today.'], 'A village asks for your coat and papers to get a man out.',
   ['Give them',[-2,0,-2,3],'He crosses. You are cold and unregistered.'],['Keep them',[0,0,1,-2],'You keep your name. He keeps hiding.']],
 'Ukraine': [['An overseer counts you with the others.','You are asked to check the grain manifest.','The fields are shown to you from a distance.'], 'A child asks you to teach her letters.',
   ['Teach her',[-1,1,-2,2],'She writes her name in the dust and then wipes it.'],['Not here',[0,0,1,-2],'Four years of school remains the law.']],
 'Italy': [['The guard is bored and waves you on.','A fellow clerk offers you coffee and gossip.','Your hosts hope America will trade.'], 'A priest needs a forged travel stamp.',
   ['Help make it',[0,1,-2,2],'The stamp passes. This time.'],['Decline',[1,0,1,-1],'He blesses you anyway.']],
 'Japan': [['Your pass means nothing here.','You are searched for radios.','You are bowed to and followed.'], 'A woman asks you to carry her testimony abroad.',
   ['Carry it',[0,1,-2,3],'It is filed. Filed is not forgotten.'],['It is too dangerous',[0,0,1,-2],'She folds the paper very small.']],
 'United States of America': [['The harbour officer sends you back to wait.','Your papers are called collaborator papers.','Home. The quota has not changed.'], 'One visa is left and two families are waiting.',
   ['Sign it illegally twice',[-2,0,-3,3],'Both board. Your career does not survive review.'],['Follow the quota',[1,0,1,-3],'You choose the family with the better forms.']]
});
