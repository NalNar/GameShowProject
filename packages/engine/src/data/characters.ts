import type { CharacterDef } from "../types.js";
// s order: iq,cha,cre,eth,en,hap,hp,rep,str
export const CHARACTERS: CharacterDef[] = [
{id:'michael',n:'Michael Scott',t:'Regional Manager',d:'mgmt',lv:5,sal:68000,age:45,s:[45,70,60,40,75,70,65,55,45],r:{stanley:30,oscar:30,angela:40,pam:65,ryan:65},l:{party:1.8,prank:1.2},b:'Desperate to be loved and convinced he’s a natural leader. Big heart, bigger blind spots.'},
{id:'jim',n:'Jim Halpert',t:'Sales Representative',d:'sales',lv:2,sal:42000,age:27,s:[65,75,70,45,65,70,70,60,30],r:{pam:75,dwight:35,michael:55},l:{prank:2},b:'Quick-witted and quietly bored. Better at the job than he lets on.'},
{id:'dwight',n:'Dwight Schrute',t:'Sales Representative',d:'sales',lv:2,sal:45000,age:33,s:[60,40,50,90,85,55,85,50,60],r:{jim:30,angela:70,michael:65,pam:40},l:{sales:2,prank:1.5},b:'Relentless, loyal and intensely competitive. Wants the manager’s chair.'},
{id:'pam',n:'Pam Beesly',t:'Receptionist',d:'office',lv:1,sal:32000,age:27,s:[55,65,85,60,60,65,65,60,35],r:{jim:75,michael:55,angela:35,kelly:60},l:{party:1.3,romance:1.5},b:'Warm, observant and artistic. Sees everything from the front desk.'},
{id:'stanley',n:'Stanley Hudson',t:'Sales Representative',d:'sales',lv:3,sal:52000,age:58,s:[60,35,30,50,40,40,45,55,55],r:{michael:35,jim:50,dwight:40},l:{sales:.6},b:'A veteran counting the days. Does the minimum, and does it well.'},
{id:'ryan',n:'Ryan Howard',t:'Temp',d:'office',lv:0,sal:28000,age:23,s:[75,60,65,45,70,60,70,40,40],r:{kelly:75,michael:60,dwight:35,jim:40},l:{biz:2},b:'Ambitious, polished and sure he’s headed somewhere bigger.'},
{id:'angela',n:'Angela Martin',t:'Senior Accountant',d:'acct',lv:3,sal:54000,age:30,s:[65,25,40,80,60,40,60,55,70],r:{dwight:70,oscar:35,kevin:40,pam:35,kelly:35},l:{party:2},b:'Exacting, judgmental and organized. Her standards are not negotiable.'},
{id:'kevin',n:'Kevin Malone',t:'Accountant',d:'acct',lv:2,sal:44000,age:32,s:[30,50,35,35,65,70,55,50,25],r:{oscar:35,angela:40,michael:60,jim:55},l:{party:1.5},b:'Easygoing and endlessly cheerful. Numbers are a work in progress.'},
{id:'oscar',n:'Oscar Martinez',t:'Accountant',d:'acct',lv:2,sal:52000,age:31,s:[85,45,55,70,55,55,60,65,50],r:{angela:35,michael:30,kevin:40},l:{chaos:1.2},b:'Sharp, principled and tired of being the smartest person in the room.'},
{id:'kelly',n:'Kelly Kapoor',t:'Customer Service Representative',d:'office',lv:1,sal:36000,age:27,s:[45,80,60,35,85,70,65,45,40],r:{ryan:75,angela:35,pam:60},l:{romance:2,gossip:2},b:'Fast-talking and fully plugged in. Knows every rumor by lunchtime.'}];
