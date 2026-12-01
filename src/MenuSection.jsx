import React, { useState } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  SlidersHorizontal,
  ArrowRight,
  Utensils,
} from "lucide-react";
import { restaurants, branches, byId } from "./data";
import { FoodImage, Logo, priceLabel, dishTitle } from "./Portfolio";
import {
  SelectDishButton,
  ExploreDishButton,
  CompareButton,
} from "./DiscoveryPanels";

export function DishCard({ dish, reason }) {
  const r = byId[dish.restaurantId];
  const eligible = branches.filter((b) => dish.branchIds?.includes(b.id));
  const locations = branches.filter((b) => b.restaurantId === r.id);
  const [chosen, setChosen] = useState("");
  const branch =
    locations.find((b) => b.id === chosen) || eligible[0] || locations[0];
  return (
    <article className="dish-card" data-role={dish.role} data-dish-id={dish.id}>
      <ExploreDishButton dish={dish} className="dish-photo">
        <FoodImage dish={dish} />
        <span className="explore-hint">
          Explore dish <ArrowUpRight size={17} />
        </span>
      </ExploreDishButton>
      <div className="dish-body">
        <div className="dish-card-top">
          <div className="dish-restaurant">
            <Logo id={r.id} />
            <span>{r.name}</span>
          </div>
          <SelectDishButton dish={dish} />
        </div>
        <div className="dish-heading">
          <h2>{dishTitle(dish)}</h2>
          <span className="price">{priceLabel(dish)}</span>
        </div>
        {reason && <p className="match">{dish.reason}</p>}
        {(dish.description || dishTitle(dish) !== dish.name) && (
          <details className="dish-details">
            <summary>
              About this dish <ChevronDown size={16} />
            </summary>
            {dish.description && <p>{dish.description}</p>}
            {dishTitle(dish) !== dish.name && (
              <p className="source-label">Menu label: {dish.name}</p>
            )}
          </details>
        )}
        <div className="dish-secondary">
          <span>
            {eligible.length
              ? `${eligible.map((b) => b.area).join(" · ")} menu`
              : "Confirm availability with the branch"}
          </span>
          {dish.distance !== null && dish.distance !== undefined && (
            <span>Approx. {dish.distance.toFixed(1)} km away</span>
          )}
        </div>
        {locations.length > 1 && (
          <label className="card-branch">
            <span>Directions to</span>
            <select
              aria-label={`${dish.name} directions branch`}
              value={branch.id}
              onChange={(e) => setChosen(e.target.value)}
            >
              {locations.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.area}
                </option>
              ))}
            </select>
          </label>
        )}
        {branch.id === "fruitmania-al-ain" && (
          <small className="availability-note">
            Al Ain menu availability is unconfirmed.
          </small>
        )}
        <div className="card-links">
          <a href={r.menu} target="_blank" rel="noreferrer">
            View menu <ArrowUpRight size={17} />
          </a>
          <a href={branch.directions} target="_blank" rel="noreferrer">
            Get directions <ArrowUpRight size={17} />
          </a>
        </div>
      </div>
    </article>
  );
}

