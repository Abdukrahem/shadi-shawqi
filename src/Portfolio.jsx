import React, { useState } from "react";
import { byId } from "./data";

// Keep portion names in the title and show ingredient labels in dish details.
export const dishTitle = (dish) => dish.name
  .replace(/\s*\[+\s*contains?[^\]]*\]?/gi, "")
  .replace(/\s+contains?\s*:?.*$/i, "")
  .replace(/\s*\[$/, "")
  .trim();

export const priceLabel = (dish) => dish.originalPriceAED == null
  ? "Check menu"
  : `AED ${dish.originalPriceAED.toFixed(2).replace(".00", "")}`;

export function Logo({ id }) {
  const [failed, setFailed] = useState(false);
  const restaurant = byId[id];
  const extension = id === "jaj-makeena" ? "jpg" : "webp";
  return failed
    ? <span className="logo-text">{restaurant.name}</span>
    : <img className="logo" src={`./assets/${id}-logo.${extension}`} alt={`${restaurant.name} logo`} width="64" height="64" loading="lazy" onError={() => setFailed(true)} />;
}

export function FoodImage({ dish, className = "", decorative = false, eager = false }) {
  const [failed, setFailed] = useState("");
  const restaurant = byId[dish.restaurantId];
  if (dish.imagePath && failed !== dish.imagePath) {
    return <img className={className} src={dish.imagePath} alt={decorative ? "" : dishTitle(dish)} width="720" height="541" loading={eager ? "eager" : "lazy"} decoding="async" onError={() => setFailed(dish.imagePath)} />;
  }
  return (
    <div className="intentional-placeholder" style={{ "--placeholder-color": restaurant.color }} role="img" aria-label={`${restaurant.name} photo unavailable`}>
      <Logo id={restaurant.id} />
    </div>
  );
}
