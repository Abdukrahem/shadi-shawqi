import React, { lazy, Suspense, useCallback, useMemo, useRef, useState } from "react";
import { ArrowUpRight, LocateFixed, MapPin, RotateCcw } from "lucide-react";
import { branches, byId, restaurants } from "./data";
import { distance } from "./matching";
import MapBoundary from "./MapBoundary";
import { Logo } from "./Portfolio";

const BranchMap = lazy(() => import("./Map"));

export default function Locations({ initialRestaurant, position, pending, status, onLocate }) {
  const [restaurant, setRestaurant] = useState(initialRestaurant);
  const [area, setArea] = useState("");
  const [selected, setSelected] = useState("");
  const [focusPin, setFocusPin] = useState(false);
  const [fit, setFit] = useState(0);
  const mapRegion = useRef(null);
  const list = useRef(null);

  const visible = useMemo(() => {
    const filtered = branches.filter((b) => (!restaurant || b.restaurantId === restaurant) && (!area || b.area === area));
    if (!position) return filtered;
    return filtered.sort((a, b) => (a.coordinates ? distance(position, a.coordinates) : Infinity) -
      (b.coordinates ? distance(position, b.coordinates) : Infinity));
  }, [restaurant, area, position]);

  const selectFromMap = useCallback((id, keyboard) => {
    setSelected(id);
    setFocusPin(false);
    requestAnimationFrame(() => {
      const container = list.current;
      const branch = container?.querySelector(`[data-branch="${id}"]`);
      if (!branch) return;
      branch.scrollIntoView({ block: "nearest", inline: "nearest" });
      if (keyboard) branch.querySelector("button")?.focus({ preventScroll: true });
    });
  }, []);

  const selectFromList = (id, keyboard) => {
    setSelected(id);
    setFocusPin(keyboard);
    if (matchMedia("(max-width: 820px)").matches) {
      mapRegion.current.scrollIntoView({ block: "start" });
    }
    if (keyboard && id === selected) {
      mapRegion.current.querySelector('.branch-pin-shell[aria-pressed="true"]')?.focus();
    }
  };

  return (
    <section id="locations" className="locations theme-cream" aria-labelledby="locations-title">
      <div className="site-wrap">
        <div className="section-intro location-heading">
          <div>
            <h2 id="locations-title" className="display-title" tabIndex={-1}>Find a <em>restaurant.</em></h2>
            <p>Seven locations across Abu Dhabi and Al Ain.</p>
          </div>
          <div className="location-nearby">
            <button className="button primary" disabled={pending} onClick={onLocate}><LocateFixed size={19} /> Find restaurants near me</button>
            <p className="location-status" role="status">{status}</p>
          </div>
        </div>
        <div className="location-toolbar">
          <label>
            Restaurant
            <select value={restaurant} onChange={(event) => { setRestaurant(event.target.value); setSelected(""); }}>
              <option value="">All restaurants</option>
              {restaurants.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </label>
          <label>
            City
            <select value={area} onChange={(event) => { setArea(event.target.value); setSelected(""); }}>
              <option value="">All cities</option>
              <option>Abu Dhabi</option>
              <option>Al Ain</option>
            </select>
          </label>
          <button className="text-link reset-map" onClick={() => { setArea(""); setRestaurant(""); setSelected(""); setFit((n) => n + 1); }}>
            <RotateCcw size={16} /> Show all locations
          </button>
        </div>
        <div className="locations-layout">
          <div ref={mapRegion} className="location-map-region" tabIndex={-1} role="region" aria-label="Branch map">
            <MapBoundary>
              <Suspense fallback={<div className="map map-recovery" role="status">Loading map…</div>}>
                <BranchMap branches={visible} selected={selected} onSelect={selectFromMap} location={position} fit={fit} focusPin={focusPin} />
              </Suspense>
            </MapBoundary>
          </div>
          <div className="locations-list">
            <div className="locations-list-heading">
              <h3>Branches</h3>
              <span role="status">{visible.length} {visible.length === 1 ? "location" : "locations"}</span>
            </div>
            <div className="branch-list" ref={list}>
              {visible.map((branch) => {
                const r = byId[branch.restaurantId];
                const active = selected === branch.id;
                const km = position && branch.coordinates ? distance(position, branch.coordinates) : null;
                return (
                  <article key={branch.id} className={`branch${active ? " selected" : ""}`} data-branch={branch.id}>
                    <button
                      className="branch-select"
                      aria-pressed={active}
                      aria-label={`Show ${r.name}, ${branch.area} on the map`}
                      onClick={(event) => selectFromList(branch.id, event.detail === 0)}
                    >
                      <Logo id={r.id} />
                      <span><strong>{r.name}</strong><small>{branch.area}</small></span>
                      <MapPin size={19} aria-hidden="true" />
                    </button>
                    {km !== null && <p className="branch-distance">Approx. {km.toFixed(1)} km straight-line</p>}
                    <div className="card-links">
                      <a href={branch.directions} target="_blank" rel="noreferrer" aria-label={`Get directions to ${r.name}, ${branch.area}`}>
                        Get directions <ArrowUpRight size={16} />
                      </a>
                    </div>
                  </article>
                );
              })}
              {!visible.length && <p className="branch-empty">No branches in this city for the selected restaurant.</p>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
