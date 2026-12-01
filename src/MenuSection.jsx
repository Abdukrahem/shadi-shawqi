import React, { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, SlidersHorizontal } from "lucide-react";
import { branches, byId, restaurants } from "./data";
import { distance, findMatches, matchDishes } from "./matching";
import { FoodImage, Logo, priceLabel, dishTitle } from "./Portfolio";
import { SelectDishButton, ExploreDishButton, CompareButton } from "./DiscoveryPanels";

function DishCard({ dish, answers, position }) {
  const restaurant = byId[dish.restaurantId];
  const eligible = branches.filter((branch) => dish.branchIds?.includes(branch.id));
  const restaurantBranches = branches.filter((branch) => branch.restaurantId === restaurant.id);
  const options = answers?.branch
    ? eligible.filter((branch) => answers.branch === branch.id)
    : answers && eligible.length ? eligible : restaurantBranches;
  const [chosen, setChosen] = useState("");
  const nearest = position && answers?.locationMode === "nearby"
    ? options.filter((branch) => branch.coordinates).sort((a, b) => distance(position, a.coordinates) - distance(position, b.coordinates))[0]
    : null;
  const branch = options.find((b) => b.id === chosen) || nearest || options[0];

  return (
    <article className="dish-card" data-role={dish.role} data-dish-id={dish.id}>
      <ExploreDishButton dish={dish} className="dish-photo">
        <FoodImage dish={dish} />
        <span className="explore-hint" aria-hidden="true"><ArrowUpRight size={19} /></span>
      </ExploreDishButton>
      <div className="dish-body">
        <div className="dish-restaurant"><Logo id={restaurant.id} /> {restaurant.name}</div>
        <div className="dish-heading">
          <h2>{dishTitle(dish)}</h2>
          <span className="price">{priceLabel(dish)}</span>
        </div>
        {answers && <p className="match">{dish.reason}</p>}
        {dish.distance != null && <p className="dish-distance">Approx. {dish.distance.toFixed(1)} km straight-line</p>}
        {!answers && (dish.description || dishTitle(dish) !== dish.name) && (
          <details className="dish-details">
            <summary>About this dish <ChevronDown size={16} /></summary>
            {dish.description && <p>{dish.description}</p>}
            {dishTitle(dish) !== dish.name && <p className="source-label">Menu label: {dish.name}</p>}
          </details>
        )}
        {!answers && options.length > 1 && (
          <label className="card-branch">
            Directions to
            <select value={branch.id} onChange={(event) => setChosen(event.target.value)}>
              {options.map((b) => <option key={b.id} value={b.id}>{b.area}</option>)}
            </select>
          </label>
        )}
        {branch?.id === "fruitmania-al-ain" && <p className="branch-note">Al Ain menu availability is unconfirmed.</p>}
        <div className="card-links">
          <a href={restaurant.menu} target="_blank" rel="noreferrer">View menu <ArrowUpRight size={16} /></a>
          {branch && <a href={branch.directions} target="_blank" rel="noreferrer" title={`Get directions to ${restaurant.name}, ${branch.area}`}>Get directions <ArrowUpRight size={16} /></a>}
          {!answers && <SelectDishButton dish={dish} />}
        </div>
      </div>
    </article>
  );
}

