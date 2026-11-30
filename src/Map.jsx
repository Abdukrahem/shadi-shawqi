import React,{useEffect,useRef,useState} from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {byId} from './data';
const labels={kaizu:'K',kyoko:'KY',nashmeyyeh:'N',fruitmania:'F','jaj-makeena':'J',sakai:'S'};

export default function Map({branches,selected,onSelect,location,fit,view}){
  const root=useRef(null),map=useRef(null);
  const [error,setError]=useState(false);
  useEffect(()=>{
    const coarse=matchMedia('(pointer:coarse)').matches;
    map.current=L.map(root.current,{scrollWheelZoom:false,dragging:!coarse,fadeAnimation:false}).setView([24.3,54.9],8);
    const attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
    const dark=L.tileLayer('https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',{attribution:attribution+' · © <a href="https://carto.com/attributions">CARTO</a>',maxZoom:19}).addTo(map.current);
    let fallback=null;
    dark.once('tileerror',()=>{
      map.current.removeLayer(dark);
      fallback=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution,maxZoom:19}).addTo(map.current);
      fallback.on('tileerror',()=>setError(true));
      fallback.on('tileload',()=>setError(false));
    });
    // On a touchscreen, one finger scrolls the page. Two-finger movement pans the
    // map, alongside Leaflet's standard pinch-to-zoom, without overlay buttons.
    let start=null;
    const onStart=e=>{if(e.touches.length===2){start=[(e.touches[0].clientX+e.touches[1].clientX)/2,(e.touches[0].clientY+e.touches[1].clientY)/2];}};
    const onMove=e=>{if(!start||e.touches.length!==2)return;e.preventDefault();const now=[(e.touches[0].clientX+e.touches[1].clientX)/2,(e.touches[0].clientY+e.touches[1].clientY)/2];map.current.panBy([start[0]-now[0],start[1]-now[1]],{animate:false});start=now;};
    const onEnd=()=>{start=null;};
    const node=root.current;
    if(coarse){node.addEventListener('touchstart',onStart,{passive:true});node.addEventListener('touchmove',onMove,{passive:false});node.addEventListener('touchend',onEnd);}
    const resize=new ResizeObserver(()=>map.current?.invalidateSize());resize.observe(node);
    return()=>{resize.disconnect();node.removeEventListener('touchstart',onStart);node.removeEventListener('touchmove',onMove);node.removeEventListener('touchend',onEnd);map.current.remove();};
  },[]);
  useEffect(()=>{
    map.current.invalidateSize();const group=L.layerGroup().addTo(map.current);const points=[];
    for(const b of branches.filter(b=>b.coordinates)){
      points.push(b.coordinates);const restaurant=byId[b.restaurantId];
      const pin=document.createElement('span');pin.className='branch-pin';pin.textContent=labels[b.restaurantId];pin.style.setProperty('--pin-color',restaurant.color);
      const icon=L.divIcon({className:'branch-pin-shell',html:pin,iconSize:[34,34],iconAnchor:[17,17]});
      const marker=L.marker(b.coordinates,{icon,zIndexOffset:b.id===selected?500:0,keyboard:false}).addTo(group);
      const popup=document.createElement('div'),title=document.createElement('strong');title.textContent=`${restaurant.name} · ${b.area}`;popup.append(title);
      const links=document.createElement('div');
      for(const [label,url] of [['View menu',restaurant.menu],['Get directions',b.directions]]){const a=document.createElement('a');a.textContent=label;a.href=url;a.target='_blank';a.rel='noreferrer';links.append(a);}
      popup.append(links);marker.bindPopup(popup);marker.on('click',()=>onSelect(b.id));
      const el=marker.getElement();el.setAttribute('tabindex','0');el.setAttribute('role','button');el.setAttribute('aria-label',`${restaurant.name} · ${b.area} map pin`);el.setAttribute('aria-pressed',String(b.id===selected));
      el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onSelect(b.id,true);}});
      if(b.id===selected){map.current.setView(b.coordinates,18,{animate:false});marker.openPopup();}
    }
    if(location){L.circleMarker(location,{color:'#79c5ee',fillColor:'#79c5ee',radius:7,fillOpacity:1}).addTo(group).bindPopup('Your position');points.push(location);}
    if(points.length&&!selected)map.current.fitBounds(points,{padding:[50,50],maxZoom:14,animate:false});
    return()=>{map.current.closePopup();group.remove();};
  },[branches,selected,onSelect,location,fit,view]);
  return <div className="map-wrap"><div ref={root} className="map" aria-label="Interactive UAE branch map"/>{error&&<p className="map-note" role="status">The background map is unavailable. Branch pins and directions remain accessible.</p>}{!branches.some(b=>b.coordinates)&&<p className="map-note">Location pins await verification. Use the branch directions.</p>}<p className="touch-map-help">Use two fingers to move or zoom the map.</p></div>;
}
