/* Three lives through the same world. meters: [money, freedom, safety, conscience], each 0 to 10.
   country entry: arrive = what the border does to each person (in order); choice = [question, [label, effects, what happens] x2] */
window.JOURNEY = {
meters: ['Money', 'Freedom', 'Safety', 'Conscience'],
people: [
 {id:'leyla', name:'Leyla Haddad', picture:'person-0', papers:'Ottoman citizen', home:'Damascus', start:[7,7,7,5],
  bio:'A rail minister with a good office, a government that wants her quiet and a province that wants its oil money.'},
 {id:'pieter', name:'Pieter Vandamme', picture:'person-1', papers:'Associate', home:'Ghent', start:[4,4,7,6],
  bio:'A tram mechanic who prints ballot papers at night. Arrested twice. A third time would end his work permit.'},
 {id:'joseph', name:'Joseph Mbala', picture:'person-3', papers:'Colonial subject', home:'Kinshasa', start:[3,2,7,7],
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

/* Round 3: a six border route each, ending at home; choices where both sides cost someone; effects [money, freedom, safety, conscience] */
Object.assign(window.JOURNEY, {
 routes: {leyla:['Germany','Russia','Ukraine','India','Turkey','Syria'], pieter:['Germany','Poland','Russia','Ukraine','France','Belgium'], joseph:['Belgium','France','Germany','India','Turkey','Dem. Rep. Congo']},
 echoes: [['Belgium',0,'The guard has a photograph of you with papers under your arm.'], ['Germany',0,'A docker has seen your name under the copper statement. He will not take your bag.'], ['Turkey',1,'A porter shows you your photograph, folded in his cap. He waves you through.'], ['Russia',0,'A policeman asks how you know the woman you vouched for.']]
});
(() => {
const C = window.JOURNEY.countries, set = (k, c, by) => { C[k].choice = c; if (by) C[k].by = by; };
set('Germany', ["A Berlin firm offers a year's pay to sign a statement that its copper is freely mined. People at home need money this month.", [['Sign',[3,0,1,-3],'The money arrives on Friday. In March your name is printed beside a photograph of the mine.'], ['Refuse',[-2,0,-1,2],'A clerk writes "uncooperative" in your file. Someone else signs by lunch.']]]);
set('Belgium', ['A woman with a child asks you to take her ballot papers through the checkpoint. If she is caught with them, she may lose the child.', [['Take the papers',[0,1,-3,2],'The guard lifts the top sheet, looks at you, and puts it back. You will never know why.'], ['Walk beside her and leave them behind',[0,-1,1,0],'You both get through. The bundle stays under a tram seat. A street votes without it.']]],
 {pieter:['Your own ballot papers are in the bag. One more arrest ends your work permit. Your neighbour, never arrested, mother of two, offers to carry them.', [['Let her carry them',[0,2,1,-3],'She gets through. At her door she asks if you would have done the same for her.'], ['Carry them yourself',[-2,2,-3,1],'A policeman opens the bag, reads one paper and keeps it. "Go home," he says. "Tonight."']]]});
set('France', ['A bread queue wants to hear that the war should be fought again. A man with a notebook is listening.', [['Tell them what they want',[2,1,-1,-3],'They buy you a meal. Two boys ask where they can enlist.'], ['Tell them it would bury their sons',[-1,0,-2,2],'A bottle breaks near your head. One mother walks you to the station.']]]);
set('Poland', ["A family asks for help reclaiming their farm. The man living there is a settler's grandson with three children, all born in that house.", [['File the claim',[-2,1,-1,1],'The claim is stamped "received". The youngest child watches you from the window.'], ['Arrange a payment instead',[1,0,1,-2],'The settler pays you a fee. The family takes the money and thanks neither of you.']]]);
set('Ukraine', ['A broker sells grain cheaply. A village says it was taken from their barns. People at home are hungry.', [["Buy the broker's grain",[2,0,1,-3],'It arrives in nine days. One sack has a child\'s name stitched inside.'], ['Buy half as much from the village',[-3,0,0,2],'Half your people eat. The broker remembers your face.']]]);
set('Russia', ['An engineer asks you to be her guarantor. She admits she once informed for the police to keep her job.', [['Sign for her',[0,1,-3,2],'She crosses on Tuesday. Your name now sits beside hers in two police files.'], ['Refuse',[0,0,1,-2],'She folds the form very small and puts it back in her coat.']]]);
set('Turkey', ['Armenian mourners are walking into a police line. A photographer pushes a roll of film into your hand.', [['Stay and stand with them',[0,1,-3,3],'An old woman takes your arm. The police photograph you both.'], ['Leave now and get the film out',[-1,2,-2,1],'The picture runs in nine countries. The mourners only saw you leave.']]]);
set('India', ['Students ask you to sign for full independence. An older organiser warns that London will use a foreign name to call the movement foreign.', [['Sign',[0,2,-2,0],'London quotes your name to call the movement foreign. The students quote it too.'], ['Decline and pay a lawyer',[-2,0,0,2],'Your name appears nowhere. Eleven arrested students have someone to speak for them.']]]);
C.Syria.by = {leyla:['The oil vote is tied. Istanbul will lay the Aleppo line, the one you have wanted for nine years, if you vote no.', [['Take the railway',[2,-3,2,-1],'The first rails arrive in spring. The oil law will not come back for twenty years.'], ['Vote to share the oil',[-2,3,-2,1],'It passes by one. Your plans for Aleppo go into a drawer.']]]};
C['Dem. Rep. Congo'].by = {joseph:['The company will pay every striker today and take them all back. All except you and two others.', [['Accept and walk away',[-2,-2,2,2],'The trains move by evening. Men who followed you look at the ground as you pass.'], ['Refuse the offer',[-1,3,-3,-1],'The strike holds. A child in your lodging is taken to the mission clinic.']]]};
})();
