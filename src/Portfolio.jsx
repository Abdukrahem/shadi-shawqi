import React,{useState} from 'react';
import {byId} from './data';
// Keep portion names in the title; show delivery-platform ingredient labels in details.
export const dishTitle=d=>d.name.replace(/\s*\[+\s*contains?[^\]]*\]?/gi,'').replace(/\s+contains?\s*:?.*$/i,'').replace(/\s*\[$/,'').trim();
export const priceLabel=d=>d.originalPriceAED===null?'Check menu':`AED ${d.originalPriceAED.toFixed(2).replace('.00','')}`;
export function Logo({id}){const [failed,setFailed]=useState(false);return failed?<span className="logo-text" style={{color:byId[id].color}}>{byId[id].name}</span>:<img className={`logo ${id==='jaj-makeena'?'jaj-logo':''}`} src={`./assets/${id}-logo.${id==='jaj-makeena'?'jpg':'webp'}`} alt={`${byId[id].name} logo`} width="64" height="64" loading="lazy" onError={()=>setFailed(true)}/>;}
export function FoodImage({dish,className='',decorative=false}){const [failed,setFailed]=useState('');return dish?.imagePath&&failed!==dish.imagePath?<img className={className} src={dish.imagePath} alt={decorative?'':dish.name} width="600" height="480" loading="lazy" onError={()=>setFailed(dish.imagePath)}/>:<div className="intentional-placeholder" role="img" aria-label={`${byId[dish?.restaurantId||'jaj-makeena'].name} — photo unavailable`}><Logo id={dish?.restaurantId||'jaj-makeena'}/></div>;}
