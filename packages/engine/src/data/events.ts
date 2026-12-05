import type { EventDef } from "../types.js";
export const EVENTS: EventDef[] = [
{id:'jelly_stapler',title:'The Jelly Incident',cat:'prank',w:3,cd:30,not:['jim','dwight'],desc:'Someone has set a stapler inside a block of gelatin. Dwight is furious and has started questioning everyone in the office.',ch:[
{t:'Help Jim pull another prank',fx:{cha:3,rep:-2,hap:3},rel:{jim:6,dwight:-6},set:'pranked',o:'The sequel is even better than the original. Dwight is now keeping a notebook.'},
{t:'Tell Dwight who did it',fx:{rep:1,str:2},rel:{dwight:6,jim:-6},o:'Dwight thanks you with a stiff nod. Jim doesn’t look up from his monitor all afternoon.'},
{t:'Pretend you know nothing',fx:{str:3},o:'Your poker face holds. Your pulse does not.'},
{t:'Try to resolve it',fx:{cre:2,rep:3,str:4,en:-4},rel:{dwight:2,jim:2},o:'You broker a truce that lasts until lunch.'}]},
{id:'prank_back',title:'Payback',cat:'prank',w:2.5,cd:60,flag:'pranked',no:'paid',desc:'Your desk looks perfectly normal. That’s what worries you. Something in the drawer is ticking.',ch:[
{t:'Laugh it off',fx:{cha:3,hap:2,rep:1},set:'paid',o:'Your reaction is gracious, which somehow annoys everyone more.'},
{t:'Plan a bigger prank',fx:{cre:3,str:3,en:-5},rel:{dwight:-4},set:'paid',o:'The war escalates. Productivity drops across the entire floor.'},
{t:'File a complaint',fx:{rep:-2,str:-2},set:'paid',o:'Your complaint is logged and instantly forgotten, but people stop leaving things in your drawer.'}]},
{id:'fire_drill',title:'Fire Drill',cat:'chaos',w:2,cd:20,desc:'The alarm sounds. Nobody is sure it’s a drill, and one person in the building is certain it’s not.',ch:[
{t:'Take charge and lead everyone out',fx:{rep:3,cha:1,en:-3},o:'You get a clean evacuation. People remember.'},
{t:'Grab snacks and go',fx:{hap:3,rep:-1},o:'The vending machine contents travel better than expected.'},
{t:'Stay at your desk',fx:{rep:-3,str:2},o:'You’re escorted out. Politely, then not so politely.'}]},
{id:'sales_contest',title:'Regional Sales Contest',cat:'sales',w:2.5,cd:35,dept:['sales','mgmt'],desc:'Corporate announces a sales contest. The prize is a bonus and a plaque nobody asked for.',ch:[
{t:'Work nights and weekends',fx:{eth:2,en:-9,str:6,rep:3},m:350,o:'You land two big accounts. The plaque is hideous. The bonus is real.'},
{t:'Team up with a rival',fx:{cha:3,rep:2},m:150,rel:{dwight:4,jim:4},o:'Splitting the commission feels like losing and winning at once.'},
{t:'Sit this one out',fx:{hap:2,rep:-2},o:'You get an unexpectedly relaxed month.'}]},
{id:'party_committee',title:'Party Planning Committee',cat:'party',w:2.5,cd:25,desc:'The party committee wants your vote on a theme. Angela has a binder, and she is holding it like a weapon.',ch:[
{t:'Back Angela’s binder',fx:{hap:-1,rep:1},rel:{angela:6,kelly:-2},o:'The party is orderly, tasteful and a little tense.'},
{t:'Pitch something fun',fx:{cre:3,hap:3},rel:{angela:-5,kelly:4},o:'Your idea wins by one vote. Angela writes your name down.'},
{t:'Volunteer to host',fx:{rep:2,en:-5},m:-60,rel:{angela:3},o:'You spend your own money on streamers. Everyone has a good time.'}]},
{id:'conf_meeting',title:'Emergency Meeting',cat:'chaos',w:3,cd:12,not:['michael'],desc:'Michael calls everyone into the conference room. The agenda is a surprise to the attendees, and to Michael.',ch:[
{t:'Take careful notes',fx:{iq:1,rep:2,hap:-2},rel:{michael:2},o:'You are the only person who knows what was decided. It was nothing.'},
{t:'Suggest wrapping up early',fx:{cha:2,rep:-1,hap:2},rel:{michael:-2},o:'Half the room cheers. Michael pretends he planned a short meeting.'},
{t:'Daydream through it',fx:{str:-4,hap:2,rep:-1},o:'It was a restful hour.'}]},
{id:'car_trouble',title:'Strange Noise',cat:'money',w:2,cd:30,desc:'Your car makes a noise it has never made before. The mechanic makes a face.',ch:[
{t:'Fix it properly',m:-620,fx:{str:2},o:'Expensive, but the noise is gone.'},
{t:'Patch it cheaply',m:-180,set:'shaky',later:['breakdown',8],o:'The noise is quieter. That feels like progress.'},
{t:'Take the bus for a while',fx:{en:-4,hap:-3},o:'Public transit builds character, apparently.'}]},
{id:'breakdown',title:'Roadside',cat:'money',w:0,cd:99,desc:'The cheap patch fails on the highway, in the rain, ten minutes before a client meeting.',ch:[
{t:'Pay for the tow and repair',m:-480,fx:{str:5,rep:-1},o:'You make the meeting forty minutes late and slightly damp.'}]},
{id:'family_visit',title:'Family Weekend',cat:'family',w:2,cd:30,desc:'A relative announces a visit. Their schedule is flexible. Yours is not.',ch:[
{t:'Host them properly',m:-120,fx:{hap:5,en:-6},o:'It’s loud, warm and exhausting.'},
{t:'Visit briefly',fx:{hap:1,str:1},o:'Lunch goes fine. Everyone understands.'},
{t:'Cancel and apologize',fx:{hap:-4,str:-2},o:'You’re off the hook. The guilt is not.'}]},
{id:'coffee',title:'An Invitation',cat:'romance',w:2,cd:30,desc:'{who} lingers at your desk and asks if you want to get coffee. This is not about the coffee.',ch:[
{t:'Say yes',fx:{hap:4,str:-3,rep:-1},rel:{$:10},set:'romance',o:'Coffee turns into dinner. People notice.'},
{t:'Keep it professional',fx:{rep:2,hap:-1},rel:{$:-2},o:'The moment passes. So does the coffee.'},
{t:'Suggest the whole office goes',fx:{cha:2,hap:1},rel:{$:3},o:'Seven people show up. The conversation is fine.'}]},
{id:'layoffs',title:'Restructuring Rumors',cat:'career',w:2,cd:50,min:{},desc:'A leaked memo mentions restructuring. Everyone suddenly discovers how much work they have.',ch:[
{t:'Update your résumé quietly',fx:{str:4,hap:-2},set:'looking',o:'You’re prepared. You’re also a little paranoid.'},
{t:'Volunteer to transfer to Stamford',fx:{str:2,rep:3},br:'Stamford',o:'You pack up. A new branch, a new coffee machine.'},
{t:'Outwork everyone',fx:{eth:2,en:-8,str:6,rep:3},o:'Management notices. So do your coworkers.'}]},
{id:'promo_offer',title:'A Chance at the Next Level',cat:'career',w:4,cd:40,promo:1,min:{rep:55,eth:45},wr:24,desc:'Your manager pulls you aside. There’s an opening, and your name came up.',ch:[
{t:'Accept the promotion',promote:1,raise:.12,fx:{str:5,rep:2,hap:4},o:'You’re promoted. The raise is real, and so is the extra work.'},
{t:'Negotiate for more',need:{cha:55},promote:1,raise:.2,fx:{str:6,rep:1,cha:1},o:'You hold your nerve and the number goes up.'},
{t:'Decline politely',fx:{hap:2,rep:-1},o:'You prefer the job you know. Some people will never understand.'}]},
{id:'help_colleague',title:'Buried in Work',cat:'chaos',w:2.5,cd:20,desc:'{who} is buried under a deadline and asks for help. You have your own deadline.',ch:[
{t:'Pitch in',fx:{en:-6,rep:2,hap:1},rel:{$:8},later:['favor',10],o:'You work through lunch. {who} won’t forget it.'},
{t:'Offer advice only',fx:{hap:1},rel:{$:2},o:'It helps a little.'},
{t:'Say you’re too busy',fx:{en:2,rep:-1},rel:{$:-4},o:'You get your own work done. The silence afterward is long.'}]},
{id:'favor',title:'A Good Word',cat:'career',w:0,cd:0,desc:'{who} spoke up for you in a budget meeting. It was noticed.',ch:[
{t:'Send a thank-you note',fx:{rep:3,hap:3},rel:{$:5},o:'It’s a small gesture that lands well.'},
{t:'Ask about a raise',raise:.05,fx:{rep:2,str:2},o:'The timing works. You get a modest bump.'}]},
{id:'side_business',title:'The Side Business',cat:'biz',w:2,cd:60,no:'invested',min:{cre:55},desc:'A friend pitches custom desk accessories for offices and needs a $1,500 investment.',ch:[
{t:'Invest $1,500',m:-1500,set:'invested',later:['side_payoff',16],fx:{str:2,cre:2},o:'You’re in. Weekends will never be the same.'},
{t:'Contribute time instead',fx:{en:-5,cre:2},m:200,o:'Your effort earns a small share.'},
{t:'Pass',fx:{hap:-1},o:'It probably wouldn’t have worked anyway.'}]},
{id:'side_payoff',title:'Break-even',cat:'biz',w:0,cd:0,desc:'The side business finally pays out. It’s modest, but it’s yours.',ch:[
{t:'Reinvest it',fx:{cre:2,rep:1},m:600,o:'The business grows slowly.'},
{t:'Pocket the profit',m:2600,fx:{hap:5},o:'Your first real payout. It’s nice.'}]},
{id:'bonus',title:'Quarterly Bonus',cat:'money',w:2,cd:25,min:{rep:50},desc:'A bonus lands in your account. It’s smaller than the memo implied.',ch:[
{t:'Save it',m:600,fx:{str:-2},o:'Responsible, if not exciting.'},
{t:'Treat yourself',m:150,fx:{hap:6},o:'You buy something unnecessary and wonderful.'}]},
{id:'gossip',title:'Break Room Rumor',cat:'gossip',w:2.5,cd:20,desc:'Word in the break room is that {who} was seen leaving the manager’s office with a folder.',ch:[
{t:'Spread it',fx:{hap:2,cha:1,rep:-2},rel:{$:-4},o:'The story gets bigger every time. It’s fun until it comes back.'},
{t:'Ignore it',fx:{rep:1},o:'Rumors die when nobody carries them.'},
{t:'Investigate',fx:{iq:1,str:2},rel:{$:-1},o:'It’s boring. It was a folder of vending machine receipts.'}]},
{id:'warehouse',title:'Short Delivery',cat:'chaos',w:2,cd:20,desc:'A delivery is short. Down in the warehouse, the crew has opinions about the paperwork.',ch:[
{t:'Fix the paperwork yourself',fx:{eth:2,en:-3,rep:2},o:'The warehouse crew respects someone who shows up.'},
{t:'Blame the system',fx:{rep:-2,hap:1},o:'The system takes it well.'}]}];

