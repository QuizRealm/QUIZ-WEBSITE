/* Three lives through the same world. meters: [money, freedom, safety, conscience], each 0 to 10.
   country entry: arrive = what the border does to each person (in order); choice = [question, [label, effects, what happens] x2] */
window.JOURNEY = {
meters: ['Money', 'Freedom', 'Safety', 'Conscience'],
people: [
 {id:'leyla', name:'Leyla Haddad', picture:'person-0', papers:'Ottoman citizen', home:'Damascus', start:[7,7,7,5],
  bio:'A rail minister with a good office, a government that wants her quiet and a province that wants its oil money.'},
 {id:'pieter', name:'Pieter Vandamme', picture:'person-1', papers:'Associate', home:'Ghent', start:[4,4,5,6],
  bio:'A tram mechanic who prints ballot papers at night. Arrested twice. A third time would end his work permit.'},
 {id:'joseph', name:'Joseph Mbala', picture:'person-3', papers:'Colonial subject', home:'Kinshasa', start:[2,2,3,7],
  bio:'A signalman who taught himself law by post. The strike he leads has stopped the copper trains.'}
],
countries: {
'Germany': {arrive:['You pass the desk for foreign dignitaries. A clerk still checks your papers twice.','You queue at counter two. Full citizens walk past you.','You need a sponsor, a health stamp and a return ticket before you may leave the station.'],
 choice:['A Berlin firm offers a contract that depends on cheap labour elsewhere.',[['Sign it',[3,0,1,-2],'The money is good. You do not ask where the copper comes from.'],['Turn it down',[-1,0,-1,2],'A clerk notes your refusal. You sleep well.']]]},
'Belgium': {arrive:['Police salute your diplomatic card and look at nothing else.','Home ground. An officer reads your name and then reads it again.','A hotel says it has no rooms. The next one says the same.'],
 choice:['A stranger asks you to carry a bundle of ballot papers across the square.',[['Carry them',[0,1,-3,3],'You make it, barely. Sixty households now have a ballot.'],['Walk on',[0,-1,1,-2],'Nothing happens to you. The stranger is arrested that evening.']]]},
'France': {arrive:['Waved through. France wants friends in the Ottoman government.','Your papers are German stamped, and the porter will not carry your bag.','An official asks whether you have come to stay, and writes down your answer.'],
 choice:['A northern town asks you to speak at a bread queue about what was taken.',[['Speak',[0,1,-2,2],'They listen. So does a man with a notebook.'],['Stay quiet',[0,0,1,-1],'You give money for bread and leave early.']]]},
'Poland': {arrive:['A German officer, not a Polish one, opens your case.','Seasonal workers are searched first. You are used to it.','The guards argue about whether you may enter at all. You wait five hours.'],
 choice:['A family asks you to help trace land taken from their grandparents in the border strip.',[['Help them',[-2,0,-1,3],'You find the deed. No court will hear it, but they have a name and a date.'],['Say it is hopeless',[0,0,1,-2],'It probably is. They thank you politely.']]]},
'Ukraine': {arrive:['The grain brokers take you to dinner.','A neutral country. For one week nobody asks your grade.','The border officer shrugs and stamps. You are not sure what to do with your hands.'],
 choice:['A broker offers cheap grain that a neighbouring village says is theirs.',[['Buy it',[3,0,0,-3],'Your people eat well this winter.'],['Refuse',[-2,0,0,2],'The broker sells it to someone else by noon.']]]},
'Russia': {arrive:['An old minister meets you personally. Russia needs buyers.','A German passport stripe is not loved here. You sleep in the station.','Nobody has seen papers like yours. They keep them overnight.'],
 choice:['An engineer with no prospects asks you to help them emigrate.',[['Vouch for them',[-1,1,-2,2],'They get out. Your name is on the form if anything goes wrong.'],['Decline',[0,0,1,-1],'They nod as if they expected it.']]]},
'Turkey': {arrive:['Your own capital. The porters know your title.','A visa, a fee and a photograph. The Straits are not for associates.','Held at the quay until a union lawyer arrives.'],
 choice:['It is April. Armenian mourners are walking into a police line.',[['Stand with them',[-1,1,-3,3],'You are photographed in the front row.'],['Cross the street',[0,-1,1,-3],'The candles are behind you. You do not forget them.']]]},
'Syria': {arrive:['Home. The station master takes your coat.','Damascus lets you work for three months. It is more than Berlin would.','A Congolese engineer once built part of this line. A guard remembers and lets you through.'],
 choice:['The assembly votes on sharing oil money by population instead of imperial favour.',[['Back the vote',[-1,3,-2,2],'The motion passes narrowly. Istanbul remembers who spoke.'],['Back Istanbul',[2,-2,2,-2],'You are offered a larger office.']]]},
'Dem. Rep. Congo': {arrive:['Escorted in a separate car with the windows closed.','You share a second class queue with Africans who have waited since dawn, and you are called first.','Home. The segregation signs are gone. The habit is not.'],
 choice:['The strike is in its third week and families are running out of food.',[['Hold the line',[-3,3,-3,3],'Nobody goes back. Europe has eighteen days of copper left.'],['Accept the partial offer',[2,-2,2,-1],'Wages rise. The vote is postponed again.']]]},
'India': {arrive:['Received as an official. The viceroy\'s office sends a car.','A long sea voyage on a work permit that names your employer.','Two subjects of two empires compare passports on the dock and laugh.'],
 choice:['Students ask you to sign a public letter demanding full independence.',[['Sign',[0,2,-2,2],'Your signature is read aloud. It travels further than you will.'],['Politely refuse',[0,-1,1,-1],'They thank you and move to the next person.']]]}
}
};
