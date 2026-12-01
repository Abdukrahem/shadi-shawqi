import React, { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Instagram, MapPin, Minus, Plus } from "lucide-react";
import { branches, byId, cravings, restaurants } from "./data";
import { FoodImage, Logo, dishTitle, priceLabel } from "./Portfolio";
import { cravingMedia } from "./cravingMedia";
import { itemRole } from "./menuRoles";

const previewIds = {
  kaizu: ["kaizu-13", "kaizu-69", "kaizu-27"],
  kyoko: ["kyoko-68", "kyoko-84", "kyoko-86"],
  nashmeyyeh: ["nashmeyyeh-36", "nashmeyyeh-21", "nashmeyyeh-8"],
  fruitmania: ["fruitmania-23", "fruitmania-59", "fruitmania-12"],
  sakai: ["sakai-54", "sakai-55", "sakai-17"],
};
const compactShowcase = "(max-width: 700px)";

export function usePortfolioReveals(onPortfolio) {
  useEffect(() => {
    if (!onPortfolio || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          target.dataset.revealed = "true";
          observer.unobserve(target);
        }
      },
      { threshold: 0.2 },
    );
    document.querySelectorAll("[data-photo-reveal]").forEach((photo) => observer.observe(photo));
    return () => observer.disconnect();
  }, [onPortfolio]);
}