export default function MenuSection({
  dishes,
  results,
  guided,
  filters,
  update,
  limit,
  setLimit,
  onEdit,
  onBrowse,
  onClear,
}) {
  const filterLabels = [
    ...(filters.cravings || []),
    ...(filters.preferences || []),
    filters.budget !== undefined && filters.budget !== ""
      ? `Up to AED ${filters.budget} per dish`
      : "Any budget",
    filters.branch
      ? `${byId[branches.find((b) => b.id === filters.branch).restaurantId].name} · ${branches.find((b) => b.id === filters.branch).area}`
      : filters.locationMode === "nearby"
        ? "Near me"
        : "All locations",
  ];
  return (
    <section
      className={`section menu-section ${guided ? "guided-results" : ""}`}
    >
      <div className="menu-mode-switch" aria-label="Menu experience">
        <button aria-pressed={guided} onClick={() => onEdit(0)}>
          Your matches
        </button>
        <button aria-pressed={!guided} onClick={() => onBrowse()}>
          Browse all dishes
        </button>
      </div>
      <div className="section-heading">
        <div>
          <p className="eyebrow">SS Menu Finder</p>
          <h1>{guided ? "Your matches." : "Browse all dishes."}</h1>
          <p>
            {guided
              ? filters.cravings?.length
                ? "A few dishes for what you’re craving."
                : "A few meals from across the portfolio."
              : "Every dish, with room to explore."}
          </p>
        </div>
        <button className="button secondary" onClick={() => onEdit(0)}>
          {guided ? "Change answers" : "Find my matches"}{" "}
          <SlidersHorizontal size={18} />
        </button>
      </div>
      {guided ? (
        <div className="summary">
          {filterLabels.map((s, i) => (
            <span key={i}>{s}</span>
          ))}
        </div>
      ) : (
        <div className="filters">
          <label className="search">
            <span>Search</span>
            <input
              aria-label="Search dishes"
              placeholder="Dish, flavour or restaurant"
              value={filters.query || ""}
              onChange={(e) => update("query", e.target.value)}
            />
          </label>
          <label>
            <span>Restaurant</span>
            <select
              value={filters.restaurant || ""}
              onChange={(e) => update("restaurant", e.target.value)}
            >
              <option value="">All restaurants</option>
              {restaurants.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Category</span>
            <select
              value={filters.category || ""}
              onChange={(e) => update("category", e.target.value)}
            >
              <option value="">All categories</option>
              {[...new Set(dishes.map((d) => d.category))].sort().map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Maximum AED per dish</span>
            <input
              type="number"
              min="0"
              placeholder="Any budget"
              value={filters.budget ?? ""}
              onChange={(e) => update("budget", e.target.value)}
            />
          </label>
        </div>
      )}
      <div className="result-count">
        <span role="status">
          {guided
            ? `${Math.min(limit, results.length)} of ${results.length} matches`
            : `${results.length} dishes`}
        </span>
        <CompareButton />
        {!guided && (
          <button className="text-link" onClick={onClear}>
            Clear filters
          </button>
        )}
      </div>
      {results.length ? (
        <>
          <div className="dish-grid">
            {results.slice(0, limit).map((d) => (
              <DishCard key={d.id} dish={d} reason={guided} />
            ))}
          </div>
          {limit < results.length && (
            <button
              className="button secondary load-more"
              onClick={() => setLimit((v) => v + (guided ? 6 : 24))}
            >
              {guided ? "See more matches" : "See more dishes"}{" "}
              <ChevronDown size={18} />
            </button>
          )}
        </>
      ) : (
        <div className="empty">
          <Utensils size={32} />
          <h2>No matches this time.</h2>
          <p>
            {filters.branch
              ? "No matching dishes have confirmed menu availability at this branch. Try another location or adjust your answers."
              : "No dishes match your craving and budget. Change an answer to explore another option."}
          </p>
          <div className="empty-actions">
            {guided ? (
              <>
                <button className="button primary" onClick={() => onEdit(2)}>
                  Adjust budget
                </button>
                <button className="button secondary" onClick={() => onEdit(0)}>
                  Change craving
                </button>
                <button className="button secondary" onClick={() => onEdit(3)}>
                  Change location
                </button>
              </>
            ) : (
              <button className="button primary" onClick={onClear}>
                Clear filters
              </button>
            )}
          </div>
        </div>
      )}
      <p className="price-note">
        Original delivery-menu prices. Prices and availability may vary by
        branch or platform.
      </p>
      {guided && (
        <div className="browse-prompt">
          <p>Still curious? Explore the full collection.</p>
          <button className="text-link" onClick={() => onBrowse()}>
            Browse all dishes <ArrowRight size={18} />
          </button>
        </div>
      )}
    </section>
  );
}
