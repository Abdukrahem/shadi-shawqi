import React,{useEffect,useRef,useState} from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {byId} from './data';
import geography from './map-data.json';
const labels={kaizu:'K',kyoko:'KY',nashmeyyeh:'N',fruitmania:'F','jaj-makeena':'J',sakai:'S'};
const pinSize = 44;
const pinCenter = pinSize / 2;

export default function Map({branches,selected,onSelect,location,fit,focusPin}){
  const root=useRef(null),map=useRef(null),tiles=useRef(null),timer=useRef(null),alive=useRef(false),mode=useRef('regional');
  const [tileStatus,setTileStatus]=useState('regional');
  useEffect(()=>{
    alive.current=true;
    const coarse=matchMedia('(pointer:coarse)').matches;
    map.current=L.map(root.current,{scrollWheelZoom:false,dragging:!coarse,fadeAnimation:false,zoomAnimation:false,zoomControl:true}).setView([24.3,54.9],8);
    const regional=map.current.createPane('regional');regional.style.zIndex=150;regional.style.pointerEvents='none';
    const cities=map.current.createPane('regional-labels');cities.style.zIndex=180;cities.style.pointerEvents='none';
    L.geoJSON(geography.land,{onEachFeature:(feature,layer)=>layer.on('add',()=>layer.getElement?.()?.setAttribute('data-country',feature.properties.name)),pane:'regional',interactive:false,className:'regional-land',style:{color:'#686762',weight:1,fillColor:'#292c2d',fillOpacity:1}}).addTo(map.current);
    L.geoJSON(geography.urban,{pane:'regional',interactive:false,className:'regional-urban',style:{color:'#4d5050',weight:.5,fillColor:'#3c4243',fillOpacity:.85}}).addTo(map.current);
    L.geoJSON(geography.roads,{pane:'regional',interactive:false,className:'regional-roads',style:{color:'#bc956b',weight:2,opacity:.85}}).addTo(map.current);
    for(const place of geography.places){
      const label=document.createElement('span');label.className='regional-city';label.textContent=place.name==='Al Ayn'?'Al Ain':place.name;
      L.marker([place.coordinates[1],place.coordinates[0]],{pane:'regional-labels',interactive:false,keyboard:false,icon:L.divIcon({className:'regional-city-shell',html:label,iconSize:[140,24],iconAnchor:[70,-9]})}).addTo(map.current);
    }
    map.current.attributionControl.addAttribution('<a href="https://www.naturalearthdata.com/">Natural Earth</a> · regional geography');
    let start=null;
    const onStart=e=>{if(e.touches.length===2)start=[(e.touches[0].clientX+e.touches[1].clientX)/2,(e.touches[0].clientY+e.touches[1].clientY)/2];};
    const onMove=e=>{if(!start||e.touches.length!==2)return;e.preventDefault();const now=[(e.touches[0].clientX+e.touches[1].clientX)/2,(e.touches[0].clientY+e.touches[1].clientY)/2];map.current.panBy([start[0]-now[0],start[1]-now[1]],{animate:false});start=now;};
    const onEnd=()=>{start=null;};
    const node=root.current;
    if(coarse){node.addEventListener('touchstart',onStart,{passive:true});node.addEventListener('touchmove',onMove,{passive:false});node.addEventListener('touchend',onEnd);}
    const resize=new ResizeObserver(()=>map.current?.invalidateSize());resize.observe(node);
    return()=>{alive.current=false;clearTimeout(timer.current);resize.disconnect();node.removeEventListener('touchstart',onStart);node.removeEventListener('touchmove',onMove);node.removeEventListener('touchend',onEnd);map.current.remove();tiles.current?.off();};
  },[]);
  const regionalMode=(status='regional')=>{clearTimeout(timer.current);if(tiles.current){map.current.removeLayer(tiles.current);tiles.current.off();tiles.current=null;}mode.current='regional';setTileStatus(status);};
  const streetDetail=()=>{
    if(tileStatus==='street'||tileStatus==='loading'){regionalMode();return;}
    setTileStatus('loading');
    const sources=[['https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png','© OpenStreetMap contributors · © CARTO'],['https://tile.openstreetmap.org/{z}/{x}/{y}.png','© OpenStreetMap contributors']];
    const attempt=index=>{
      if(!alive.current)return;
      if(index>=sources.length){regionalMode('unavailable');return;}
      if(tiles.current){map.current.removeLayer(tiles.current);tiles.current.off();}
      const layer=L.tileLayer(sources[index][0],{maxZoom:19,attribution:sources[index][1]});tiles.current=layer;
      const fail=()=>{clearTimeout(timer.current);attempt(index+1);};
      layer.once('tileerror',fail);
      layer.once('tileload',()=>{if(!alive.current)return;clearTimeout(timer.current);mode.current='street';setTileStatus('street');});
      layer.addTo(map.current);timer.current=setTimeout(fail,5000);
    };
    attempt(0);
  };
  useEffect(()=>{
    map.current.invalidateSize();const group=L.layerGroup().addTo(map.current);const points=[],badges=[];
    for(const b of branches.filter(b=>b.coordinates)){
      points.push(b.coordinates);const restaurant=byId[b.restaurantId];
      const pin=document.createElement('span');pin.className='branch-pin';pin.textContent=labels[b.restaurantId];pin.style.setProperty('--pin-color',restaurant.color);if(b.restaurantId==='nashmeyyeh')pin.style.color='#fff';
      const icon=L.divIcon({className:'branch-pin-shell',html:pin,iconSize:[pinSize,pinSize],iconAnchor:[pinCenter,pinCenter]});
      const marker=L.marker(b.coordinates,{icon,zIndexOffset:b.id===selected?500:0,keyboard:false}).addTo(group);
      const popup=document.createElement('div'),title=document.createElement('strong');title.textContent=`${restaurant.name} · ${b.area}`;popup.append(title);
      const links=document.createElement('div');
      for(const [label,url] of [[b.id==='fruitmania-al-ain'?'View Abu Dhabi menu':'View menu',restaurant.menu],['Get directions',b.directions]]){const a=document.createElement('a');a.textContent=label;a.href=url;a.target='_blank';a.rel='noreferrer';links.append(a);}
      popup.append(links);marker.bindPopup(popup);marker.on('click',()=>onSelect(b.id));
      const el=marker.getElement();el.setAttribute('tabindex','0');el.setAttribute('role','button');el.setAttribute('aria-label',`${restaurant.name} · ${b.area} map pin`);el.setAttribute('aria-pressed',String(b.id===selected));
      const leader=document.createElementNS('http://www.w3.org/2000/svg','svg');leader.setAttribute('class','map-pin-leader');leader.setAttribute('aria-hidden','true');const line=document.createElementNS('http://www.w3.org/2000/svg','line');leader.append(line);el.prepend(leader);badges.push({el,line,coordinates:b.coordinates});
      el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onSelect(b.id,true);}});
      if(b.id===selected){
        map.current.setView(b.coordinates,mode.current==='street'?18:12,{animate:false});
        marker.openPopup();
        if(focusPin) el.focus();
      }
    }
    if(location){L.circleMarker(location,{color:'#79c5ee',fillColor:'#79c5ee',radius:7,fillOpacity:1}).addTo(group).bindPopup('Your position');points.push(location);}
    if(points.length&&!selected)map.current.fitBounds(points,{padding:[55,55],maxZoom:12,animate:false});
    // Move only the clickable badges when their screen boxes collide. Leaders
    // point to the original lat/lng; source coordinates and distances stay exact.
    const scatter=()=>{
      const placed=[];
      const {x:width,y:height}=map.current.getSize();
      for(const badge of badges){
        const point=map.current.latLngToContainerPoint(badge.coordinates);const offsets=[[0,0]];
        for(const radius of [50,84,118])for(let i=0;i<12;i++)offsets.push([Math.cos(i*Math.PI/6)*radius,Math.sin(i*Math.PI/6)*radius]);
        const inView = point.x >= 0 && point.x <= width && point.y >= 0 && point.y <= height;
        const offset=offsets.find(([dx,dy])=>{
          const x=point.x+dx,y=point.y+dy;
          return (!inView || (x>=pinCenter && x<=width-pinCenter && y>=pinCenter && y<=height-pinCenter)) &&
            placed.every(p=>Math.hypot(x-p[0],y-p[1])>=pinSize+5);
        })||[0,0];
        placed.push([point.x+offset[0],point.y+offset[1]]);
        badge.el.style.marginLeft=`${-pinCenter+offset[0]}px`;badge.el.style.marginTop=`${-pinCenter+offset[1]}px`;
        badge.line.setAttribute('x1',String(pinCenter));badge.line.setAttribute('y1',String(pinCenter));badge.line.setAttribute('x2',String(pinCenter-offset[0]));badge.line.setAttribute('y2',String(pinCenter-offset[1]));
      }
    };
    scatter();map.current.on('zoomend moveend resize',scatter);
    return()=>{map.current.off('zoomend moveend resize',scatter);map.current.closePopup();group.remove();};
  },[branches,selected,onSelect,location,fit,focusPin]);
  return <div className="map-wrap"><div className="map-layer-control"><span>{tileStatus==='street'?'Street map':'Regional map'}</span><button aria-pressed={tileStatus==='street'||tileStatus==='loading'} onClick={streetDetail}>{tileStatus==='loading'?'Cancel street detail':tileStatus==='street'?'Regional overview':'Street detail'}</button></div><div ref={root} className="map" aria-label="Interactive UAE branch map"/>{tileStatus==='unavailable'&&<p className="map-layer-status" role="status">Street tiles could not load. The regional map and all branch controls remain available.</p>}<p className="touch-map-help">Use two fingers to move or zoom the map.</p></div>;
}