export function PersonalHero({ dishes }) {
  const dish = dishes.find((d) => d.id === "sakai-54");
  return (
    <section id="home" className="personal-hero theme-dark" aria-labelledby="personal-title">
      <div className="site-wrap hero-layout">
        <h1 id="personal-title" className="hero-name" tabIndex={-1}>
          Shadi <span>Shawqi</span>
        </h1>
        <div className="hero-art" data-photo-reveal>
          <img
            className="hero-portrait"
            src="./assets/shadi-portrait.jpg"
            width="1080"
            height="1080"
            alt="Shadi Shawqi"
            fetchPriority="high"
          />
          <a className="hero-food" href="#menu/sakai" aria-label="View SAKAI menu">
            <figure>
              <FoodImage dish={dish} eager decorative />
              <figcaption>
                <span>{dishTitle(dish)}</span>
                <span className="hero-food-brand">SAKAI</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </figcaption>
            </figure>
          </a>
        </div>
        <div className="hero-copy">
          <p>A personal look at six restaurant brands across the UAE, and the flavours that bring them together.</p>
          <div className="hero-actions">
            <a className="button primary" href="#restaurants">
              Explore the restaurants <ArrowDown size={18} />
            </a>
            <a className="button secondary" href="#finder">
              SS Menu Finder <ArrowUpRight size={18} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PersonalIntroduction({ dishes, onSelectBrand }) {
  const dish = dishes.find((d) => d.id === "nashmeyyeh-36");
  return (
    <section id="about" className="personal-introduction theme-cream" aria-labelledby="introduction-title">
      <div className="site-wrap">
        <div className="intro-layout">
          <div className="intro-copy">
            <h2 id="introduction-title" className="display-title" tabIndex={-1}>
              <span>A personal</span> <em>portfolio.</em>
            </h2>
            <p>My restaurant portfolio brings together six distinctive identities, from Japanese kitchens and Levantine favourites to fresh juices and comforting chicken dishes.</p>
            <p>This is a place to explore them. Find a kitchen that speaks to you, discover a dish, and make your next stop.</p>
          </div>
          <figure className="intro-photo" data-photo-reveal>
            <FoodImage dish={dish} decorative />
            <figcaption>{dishTitle(dish)} <span>Nashmeyyeh</span></figcaption>
          </figure>
        </div>
        <ul className="logo-index" aria-label="The six restaurant brands">
          {restaurants.map((restaurant) => (
            <li key={restaurant.id}>
              <a href={`#restaurants/${restaurant.id}`} aria-label={`Explore ${restaurant.name}`} onClick={() => onSelectBrand(restaurant.id)}>
                <Logo id={restaurant.id} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function BrandPanel({ restaurant, previews, photo, onPreview }) {
  const locations = branches.filter((branch) => branch.restaurantId === restaurant.id);
  const [selectedBranch, setSelectedBranch] = useState(locations[0].id);
  const branch = locations.find(({ id }) => id === selectedBranch);
  return (
    <div className="brand-panel" id={`brand-content-${restaurant.id}`} role="region" aria-labelledby={`brand-control-${restaurant.id}`}>
      <figure className="brand-photo" key={photo.id}>
        <FoodImage dish={photo} eager decorative />
        {photo.imagePath && <span className="brand-photo-logo"><Logo id={restaurant.id} /></span>}
        <figcaption><span>{dishTitle(photo)}</span><strong>{priceLabel(photo)}</strong></figcaption>
      </figure>
      <div className="brand-previews" role="group" aria-label={`${restaurant.name} dish previews`}>
        {previews.map((dish) => (
          <button
            key={dish.id}
            type="button"
            aria-label={`Preview ${dishTitle(dish)}`}
            aria-pressed={photo.id === dish.id}
            onClick={() => onPreview(dish.id)}
          >
            <span className="preview-thumb"><FoodImage dish={dish} decorative /></span>
            <span>{dishTitle(dish)}</span>
            {photo.id === dish.id && <Check size={16} aria-hidden="true" />}
          </button>
        ))}
      </div>
      <div className="brand-details">
        <p>{restaurant.description}</p>
        <div className="brand-actions">
          <a className="button primary" href={`#menu/${restaurant.id}`}>View menu <ArrowUpRight size={18} /></a>
          <div className="brand-directions">
            {locations.length > 1 ? (
              <label>
                <span className="sr-only">Choose {restaurant.name} branch</span>
                <select value={branch.id} onChange={(event) => setSelectedBranch(event.target.value)}>
                  {locations.map(({ id, area }) => <option key={id} value={id}>{area}</option>)}
                </select>
              </label>
            ) : (
              <span className="brand-city"><MapPin size={15} /> {branch.area}</span>
            )}
            <a className="text-link" href={branch.directions} target="_blank" rel="noreferrer">
              Get directions <ArrowUpRight size={17} />
            </a>
          </div>
        </div>
        {branch.id === "fruitmania-al-ain" && (
          <p className="branch-note">The menu shown is for Abu Dhabi. Al Ain availability is unconfirmed.</p>
        )}
      </div>
    </div>
  );
}

export function RestaurantShowcase({ dishes, active, onSelect }) {
  const [chosen, setChosen] = useState({});
  const [compact, setCompact] = useState(() => matchMedia(compactShowcase).matches);
  const controls = useRef([]);
  const selectedId = active || (compact ? "" : restaurants[0].id);
  const current = byId[selectedId];
  const previews = previewIds[selectedId]
    ? previewIds[selectedId].map((id) => dishes.find((dish) => dish.id === id))
    : dishes.filter((dish) => dish.restaurantId === selectedId && itemRole(dish) === "meal").slice(0, 3);
  const photo = previews.find((dish) => chosen[selectedId] === dish.id) || previews[0];

  useEffect(() => {
    const query = matchMedia(compactShowcase);
    const resize = () => setCompact(query.matches);
    query.addEventListener("change", resize);
    return () => query.removeEventListener("change", resize);
  }, []);

  const moveFocus = (event, index) => {
    const order = {
      ArrowDown: (index + 1) % restaurants.length,
      ArrowUp: (index + restaurants.length - 1) % restaurants.length,
      Home: 0,
      End: restaurants.length - 1,
    };
    if (!(event.key in order)) return;
    event.preventDefault();
    controls.current[order[event.key]]?.focus();
  };
  const chooseBrand = (event, id) => {
    if (!compact && selectedId === id) return;
    const control = event.currentTarget;
    onSelect(selectedId === id ? "" : id);
    if (compact) {
      requestAnimationFrame(() => {
        if (control.getBoundingClientRect().top < 76) control.scrollIntoView({ block: "start" });
      });
    }
  };
  return (
    <section id="restaurants" className="restaurant-showcase theme-dark" aria-labelledby="restaurants-title">
      <div className="site-wrap">
        <div className="section-intro">
          <h2 id="restaurants-title" className="display-title" tabIndex={-1}>The <em>restaurants.</em></h2>
          <p>Explore menus and directions for all six brands.</p>
        </div>
        <div className="brand-accordion" style={{ "--brand-accent": current?.color }}>
          {restaurants.map((restaurant, index) => {
            const selected = selectedId === restaurant.id;
            const Indicator = selected ? (compact ? Minus : Check) : Plus;
            return (
              <React.Fragment key={restaurant.id}>
                <h3 className="brand-row" style={{ "--brand-row": index + 1 }}>
                  <button
                    ref={(element) => { controls.current[index] = element; }}
                    className="brand-accordion-control"
                    type="button"
                    id={`brand-control-${restaurant.id}`}
                    aria-label={restaurant.name}
                    aria-expanded={selected}
                    aria-disabled={selected && !compact ? true : undefined}
                    aria-controls={`brand-content-${restaurant.id}`}
                    onClick={(event) => chooseBrand(event, restaurant.id)}
                    onKeyDown={(event) => moveFocus(event, index)}
                  >
                    <span className="brand-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                    <span className="brand-row-label">
                      <strong>{restaurant.name}</strong>
                      <small>{restaurant.type}</small>
                    </span>
                    <Indicator aria-hidden="true" size={22} />
                  </button>
                </h3>
                {selected ? (
                  <BrandPanel
                    restaurant={restaurant}
                    previews={previews}
                    photo={photo}
                    onPreview={(id) => setChosen((previous) => ({ ...previous, [selectedId]: id }))}
                  />
                ) : <div id={`brand-content-${restaurant.id}`} hidden />}
              </React.Fragment>
            );
          })}
        </div>
        <p className="price-note">Prices shown are original delivery-menu prices.</p>
      </div>
    </section>
  );
}

export function CravingFeature({ dishes, onCraving }) {
  return (
    <section id="finder" className="craving-feature theme-burgundy" aria-labelledby="craving-title">
      <div className="site-wrap">
        <div className="section-intro">
          <h2 className="display-title" id="craving-title" tabIndex={-1}>What are you <em>craving?</em></h2>
          <p>Pick a craving. SS Menu Finder narrows the menus by your preferences, budget and location.</p>
        </div>
        <div className="craving-feature-grid" data-photo-reveal>
          {cravings.map((craving) => {
            const dish = dishes.find((d) => d.id === cravingMedia[craving].dishId);
            return (
              <button
                key={craving}
                type="button"
                className={`craving-tile craving-${craving.toLowerCase()}`}
                data-illustration-dish-id={dish.id}
                onClick={() => onCraving(craving)}
              >
                <FoodImage dish={dish} decorative />
                <span>{craving} <ArrowUpRight size={22} aria-hidden="true" /></span>
              </button>
            );
          })}
        </div>
        <div className="craving-footer">
          <button className="button primary" onClick={() => onCraving()}>Surprise me <ArrowRight size={18} /></button>
          <a className="text-link" href="#menu">Browse all dishes <ArrowUpRight size={18} /></a>
        </div>
      </div>
    </section>
  );
}

export function PersonalFooter({ inert }) {
  return (
    <footer className="personal-footer theme-dark" inert={inert}>
      <div className="site-wrap">
        <div className="footer-main">
          <h2>Shadi <em>Shawqi.</em></h2>
          <div className="footer-personal">
            <p>Different kitchens.<br />Good food. Shared experiences.</p>
            <a className="text-link" href="https://www.instagram.com/the.ss/" target="_blank" rel="noreferrer">
              <Instagram size={20} /> Follow @the.ss <ArrowUpRight size={17} />
            </a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Shadi Shawqi</span>
          <nav className="footer-links" aria-label="Footer navigation">
            <a href="#about">About</a>
            <a href="#restaurants">Restaurants</a>
            <a href="#finder">SS Menu Finder</a>
            <a href="#locations">Locations</a>
          </nav>
          <span>United Arab Emirates</span>
          <a className="text-link" href="#home">Back to the top <ArrowUpRight size={17} /></a>
        </div>
      </div>
    </footer>
  );
}
