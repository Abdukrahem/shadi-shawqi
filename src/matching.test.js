import test from 'node:test';
import assert from 'node:assert/strict';
import {matchDishes,distance} from './matching.js';
import dishes from './dishes.json' with {type:'json'};
const base={id:'a',restaurantId:'sakai',name:'Spicy Ramen',category:'Ramen',description:'',originalPriceAED:53,tags:['spicy'],branchIds:['one']};
test('budget uses original price and never discounted price',()=>{assert.equal(matchDishes([base],{budget:45}).length,0);assert.equal(matchDishes([base],{budget:53}).length,1);const actual=dishes.find(d=>d.restaurantId==='sakai'&&d.name.startsWith('Crispy Prawn Volcano'));assert.equal(actual.originalPriceAED,53);assert.equal(matchDishes([actual],{budget:42.4}).length,0);});
test('unknown prices allowed for any budget and excluded under a cap',()=>{const d={...base,originalPriceAED:null};assert.equal(matchDishes([d]).length,1);assert.equal(matchDishes([d],{budget:500}).length,0);});
test('unknown branch applicability never becomes confirmed',()=>{assert.equal(matchDishes([{...base,branchIds:null}],{branch:'one'}).length,0);assert.equal(matchDishes([base],{branch:'one'}).length,1);assert.equal(matchDishes([base],{branch:'two'}).length,0);});
test('preferences rank eligible dishes without relaxing explicit constraints',()=>{const other={...base,id:'b',name:'Salmon roll',category:'Sushi',tags:['salmon']};assert.equal(matchDishes([other,base],{cravings:['Ramen']})[0].id,'a');assert.equal(matchDishes([base],{restaurant:'kaizu'}).length,0);});
test('FruitMania Al Ain availability is not assumed',()=>assert.equal(matchDishes(dishes,{branch:'fruitmania-al-ain'}).length,0));
test('distance uses straight-line kilometers',()=>{assert.equal(distance([24,54],[24,54]),0);assert.ok(distance([0,0],[0,1])>111&&distance([0,0],[0,1])<112);});
test('all records retain source evidence and unique IDs',()=>{assert.equal(new Set(dishes.map(d=>d.id)).size,dishes.length);assert.ok(dishes.every(d=>d.source.page>0&&d.source.filename.endsWith('.pdf')));assert.equal(new Set(dishes.map(d=>d.restaurantId)).size,6);});
test('nearby ranking uses only confirmed branch applicability',()=>{const a={...base,id:'far',branchIds:['far']};const b={...base,id:'near',branchIds:['near']};const result=matchDishes([a,b],{location:[24,54]}, {},[{id:'far',coordinates:[25,55]},{id:'near',coordinates:[24.01,54.01]}]);assert.equal(result[0].id,'near');assert.ok(result[0].distance<result[1].distance);const unknown=matchDishes([{...base,branchIds:null}],{location:[24,54]}, {},[{id:'one',coordinates:[24,54]}]);assert.equal(unknown[0].distance,null);});
test('zero budget remains an explicit constraint',()=>{assert.equal(matchDishes([base],{budget:0}).length,0);assert.equal(matchDishes([{...base,originalPriceAED:0}],{budget:0}).length,1);});

import {findMatches,matchesCraving} from './matching.js';
import {itemRole,preferenceGroups,dishFamily} from './menuRoles.js';
test('guided chicken matches exclude sauces, sides, soft drinks, and unrelated budget fillers',()=>{
 const result=findMatches(dishes,{cravings:['Chicken'],budget:60});
 assert.ok(result.length>0);
 assert.ok(result.every(d=>d.originalPriceAED<=60&&d.role==='meal'&&matchesCraving(d,'Chicken')));
 assert.ok(!result.some(d=>/sauce|cola|water|edamame/i.test(d.name)));
 assert.equal(findMatches(dishes,{cravings:['Chicken'],budget:5}).length,0);
});
test('dessert and juice cravings stay separate from sushi and add-ons',()=>{
 const sweet=findMatches(dishes,{cravings:['Desserts'],budget:50});
 assert.ok(sweet.length>6);assert.ok(sweet.every(d=>d.role==='dessert'));
 assert.ok(!sweet.some(d=>['Cream','Honey','Nuts'].includes(d.name)));
 const drinks=findMatches(dishes,{cravings:['Juices'],budget:50});
 assert.ok(drinks.length>6);assert.ok(drinks.every(d=>d.role==='drink'));
 assert.ok(!drinks.some(d=>/water|cola/i.test(d.name)));
 const sushi=findMatches(dishes,{cravings:['Sushi']});
 assert.ok(!sushi.some(d=>/crepe|cheese cake/i.test(d.name)));
});
test('surprise selection varies substantial dishes across kitchens and categories',()=>{
 const result=findMatches(dishes,{budget:80});
 assert.ok(result.every(d=>d.role==='meal'&&d.originalPriceAED<=80));
 assert.ok(new Set(result.slice(0,6).map(d=>d.restaurantId)).size>=4);
 assert.ok(new Set(result.slice(0,6).map(d=>dishFamily(d))).size>=4);
 assert.ok(new Set(result.slice(0,6).map(d=>d.reason)).size>=4);
});
test('guided results keep original-price caps and verified branch constraints',()=>{
 const d=dishes.find(d=>d.restaurantId==='sakai'&&d.name.startsWith('Crispy Prawn Volcano'));
 assert.equal(findMatches([d],{cravings:['Sushi'],budget:42.4}).length,0);
 assert.equal(findMatches([d],{cravings:['Sushi'],budget:53}).length,1);
 assert.equal(findMatches(dishes,{cravings:['Juices'],branch:'fruitmania-al-ain'}).length,0);
 const ad=findMatches(dishes,{cravings:['Juices'],branch:'fruitmania-abu-dhabi',budget:30});
 assert.ok(ad.length>0);assert.ok(ad.every(d=>d.branchIds.includes('fruitmania-abu-dhabi')&&d.originalPriceAED<=30));
});
test('unknown classification stays browsable but cannot fill a meal suggestion',()=>{
 const unknown={...base,id:'uncertain',category:'New special',name:'Mystery',description:''};
 assert.equal(itemRole(unknown),'unknown');assert.equal(matchDishes([unknown]).length,1);assert.equal(findMatches([unknown]).length,0);
 const missing={...base,originalPriceAED:null};assert.equal(findMatches([missing],{cravings:['Ramen'],budget:100}).length,0);assert.equal(findMatches([missing],{cravings:['Ramen']}).length,1);
});
test('only source-supported, relevant preference groups are offered',()=>{
 assert.deepEqual(preferenceGroups(dishes,['Juices']),[]);
 assert.deepEqual(preferenceGroups(dishes,['Desserts']),[]);
 const sushi=preferenceGroups(dishes,['Sushi']);assert.ok(sushi.some(g=>g.id==='protein'));assert.ok(sushi.find(g=>g.id==='preparation').values.includes('raw'));assert.ok(sushi.some(g=>g.id==='spice'));
 assert.ok(!sushi.flatMap(g=>g.values).includes('mild'));
 const ramen=preferenceGroups(dishes,['Ramen']);assert.ok(!ramen.some(g=>g.id==='preparation'));
});
