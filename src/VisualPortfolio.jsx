import React, { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowDown,
  Plus,
  Minus,
  Instagram,
  MapPin,
  Check,
  Shuffle,
} from "lucide-react";
import { restaurants, branches, byId } from "./data";
import { Logo, FoodImage, dishTitle, priceLabel } from "./Portfolio";
import { ExploreDishButton } from "./DiscoveryPanels";
import { cravingMedia } from "./cravingMedia";
import { itemRole } from "./menuRoles";

const featuredIds = {
  kaizu: "kaizu-9",
  kyoko: "kyoko-68",
  nashmeyyeh: "nashmeyyeh-22",
  fruitmania: "fruitmania-23",
  sakai: "sakai-54",
};
const dishFor = (dishes, id) =>
  dishes.find((d) => d.id === featuredIds[id]) ||
  dishes.find((d) => d.restaurantId === id);

export function usePortfolioMotion(route) {
  const onPortfolio =
    [
      "#home",
      "#about",
      "#restaurants",
      "#explore",
      "#finder",
      "#locations",
    ].includes(route) || route.startsWith("#locations/");
  useEffect(() => {
    if (
      matchMedia("(prefers-reduced-motion:reduce)").matches ||
      !("IntersectionObserver" in window)
    )
      return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add("has-revealed");
            entry.target.dataset.revealed = "true";
            observer.unobserve(entry.target);
          }
      },
      { threshold: 0.12 },
    );
    document
      .querySelectorAll("[data-reveal]:not([data-revealed])")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [route]);
  useEffect(() => {
    const art = document.querySelector(".introduction-art");
    if (!onPortfolio || !art) return;
    let disposed = false;
    let media;
    // One lazy, scroll-driven photo story. Normal reading and scroll stay native.
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
      .then(([{ gsap }, { ScrollTrigger }]) => {
        if (disposed) return;
        gsap.registerPlugin(ScrollTrigger);
        media = gsap.matchMedia();
        media.add(
          "(prefers-reduced-motion: no-preference)",
          () => {
            const journey = gsap.timeline({
              scrollTrigger: {
                trigger: art,
                start: "top 90%",
                end: "center 40%",
                scrub: true,
                invalidateOnRefresh: true,
              },
            });
            journey.fromTo(
              ".introduction-main",
              { y: 18 },
              { y: 0, duration: 1, ease: "none" },
              0,
            );
            journey.fromTo(
              ".introduction-main > img",
              { scale: 1.06 },
              { scale: 1, duration: 1, ease: "none" },
              0,
            );
            journey.fromTo(
              ".introduction-small",
              { y: () => (innerWidth <= 600 ? -64 : -108), scale: 0.85 },
              { y: 0, scale: 1, duration: 1, ease: "none" },
              0.08,
            );
          },
          art,
        );
      })
      .catch(() => {
        // The complete static composition remains usable if enhancement cannot load.
      });
    return () => {
      disposed = true;
      media?.revert();
    };
  }, [onPortfolio]);
}

export function PersonalHero({ dishes }) {
  const [portrait, setPortrait] = useState(true);
  const sushi = dishes.find((d) => d.id === "kaizu-69"),
    chicken = dishes.find((d) => d.id === "kaizu-27");
  return (
    <section
      id="home"
      className="personal-hero theme-dark"
      aria-labelledby="personal-title"
    >
      <div className="site-wrap">
        <h1 id="personal-title" className="hero-name">
          SHADI <span>SHAWQI.</span>
        </h1>
        <div className="personal-hero-layout">
          <div className="personal-hero-copy">
            <p className="personal-hero-intro">
              Different kitchens.
              <br />A world of shared experiences.
            </p>
            <p className="personal-hero-description">
              A personal look at six restaurant brands across the UAE, and the
              flavours that bring them together.
            </p>
            <div className="personal-hero-actions">
              <a className="button primary" href="#restaurants">
                Explore the restaurants <ArrowUpRight size={20} />
              </a>
              <a className="button hero-finder-action" href="#finder">
                SS Menu Finder <ArrowUpRight size={20} />
              </a>
            </div>
          </div>
          <div className="personal-hero-art">
            <div className="hero-portrait">
              <div className="portrait-frame">
                {portrait ? (
                  <img
                    src="./assets/shadi-portrait.jpg"
                    width="1080"
                    height="1080"
                    alt="Shadi Shawqi"
                    fetchPriority="high"
                    onError={() => setPortrait(false)}
                  />
                ) : (
                  <div className="portrait-fallback">
                    <span className="monogram">SS</span>
                  </div>
                )}
              </div>
            </div>
            <ExploreDishButton
              dish={sushi}
              className="hero-dish hero-dish-sushi"
            >
              <FoodImage dish={sushi} />
              <span>
                KAIZU <ArrowUpRight size={16} />
              </span>
            </ExploreDishButton>
            <ExploreDishButton
              dish={chicken}
              className="hero-dish hero-dish-chicken"
            >
              <FoodImage dish={chicken} />
              <span>A taste of the portfolio</span>
            </ExploreDishButton>
          </div>
        </div>
        <div className="personal-hero-bottom">
          <a
            href="https://www.instagram.com/the.ss/"
            target="_blank"
            rel="noreferrer"
          >
            <Instagram size={18} /> @the.ss <ArrowUpRight size={16} />
          </a>
          <a href="#about">
            Meet the portfolio <ArrowDown size={18} />
          </a>
        </div>
      </div>
    </section>
  );
}