export default function MenuSection({ dishes, initialRestaurant, answers, position, onEdit, onStart }) {
  const [filters, setFilters] = useState({ restaurant: initialRestaurant });
  const [limit, setLimit] = useState(answers ? 6 : 24);
  const guided = Boolean(answers);
  const restaurant = byId[filters.restaurant];
  const current = branches.find((branch) => branch.id === answers?.branch);
  const results = useMemo(() => guided
    ? findMatches(dishes, { ...answers, location: answers.locationMode === "nearby" ? position : null }, byId, branches)
    : matchDishes(dishes, filters, byId, branches),
  [answers, dishes, filters, guided, position]);
  const categories = useMemo(() => [...new Set(dishes
    .filter((dish) => !filters.restaurant || dish.restaurantId === filters.restaurant)
    .map((dish) => dish.category))].sort(), [dishes, filters.restaurant]);

  const update = (key, value) => {
    setFilters((f) => ({ ...f, ...(key === "restaurant" ? { category: "" } : {}), [key]: value }));
    setLimit(24);
  };
  const clearFilters = () => { setFilters({ restaurant: initialRestaurant }); setLimit(24); };

  return (
    <section className={`menu-section theme-cream${guided ? " guided-results" : ""}`} aria-labelledby="menus-title">
      <div className="site-wrap">
        <a className="text-link menu-back" href={guided ? "#finder" : "#restaurants"}>
          <ArrowLeft size={18} /> {guided ? "SS Menu Finder" : "All restaurants"}
        </a>
        <div className="section-intro menu-heading">
          <div>
            {restaurant && <Logo key={restaurant.id} id={restaurant.id} />}
            <h1 className="display-title" tabIndex={-1} id="menus-title">
              {guided ? "Your matches." : restaurant ? `${restaurant.name} menu` : "Browse the menus."}
            </h1>
            <p>Original delivery-menu prices. Prices and availability may vary by branch or platform.</p>
          </div>
          {guided ? (
            <button className="button secondary" onClick={() => onEdit(0)}>Change answers <SlidersHorizontal size={18} /></button>
          ) : (
            <button className="button secondary" onClick={() => onStart()}>SS Menu Finder <ArrowRight size={18} /></button>
          )}
        </div>
        {guided ? (
          <div className="result-summary" aria-label="Your answers">
            <button className="text-link" onClick={() => onEdit(0)} aria-label="Change craving">{answers.cravings.join(", ") || "Surprise me"}</button>
            {answers.preferences.length > 0 && <button className="text-link" onClick={() => onEdit(1)} aria-label="Change preferences">{answers.preferences.join(", ")}</button>}
            <button className="text-link" onClick={() => onEdit(2)} aria-label="Adjust budget">{answers.budget === "" ? "Any budget" : `Up to AED ${answers.budget} per dish`}</button>
            <button className="text-link" onClick={() => onEdit(3)} aria-label="Change location">{current ? `${byId[current.restaurantId].name} · ${current.area}` : answers.locationMode === "nearby" ? "Near me" : "All locations"}</button>
          </div>
        ) : (
          <div className="filters">
            <label>
              Search dishes
              <input type="search" placeholder="Dish, flavour or restaurant" value={filters.query || ""} onChange={(event) => update("query", event.target.value)} />
            </label>
            <label>
              Restaurant
              <select value={filters.restaurant || ""} onChange={(event) => update("restaurant", event.target.value)}>
                <option value="">All restaurants</option>
                {restaurants.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </label>
            <label>
              Category
              <select value={filters.category || ""} onChange={(event) => update("category", event.target.value)}>
                <option value="">All categories</option>
                {categories.map((category) => <option key={category}>{category}</option>)}
              </select>
            </label>
            <label>
              Maximum AED per dish
              <input type="number" min="0" step="0.01" placeholder="Any budget" value={filters.budget ?? ""} onChange={(event) => update("budget", event.target.value)} />
            </label>
          </div>
        )}
        <div className="result-count">
          <span role="status">{guided ? `${Math.min(limit, results.length)} of ${results.length} matches` : `${results.length} dishes`}</span>
          {guided ? (
            <a className="text-link" href="#menu">Browse all dishes <ArrowUpRight size={16} /></a>
          ) : (
            <div className="catalogue-tools">
              {restaurant && <a className="text-link" href={restaurant.menu} target="_blank" rel="noreferrer">View source menu <ArrowUpRight size={16} /></a>}
              <CompareButton />
              <button className="text-link" onClick={clearFilters}>Clear filters</button>
            </div>
          )}
        </div>
        {results.length ? (
          <>
            <div className="dish-grid">
              {results.slice(0, limit).map((dish) => <DishCard key={dish.id} dish={dish} answers={answers} position={position} />)}
            </div>
            {limit < results.length && <button className="button secondary load-more" onClick={() => setLimit((value) => value + (guided ? 6 : 24))}>{guided ? "See more matches" : "See more dishes"} <ChevronDown size={18} /></button>}
          </>
        ) : (
          <div className="empty">
            <h2>{guided ? "No matches for these answers." : "No dishes match these filters."}</h2>
            <p>{current?.id === "fruitmania-al-ain"
              ? "Al Ain menu availability is unconfirmed. You can view the Abu Dhabi menu by changing the location."
              : guided && current ? "Try another branch, a different craving or a higher budget."
              : guided ? "Try a different craving or adjust your maximum price per dish."
              : "Change your search or clear the filters to see more dishes."}</p>
            {guided ? (
              <div className="empty-actions">
                <button className="button primary" onClick={() => onEdit(2)}>Adjust budget</button>
                <button className="button secondary" onClick={() => onEdit(0)}>Change craving</button>
                <button className="button secondary" onClick={() => onEdit(3)}>Change location</button>
              </div>
            ) : <button className="button primary" onClick={clearFilters}>Clear filters</button>}
          </div>
        )}
      </div>
    </section>
  );
}
