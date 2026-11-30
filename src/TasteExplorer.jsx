import React,{useMemo,useState} from 'react';
import {ArrowRight,ArrowUpRight,Shuffle,SlidersHorizontal} from 'lucide-react';
import {cravings,byId,branches} from './data';
import {FoodImage,Logo,priceLabel,dishTitle} from './Portfolio';
import {findMatches} from './matching';
import {SelectDishButton,ExploreDishButton} from './DiscoveryPanels';
import {dishFamily} from './menuRoles';
const starters={Sushi:'sakai-54',Ramen:'kyoko-68',Chicken:'kyoko-70',Shawarma:'nashmeyyeh-36',Desserts:'kyoko-86',Juices:'fruitmania-59'};
export default function TasteExplorer({dishes,onResults,onRefine}){
 const [craving,setCraving]=useState('Ramen'),[budget,setBudget]=useState(100),[index,setIndex]=useState(0);
 const matches=useMemo(()=>findMatches(dishes,{cravings:[craving],budget},byId,branches),[dishes,craving,budget]);
 const choices=useMemo(()=>{const rows=[...matches];return rows.sort((a,b)=>{
  if(a.id===starters[craving])return -1;if(b.id===starters[craving])return 1;
  const quality=d=>Number(Boolean(d.imagePath))*4+(craving==='Chicken'&&!['sushi','ramen'].includes(dishFamily(d))?2:0);
  return quality(b)-quality(a);
 });},[matches,craving]);
 const dish=choices[index%Math.max(choices.length,1)],restaurant=dish&&byId[dish.restaurantId];
 const next=()=>setIndex(i=>choices.length>1?(i+1)%choices.length:0);
 return <section className="section taste-explorer"><div className="section-heading"><div><p className="eyebrow">SS Menu Finder · Instant discovery</p><h2>Follow your appetite.<br/><em>See what turns up.</em></h2></div><p>Choose a craving. Set your budget.<br/>Explore one real dish at a time.</p></div><div className="taste-controls"><div className="taste-cravings" aria-label="Instant discovery craving">{cravings.map(c=><button key={c} aria-pressed={craving===c} className={craving===c?'chosen':''} onClick={()=>{setCraving(c);setIndex(0);}}>{c}</button>)}</div><div className="taste-budgets" aria-label="Instant discovery maximum price per dish">{[35,50,75,100,''].map(n=><button key={n} aria-pressed={budget===n} onClick={()=>{setBudget(n);setIndex(0);}}>{n?`AED ${n}`:'Any budget'}</button>)}</div><p className="quiet">Maximum original price per dish.</p></div>{dish?<div className="taste-stage"><ExploreDishButton dish={dish} className="taste-photo"><FoodImage dish={dish}/><span>Explore this dish <ArrowUpRight size={18}/></span></ExploreDishButton><div className="taste-story"><div className="taste-brand"><Logo id={restaurant.id}/><span>{restaurant.name}</span><strong className="taste-count" role="status">{matches.length} matches</strong></div><h3>{dishTitle(dish)}</h3><strong className="price">{priceLabel(dish)}</strong><p>{dish.description||'Discover the full details in the restaurant menu.'}</p><div className="taste-actions"><button className="button primary" onClick={next} disabled={choices.length<2}><Shuffle size={18}/> Show another dish</button><SelectDishButton dish={dish}/></div><div className="taste-next"><button className="text-link" onClick={()=>onResults(craving,budget)}>See my matches <ArrowRight size={18}/></button><button className="text-link" onClick={()=>onRefine(craving,budget)}>Fine-tune <SlidersHorizontal size={18}/></button></div><small>Menu prices may vary by branch or platform.</small></div></div>:<div className="empty"><h3>No {craving.toLowerCase()} dishes within this budget.</h3><p>Increase the per-dish limit or try another craving.</p><button className="button secondary" onClick={()=>{setBudget('');setIndex(0);}}>Explore any budget</button></div>}</section>;
}
