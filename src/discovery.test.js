import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import dishes from './dishes.json' with {type:'json'};
import geography from './map-data.json' with {type:'json'};
import {cravingMedia} from './cravingMedia.js';
import {cravings,branches} from './data.js';

test('every craving illustration has an explicit source dish and local image',()=>{
 assert.deepEqual(Object.keys(cravingMedia).sort(),[...cravings].sort());
 for(const media of Object.values(cravingMedia)){const d=dishes.find(d=>d.id===media.dishId);assert.ok(d&&d.imagePath);assert.ok(existsSync('public'+d.imagePath));assert.ok(d.source.page>0&&d.source.filename.endsWith('.pdf'));}
});
test('Chicken illustration is the verified fried chicken photograph, never chicken ramen',()=>{
 const d=dishes.find(d=>d.id===cravingMedia.Chicken.dishId);
 assert.equal(d.name,'Crispy Chicken Karij');assert.equal(d.imagePath,'/assets/kaizu-27.webp');assert.equal(d.source.page,2);assert.ok(d.description.toLowerCase().includes('fried chicken'));assert.ok(!/ramen|noodles/i.test(d.name));
});
test('local basemap contains genuine geography, roads, and city labels',()=>{
 assert.equal(geography.source.license,'Public domain');assert.match(geography.source.url,/naturalearthdata.com/);
 assert.ok(geography.land.features.length>100);assert.ok(geography.roads.features.length>50);assert.ok(geography.urban.features.length>0);
 assert.ok(geography.places.some(p=>p.name==='Abu Dhabi'));assert.ok(geography.places.some(p=>p.name==='Al Ayn'));
 assert.ok(geography.land.features.some(f=>f.properties.name==='United Arab Emirates'));
});
test('all seven supplied branch coordinates remain present',()=>{
 assert.equal(branches.length,7);assert.ok(branches.every(b=>b.coordinates.length===2&&b.coordinateSource));
 assert.deepEqual(branches.find(b=>b.id==='fruitmania-al-ain').coordinates,[24.12703724378561,55.70055719572613]);
 assert.deepEqual(branches.find(b=>b.restaurantId==='kaizu').coordinates,[24.50309490481307,54.37582575835972]);
});
