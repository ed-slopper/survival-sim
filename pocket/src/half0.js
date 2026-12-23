'use strict';
// the half megabyte edition: stand-ins that other scripts reach for while they load. Goes in right after core.js
// what the hunt and the axe leave behind: nothing, politely
var Wild={list:[],has:()=>false,buff:()=>0,pace:()=>1,pose:()=>null,tools:()=>[],peek:()=>null,held:()=>null,closeCook(){},KIND:()=>'',sync(){},icon:()=>icon('star'),eat(k){const p=G.pantry||{};if(!(p[k]>0))return false;if(!--p[k])delete p[k];Juice.sound('eat');if(G.hp<G.maxHp){G.hp++;UI.hearts()}UI.sig='';return true},spend:()=>false},Chop={has:()=>false,pose:()=>null,tools:()=>[],thing:()=>null};
var W_FOOD={};
// the place to sleep in a garden from before the new beginning
var BEDROLL=()=>{const p=new Sculpt(44,22,5),b=ramp(28,.3,.44),w=ramp(4,.4,.42);p.rect(7,9,31,9,b,{z:2,t:.3});for(let x=12;x<38;x+=6)p.rect(x,9,1,9,b,{z:3,t:-.8});p.ball(8,13,5,6,w,{z:5,t:.3});p.ball(8,13,2,3,w,{z:9,t:-1});return p.bake()};