export function PersonalIntroduction({ dishes }) {
  const tartare = dishes.find((d) => d.id === "kaizu-36"),
    juice = dishes.find((d) => d.id === "fruitmania-23");
  return (
    <section
      id="about"
      className="personal-introduction theme-cream"
      aria-labelledby="introduction-title"
    >
      <div className="site-wrap">
        <div className="introduction-layout">
          <div className="introduction-copy" data-reveal>
            <h2 id="introduction-title">
              Different
              <br />
              flavours.
              <br />
              One <em>personal</em>
              <br />
              journey.
            </h2>
            <p>
              My restaurant portfolio brings together six distinctive
              identities, from Japanese kitchens and Levantine favourites to
              fresh juices and comforting chicken dishes.
            </p>
            <p>
              This is a place to explore them. Find a kitchen that speaks to
              you, discover a dish, and make your next stop.
            </p>
            <a
              className="text-link"
              href="https://www.instagram.com/the.ss/"
              target="_blank"
              rel="noreferrer"
            >
              Follow the journey <ArrowUpRight size={19} />
            </a>
          </div>
          <div className="introduction-art" data-reveal>
            <ExploreDishButton
              dish={tartare}
              className="introduction-photo introduction-main"
            >
              <FoodImage dish={tartare} />
              <span>Salmon Tartare / KAIZU</span>
            </ExploreDishButton>
            <ExploreDishButton
              dish={juice}
              className="introduction-photo introduction-small"
            >
              <FoodImage dish={juice} />
              <span>FruitMania</span>
            </ExploreDishButton>
            <span className="introduction-art-caption">
              One portfolio.
              <br />
              <em>Many ways to discover.</em>
            </span>
          </div>
        </div>
        <div
          className="portfolio-logo-strip"
          aria-label="The six restaurant brands"
          data-reveal
        >
          {restaurants.map((r, i) => (
            <a
              key={r.id}
              href={`#restaurant/${r.id}`}
              aria-label={`Discover ${r.name}`}
              style={{ "--reveal-order": i }}
            >
              <Logo id={r.id} />
              <span>{r.name}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function BrandDirections({ restaurant, context }) {
  const locations = branches.filter((b) => b.restaurantId === restaurant.id),
    [selected, setSelected] = useState(locations[0].id);
  const branch = locations.find((b) => b.id === selected) || locations[0];
  return (
    <div className="brand-directions">
      {locations.length > 1 ? (
        <label>
          <span>Choose branch</span>
          <select
            aria-label={`${context} ${restaurant.name} directions branch`}
            value={branch.id}
            onChange={(e) => setSelected(e.target.value)}
          >
            {locations.map((b) => (
              <option key={b.id} value={b.id}>
                {b.area}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <span className="brand-city">
          <MapPin size={16} />
          {branch.area}
        </span>
      )}
      <a href={branch.directions} target="_blank" rel="noreferrer">
        Get directions <ArrowUpRight size={18} />
      </a>
      {branch.id === "fruitmania-al-ain" && (
        <small>
          Menu shown is from Abu Dhabi. Al Ain availability is unconfirmed.
        </small>
      )}
    </div>
  );
}

export function RestaurantGallery({ dishes, onBrowse }) {
  return (
    <section
      id="restaurants"
      className="restaurant-gallery theme-cream"
      aria-labelledby="gallery-title"
    >
      <div className="site-wrap">
        <div className="gallery-heading" data-reveal>
          <h2 id="gallery-title">
            SIX KITCHENS.
            <br />
            <em>Endless possibilities.</em>
          </h2>
          <div>
            <p>
              Different personalities.
              <br />A shared place in my portfolio.
            </p>
            <a href="#explore" className="text-link">
              Explore the brands <ArrowDown size={18} />
            </a>
          </div>
        </div>
        <div className="portfolio-gallery">
          {restaurants.map((r) => {
            const dish = dishFor(dishes, r.id);
            return (
              <article
                className={`portfolio-project project-${r.id}`}
                data-brand={r.id}
                key={r.id}
                style={{ "--brand": r.color }}
              >
                <div className="project-visual" data-reveal>
                  <ExploreDishButton dish={dish} className="project-photo">
                    <FoodImage dish={dish} />
                    <span className="project-photo-link">
                      <ArrowUpRight size={24} />
                    </span>
                  </ExploreDishButton>
                  <span className="project-number">{r.type}</span>
                </div>
                <div className="project-copy" data-reveal>
                  <div className="project-heading">
                    <h3>{r.name}</h3>
                    <Logo id={r.id} />
                  </div>
                  <p>{r.description}</p>
                  <div className="project-actions">
                    <button
                      className="text-link"
                      onClick={() => onBrowse(r.id)}
                    >
                      View menu <ArrowUpRight size={19} />
                    </button>
                    <a className="text-link" href={`#restaurant/${r.id}`}>
                      Discover {r.name} <ArrowRight size={19} />
                    </a>
                  </div>
                  <BrandDirections restaurant={r} context="Gallery" />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function BrandAccordion({ dishes, onBrowse }) {
  const [active, setActive] = useState("kaizu"),
    [last, setLast] = useState("kaizu"),
    [chosen, setChosen] = useState({});
  const controls = useRef([]);
  const current = byId[active || last];
  const photo =
    dishes.find((d) => d.id === chosen[current.id]) ||
    dishFor(dishes, current.id);
  const switchBrand = (id) => {
    setActive((v) => (v === id ? null : id));
    setLast(id);
  };
  const keyboard = (e, i) => {
    let next;
    if (e.key === "ArrowDown") next = (i + 1) % restaurants.length;
    if (e.key === "ArrowUp")
      next = (i + restaurants.length - 1) % restaurants.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = restaurants.length - 1;
    if (next !== undefined) {
      e.preventDefault();
      controls.current[next]?.focus();
    }
  };
  return (
    <section
      id="explore"
      className="brand-exploration theme-dark"
      aria-labelledby="exploration-title"
    >
      <div className="site-wrap">
        <div className="exploration-heading" data-reveal>
          <h2 id="exploration-title">
            A DIFFERENT
            <br />
            KIND OF <em>collection.</em>
          </h2>
          <p>
            Open a kitchen.
            <br />
            Find something worth exploring.
          </p>
        </div>
        <div className="brand-exploration-layout">
          <div className="accordion-feature">
            <div className="accordion-image">
              <ExploreDishButton
                dish={photo}
                className="accordion-desktop-photo"
              >
                <FoodImage dish={photo} decorative />
                <span>
                  {dishTitle(photo)} <ArrowUpRight size={20} />
                </span>
              </ExploreDishButton>
            </div>
            <div className="accordion-feature-name">
              <Logo id={current.id} />
              <span>{current.name}</span>
              <span>{priceLabel(photo)}</span>
            </div>
          </div>
          <div className="brand-accordion">
            {restaurants.map((r, i) => {
              const open = active === r.id;
              const previews = dishes
                .filter(
                  (d) =>
                    d.restaurantId === r.id &&
                    ["meal", "dessert", "drink"].includes(itemRole(d)),
                )
                .slice(0, 3);
              const selectedDish =
                dishes.find((d) => d.id === chosen[r.id]) ||
                dishFor(dishes, r.id);
              return (
                <div
                  className={`brand-accordion-item ${open ? "is-open" : ""}`}
                  key={r.id}
                  style={{ "--brand": r.color }}
                >
                  <h3>
                    <button
                      id={`brand-control-${r.id}`}
                      ref={(el) => (controls.current[i] = el)}
                      className="brand-accordion-control"
                      aria-label={r.name}
                      aria-expanded={open}
                      aria-controls={`brand-content-${r.id}`}
                      onClick={() => switchBrand(r.id)}
                      onKeyDown={(e) => keyboard(e, i)}
                    >
                      <Logo id={r.id} />
                      <span>{r.name}</span>
                      <span className="accordion-toggle" aria-hidden="true">
                        {open ? <Minus size={24} /> : <Plus size={24} />}
                      </span>
                    </button>
                  </h3>
                  <div
                    className="brand-accordion-content"
                    id={`brand-content-${r.id}`}
                    role="region"
                    aria-labelledby={`brand-control-${r.id}`}
                    aria-hidden={!open}
                    inert={!open}
                  >
                    <div className="accordion-clip">
                      <div className="accordion-body">
                        <div className="accordion-mobile-photo">
                          <FoodImage dish={selectedDish} />
                        </div>
                        <p>{r.description}</p>
                        <div className="accordion-previews">
                          {previews.map((d) => (
                            <button
                              key={d.id}
                              aria-label={`Preview ${dishTitle(d)}`}
                              aria-pressed={d.id === selectedDish.id}
                              onClick={() =>
                                setChosen((v) => ({ ...v, [r.id]: d.id }))
                              }
                            >
                              <FoodImage dish={d} />
                              <span>
                                {dishTitle(d)}
                                <small>{priceLabel(d)}</small>
                              </span>
                              {d.id === selectedDish.id ? (
                                <Check size={17} />
                              ) : (
                                <ArrowUpRight size={17} />
                              )}
                            </button>
                          ))}
                        </div>
                        <div className="accordion-actions">
                          <button
                            className="button primary"
                            onClick={() => onBrowse(r.id)}
                          >
                            View menu <ArrowUpRight size={18} />
                          </button>
                        </div>
                        <BrandDirections restaurant={r} context="Explore" />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <p className="collection-price-note">
          Original delivery-menu prices. Prices may vary by branch or platform.
        </p>
      </div>
    </section>
  );
}

export function CravingFeature({ dishes, onCraving, onSurprise, onBrowse }) {
  const choices = [
    ["Sushi", "Sushi"],
    ["Ramen", "Ramen"],
    ["Chicken", "Chicken"],
    ["Desserts", "Something sweet"],
    ["Juices", "Fresh juices"],
  ];
  return (
    <section
      id="finder"
      className="craving-feature theme-burgundy"
      aria-labelledby="craving-title"
    >
      <div className="site-wrap">
        <div className="craving-feature-heading" data-reveal>
          <h2 id="craving-title">
            WHAT ARE
            <br />
            YOU <em>craving?</em>
          </h2>
          <div>
            <span className="finder-wordmark">SS Menu Finder</span>
            <p>
              A craving is a good place to start.
              <br />
              We’ll help you find the dish.
            </p>
            <a href="#discover" className="text-link">
              Try instant discovery <ArrowUpRight size={20} />
            </a>
          </div>
        </div>
        <div className="craving-feature-grid" data-reveal>
          {choices.map(([id, label], i) => {
            const media = cravingMedia[id],
              dish = dishes.find((d) => d.id === media.dishId);
            return (
              <button
                key={id}
                data-craving={id}
                className="craving-photo-button"
                aria-label={label}
                onClick={() => onCraving(id)}
                style={{ "--reveal-order": i }}
              >
                <div>
                  <FoodImage dish={dish} />
                  <span>
                    <ArrowUpRight size={25} />
                  </span>
                </div>
                <strong>{label}</strong>
                <small>{media.caption}</small>
              </button>
            );
          })}
          <button
            className="craving-surprise-button"
            data-craving="surprise"
            aria-label="Surprise me"
            onClick={onSurprise}
            style={{ "--reveal-order": 5 }}
          >
            <Shuffle size={44} />
            <strong>Surprise me.</strong>
            <span>
              A few meals.
              <br />A new direction.
            </span>
            <ArrowUpRight size={30} />
          </button>
        </div>
        <div className="craving-feature-bottom">
          <span>Your craving. Your budget. Your next discovery.</span>
          <button className="text-link" onClick={() => onBrowse()}>
            Browse all dishes <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </section>
  );
}
