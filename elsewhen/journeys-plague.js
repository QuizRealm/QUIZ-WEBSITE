window.lives('plague', [
 ['alys', 'Alys Carter', 'Manor bound', 'England', [1,2,6,7], 'A serf walking away to find a printer.'],
 ['renzo', 'Renzo Bardi', 'Merchant’s son', 'Italy', [8,6,7,3], 'A banker sent to collect what is owed.'],
 ['mei', 'Lin Mei', 'Licensed traveller', 'China', [6,5,4,5], 'An engineer selling engines to hungry kingdoms.']
], {
 alys: ['France','Germany','Poland','Italy','Spain','United Kingdom'],
 renzo: ['Egypt','India','Spain','Mexico','France','Italy'],
 mei: ['India','Egypt','Italy','Germany','Poland','China']
}, {
 'United Kingdom': [['Home. The steward has your name.','The lord wishes to borrow.','Your engines are admired.'], 'A neighbour’s field has failed and the rent is due.',
   ['Lend grain',[-2,0,0,3],'They stay another year.'],['Buy their lease',[3,0,0,-3],'They are on the road by autumn.']],
 'France': [['A gendarme asks whose you are.','The court invites you to dine.','A licence is demanded for each engine.'], 'Bread rioters run past your door with guards behind.',
   ['Let them in',[-1,0,-3,3],'Five hide under sacks.'],['Bar the door',[0,0,2,-3],'The shouting moves down the street.']],
 'Italy': [['A dock master taxes your bundle.','Home. The counting house smells of the canal.','Rival banks court you.'], 'A debtor asks for one more month.',
   ['Give it',[-2,0,0,2],'He sends his daughter with thanks.'],['Send him to the galleys',[3,0,0,-3],'The account balances.']],
 'Germany': [['Forest wardens search you for cut wood.','A prince wants a loan.','A prince wants guns.'], 'A hidden press needs money or metal.',
   ['Help the press',[-2,2,-2,2],'Sheets reach three towns.'],['Report it',[3,-1,1,-3],'The press is broken in the square.']],
 'Egypt': [['An officer counts your bags.','The soldiers want their own loan.','The canal gangs pass your carriage.'], 'A foreman offers you cheap labour from a forced gang.',
   ['Take it',[3,0,0,-3],'The work is done early.'],['Pay free workers',[-3,0,0,3],'It takes a month longer.']],
 'Poland': [['You sleep in a barn that has been sold.','A noble signs for anything.','The overseer wants a counting machine.'], 'A family asks you to write a petition.',
   ['Write it',[-1,1,-2,2],'The noble reads the first line.'],['It will not help',[0,0,1,-1],'They agree, and are quieter afterwards.']],
 'China': [['The examiners find your papers wanting.','You are kept in the foreigners’ quarter.','Home. The examination hall is lit all night.'], 'An order wants engines that will be used on rioters.',
   ['Sell them',[4,0,0,-3],'The price is excellent.'],['Refuse the order',[-3,0,-1,3],'Another foundry accepts.']],
 'Spain': [['A tribunal asks about your grandparents.','The crown asks for war credit.','Your punched card is wrong.'], 'A neighbour of doubtful lineage needs a witness.',
   ['Vouch for them',[-1,0,-3,3],'Your own card is now under review.'],['Stay out of it',[0,0,1,-3],'Their house is sold in a week.']],
 'Mexico': [['A mission school takes your bundle.','Your estate manager meets you.','Your rails are wanted inland.'], 'A village asks for the deed that proves the land was theirs.',
   ['Find and return it',[-2,1,-2,3],'A court ignores it. They keep it anyway.'],['Burn it',[3,0,1,-3],'The claim ends in smoke.']],
 'India': [['A pilgrim shares food with you.','The weavers want silver, not paper.','A court wants engines for war.'], 'A weaver is about to pledge a child to a lender.',
   ['Pay the lender',[-3,0,0,3],'The child stays at the loom at home.'],['It is their custom',[0,0,0,-2],'The ink dries.']]
});
