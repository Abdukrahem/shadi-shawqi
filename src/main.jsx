import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
  lazy,
  Suspense,
} from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  MapPin,
  Compass,
  Menu,
  Instagram,
  LocateFixed,
  X,
} from "lucide-react";
import { restaurants, branches, byId } from "./data";
import menuData from "./dishes.json";
import { matchDishes, findMatches, distance } from "./matching";
import { Logo } from "./Portfolio";
import {
  PersonalHero,
  PersonalIntroduction,
  RestaurantGallery,
  BrandAccordion,
  CravingFeature,
  usePortfolioMotion,
} from "./VisualPortfolio";
import Finder, { emptyAnswers } from "./Finder";
import TasteExplorer from "./TasteExplorer";
import { DiscoveryProvider } from "./DiscoveryContext";
import DiscoveryPanels, { CompareButton } from "./DiscoveryPanels";
import MenuSection, { DishCard } from "./MenuSection";
import MapBoundary from "./MapBoundary";
import useInputMethod from "./useInputMethod";
import "./style.css";
import "./discovery.css";
import "./expressive.css";
const BranchMap = lazy(() => import("./Map"));
const dishes = menuData.map((d) => ({
  ...d,
  imagePath: d.imagePath ? "." + d.imagePath : null,
}));

function App() {
  const [route, setRoute] = useState(location.hash || "#home"),
    [nav, setNav] = useState(false),
    [activeSection, setActiveSection] = useState("home");
  const [finder, setFinder] = useState(false),
    [step, setStep] = useState(0),
    [answers, setAnswers] = useState(emptyAnswers);
  const [filters, setFilters] = useState({}),
    [guided, setGuided] = useState(false),
    [limit, setLimit] = useState(24);
  const [position, setPosition] = useState(null),
    [geoStatus, setGeoStatus] = useState("");
  const [locFilter, setLocFilter] = useState(
      location.hash.startsWith("#locations/")
        ? location.hash.split("/")[1]
        : "",
    ),
    [selected, setSelected] = useState(""),
    [areaFilter, setAreaFilter] = useState(""),
    [fit, setFit] = useState(0),
    [mapView, setMapView] = useState("list");
  const branchList = useRef(null),
    initialScroll = useRef(true);
  const isPortfolio =
    [
      "#home",
      "#about",
      "#restaurants",
      "#explore",
      "#finder",
      "#locations",
    ].includes(route) || route.startsWith("#locations/");
  useInputMethod();
  usePortfolioMotion(route);
  useEffect(() => {
    if (!isPortfolio) {
      window.scrollTo(0, 0);
      return;
    }
    const id = route.startsWith("#locations") ? "locations" : route.slice(1);
    const smooth =
      !initialScroll.current &&
      document.documentElement.dataset.inputMethod !== "keyboard" &&
      !matchMedia("(prefers-reduced-motion:reduce)").matches;
    initialScroll.current = false;
    const frame = requestAnimationFrame(() =>
      document
        .getElementById(id || "home")
        ?.scrollIntoView({
          block: "start",
          behavior: smooth ? "smooth" : "auto",
        }),
    );
    return () => cancelAnimationFrame(frame);
  }, [route, isPortfolio]);
  useEffect(() => {
    if (!isPortfolio) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting)
            setActiveSection(
              entry.target.id === "explore" ? "restaurants" : entry.target.id,
            );
      },
      { rootMargin: "-16% 0px -62% 0px", threshold: 0 },
    );
    ["home", "about", "restaurants", "explore", "finder", "locations"].forEach(
      (id) => {
        const node = document.getElementById(id);
        if (node) observer.observe(node);
      },
    );
    return () => observer.disconnect();
  }, [isPortfolio]);
  useEffect(() => {
    const f = () => {
      setRoute(location.hash || "#home");
      setNav(false);
      if (location.hash.startsWith("#locations/")) {
        setLocFilter(location.hash.split("/")[1]);
        setAreaFilter("");
        setSelected("");
      }
    };
    addEventListener("hashchange", f);
    return () => removeEventListener("hashchange", f);
  }, []);
  useEffect(() => {
    if (!nav) return;
    const header = document.querySelector(".site-header");
    const toggle = header.querySelector(".mobile-toggle");
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    header.querySelector("nav a")?.focus({ preventScroll: true });
    const dismiss = () => {
      setNav(false);
      toggle?.focus({ preventScroll: true });
    };
    const keys = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        dismiss();
        return;
      }
      if (event.key !== "Tab") return;
      const items = [
        ...header.querySelectorAll("a[href],button:not(:disabled)"),
      ].filter((el) => el.getClientRects().length);
      if (event.shiftKey && document.activeElement === items[0]) {
        event.preventDefault();
        items.at(-1)?.focus();
      } else if (!event.shiftKey && document.activeElement === items.at(-1)) {
        event.preventDefault();
        items[0]?.focus();
      }
    };
    const outside = (event) => {
      if (!header.contains(event.target)) dismiss();
    };
    const desktop = matchMedia("(min-width:1051px)");
    const resize = () => {
      if (desktop.matches) setNav(false);
    };
    document.addEventListener("keydown", keys);
    document.addEventListener("pointerdown", outside);
    desktop.addEventListener("change", resize);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", keys);
      document.removeEventListener("pointerdown", outside);
      desktop.removeEventListener("change", resize);
    };
  }, [nav]);
  const openFinder = () => {
    setNav(false);
    setFinder(true);
  };
  const startCraving = (c, budget = "") => {
    setAnswers({ ...emptyAnswers(), cravings: [c], budget });
    setStep(0);
    openFinder();
  };
  const selectBranch = useCallback((id, keyboard = false) => {
    setSelected(id);
    setMapView("list");
    requestAnimationFrame(() => {
      const card = branchList.current?.querySelector(`[data-branch="${id}"]`);
      if (card && branchList.current) {
        branchList.current.scrollTop +=
          card.getBoundingClientRect().top -
          branchList.current.getBoundingClientRect().top;
        if (keyboard)
          card.querySelector("button")?.focus({ preventScroll: true });
      }
    });
  }, []);
  const editFinder = (nextStep) => {
    setAnswers({
      ...emptyAnswers(),
      cravings: filters.cravings || [],
      preferences: filters.preferences || [],
      budget: filters.budget ?? "",
      branch: filters.branch || "",
      locationMode: filters.locationMode || "all",
    });
    setStep(nextStep);
    openFinder();
  };
  const browse = (restaurant = "") => {
    setGuided(false);
    setFilters({ restaurant });
    setLimit(24);
    location.hash = "menu";
  };
  const locate = () => {
    if (position) {
      setGeoStatus(
        "Using your location for this session. Distances are approximate.",
      );
      return;
    }
    if (!navigator.geolocation) {
      setGeoStatus(
        "Location is unavailable. Choose a branch or explore all locations.",
      );
      return;
    }
    setGeoStatus("Finding your location…");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setPosition([p.coords.latitude, p.coords.longitude]);
        setGeoStatus(
          "Location received. Showing approximate straight-line distances.",
        );
      },
      () =>
        setGeoStatus(
          "Location could not be shared. Choose a branch or explore all locations.",
        ),
      { timeout: 10000, maximumAge: 60000 },
    );
  };
  const update = (key, value) => {
    setFilters((v) => ({ ...v, [key]: value }));
    setLimit(guided ? 6 : 24);
  };
  const results = useMemo(
    () =>
      guided
        ? findMatches(
            dishes,
            {
              ...filters,
              location: filters.locationMode === "nearby" ? position : null,
            },
            byId,
            branches,
          )
        : matchDishes(dishes, filters, byId, branches),
    [filters, guided, position],
  );
  const visibleBranches = useMemo(
    () =>
      branches
        .filter(
          (b) =>
            (!locFilter || b.restaurantId === locFilter) &&
            (!areaFilter || b.area === areaFilter),
        )
        .sort((a, b) =>
          position
            ? (a.coordinates ? distance(position, a.coordinates) : Infinity) -
              (b.coordinates ? distance(position, b.coordinates) : Infinity)
            : 0,
        ),
    [locFilter, position, areaFilter],
  );
  const showResults = () => {
    setFilters({
      ...answers,
      branch: answers.locationMode === "branch" ? answers.branch : "",
      locationMode:
        answers.locationMode === "nearby" && !position
          ? "all"
          : answers.locationMode,
    });
    setGuided(true);
    setFinder(false);
    setLimit(6);
    location.hash = "menu";
    window.scrollTo(0, 0);
  };
  const quickResults = (craving, budget) => {
    setFilters({ ...emptyAnswers(), cravings: [craving], budget });
    setGuided(true);
    setLimit(6);
    location.hash = "menu";
    window.scrollTo(0, 0);
  };
  const restaurantPage = route.startsWith("#restaurant/")
    ? byId[route.split("/")[1]]
    : null;
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main").focus();
        }}
      >
        Skip to content
      </a>
      <header className="site-header">
        <div className="site-nav-inner">
          <a className="wordmark" href="#home" onClick={() => setNav(false)}>
            SHADI SHAWQI<span>A personal hospitality portfolio</span>
          </a>
          <nav
            id="primary-navigation"
            className={nav ? "expanded" : ""}
            aria-label="Main navigation"
          >
            {[
              ["Home", "home"],
              ["About", "about"],
              ["Restaurants", "restaurants"],
              ["Locations", "locations"],
            ].map(([name, id]) => {
              const selected = isPortfolio
                ? activeSection === id
                : route.startsWith("#restaurant/") && id === "restaurants";
              return (
                <a
                  key={id}
                  aria-current={selected ? "page" : undefined}
                  className={selected ? "active" : ""}
                  href={`#${id}`}
                  onClick={() => {
                    setNav(false);
                    if (id === "locations") {
                      setLocFilter("");
                      setAreaFilter("");
                    }
                  }}
                >
                  {name}
                </a>
              );
            })}
            <button
              className={`nav-finder ${activeSection === "finder" || route === "#menu" || route === "#discover" ? "active" : ""}`}
              onClick={openFinder}
            >
              SS Menu Finder <ArrowUpRight size={18} />
            </button>
          </nav>
          <div className="nav-tools">
            <CompareButton compact />
            <button
              className="mobile-toggle icon-button"
              aria-label="Toggle navigation"
              aria-expanded={nav}
              aria-controls="primary-navigation"
              onClick={() => setNav(!nav)}
            >
              {nav ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1} inert={nav}>
        {isPortfolio && (
          <>
            <PersonalHero dishes={dishes} />
            <PersonalIntroduction dishes={dishes} />
            <RestaurantGallery dishes={dishes} onBrowse={browse} />
            <BrandAccordion dishes={dishes} onBrowse={browse} />
            <CravingFeature
              dishes={dishes}
              onCraving={startCraving}
              onSurprise={() => {
                setAnswers(emptyAnswers());
                setStep(0);
                openFinder();
              }}
              onBrowse={browse}
            />
          </>
        )}
        {restaurantPage && (
          <section className="section detail">
            <a className="text-link" href="#restaurants">
              <ArrowLeft size={18} /> All restaurants
            </a>
            <div className="detail-heading">
              <Logo id={restaurantPage.id} />
              <div>
                <p className="eyebrow">{restaurantPage.type}</p>
                <h1>{restaurantPage.name}</h1>
                <p>{restaurantPage.description}</p>
              </div>
            </div>
            <div className="hero-actions">
              <button
                className="button primary"
                onClick={() => browse(restaurantPage.id)}
              >
                Explore the menu <ArrowRight size={18} />
              </button>
              <a
                className="button secondary"
                href={restaurantPage.menu}
                target="_blank"
                rel="noreferrer"
              >
                View {restaurantPage.id === "fruitmania" ? "PDF" : "live"} menu{" "}
                <ArrowUpRight size={18} />
              </a>
              <a
                className="button secondary"
                href={`#locations/${restaurantPage.id}`}
                onClick={() => {
                  setLocFilter(restaurantPage.id);
                  setSelected("");
                }}
              >
                Choose a branch <MapPin size={18} />
              </a>
            </div>
            <div className="dish-grid">
              {dishes
                .filter((d) => d.restaurantId === restaurantPage.id)
                .slice(0, 6)
                .map((d) => (
                  <DishCard key={d.id} dish={d} />
                ))}
            </div>
          </section>
        )}
        {route === "#discover" && (
          <TasteExplorer
            dishes={dishes}
            onResults={quickResults}
            onRefine={startCraving}
          />
        )}
        {isPortfolio && (
          <section
            id="locations"
            className="section locations theme-cream"
            aria-labelledby="locations-title"
          >
            <div className="site-wrap">
              <div className="section-heading">
                <div>
                  <h2 id="locations-title">
                    FIND YOUR
                    <br />
                    <em>next stop.</em>
                  </h2>
                </div>
                <div>
                  <button className="button primary" onClick={locate}>
                    <LocateFixed size={20} /> Find restaurants near me
                  </button>
                  <p className="status" role="status">
                    {geoStatus}
                  </p>
                </div>
              </div>
              <div className="location-controls">
                <div
                  className="map-filter-chips"
                  aria-label="Filter locations by restaurant"
                >
                  {[{ id: "", name: "All locations" }, ...restaurants].map(
                    (r) => (
                      <button
                        key={r.id}
                        aria-pressed={locFilter === r.id}
                        className={locFilter === r.id ? "chosen" : ""}
                        onClick={() => {
                          setLocFilter(r.id);
                          setSelected("");
                        }}
                      >
                        {r.name}
                      </button>
                    ),
                  )}
                </div>
                <button
                  className="text-link"
                  onClick={() => {
                    setLocFilter("");
                    setAreaFilter("");
                    setSelected("");
                    setFit((f) => f + 1);
                  }}
                >
                  Show all locations <Compass size={18} />
                </button>
              </div>
              <div
                className="location-areas"
                aria-label="Filter locations by area"
              >
                {["", "Abu Dhabi", "Al Ain"].map((area) => (
                  <button
                    key={area}
                    aria-pressed={areaFilter === area}
                    onClick={() => {
                      setAreaFilter(area);
                      setSelected("");
                    }}
                  >
                    {area || "All UAE"}
                  </button>
                ))}
                <span>
                  {visibleBranches.length}{" "}
                  {visibleBranches.length === 1 ? "branch" : "branches"}
                </span>
              </div>
              <div className="map-mobile-toggle" aria-label="Location view">
                <button
                  aria-pressed={mapView === "list"}
                  onClick={() => setMapView("list")}
                >
                  Branch list
                </button>
                <button
                  aria-pressed={mapView === "map"}
                  onClick={() => setMapView("map")}
                >
                  Explore map
                </button>
              </div>
              <p className="sr-only" role="status">
                {selected
                  ? `${byId[branches.find((b) => b.id === selected).restaurantId].name}, ${branches.find((b) => b.id === selected).area} selected`
                  : `${visibleBranches.length} branches shown`}
              </p>
              <div className={`locations-layout mobile-${mapView}`}>
                <MapBoundary>
                  <Suspense
                    fallback={<div className="map loading">Loading map…</div>}
                  >
                    <BranchMap
                      branches={visibleBranches}
                      selected={selected}
                      onSelect={selectBranch}
                      location={position}
                      fit={fit}
                      view={mapView}
                    />
                  </Suspense>
                </MapBoundary>
                <div className="branch-list" ref={branchList}>
                  {visibleBranches.map((b) => (
                    <article
                      data-branch={b.id}
                      key={b.id}
                      className={`branch ${selected === b.id ? "selected" : ""} ${position && b.coordinates && visibleBranches.find((v) => v.coordinates)?.id === b.id ? "nearest" : ""}`}
                    >
                      <button
                        className="branch-select"
                        onClick={() => {
                          setSelected(b.id);
                          setMapView("map");
                        }}
                        aria-pressed={selected === b.id}
                      >
                        <Logo id={b.restaurantId} />
                        <span>
                          <strong>{byId[b.restaurantId].name}</strong>
                          {position &&
                            b.coordinates &&
                            visibleBranches.find((v) => v.coordinates)?.id ===
                              b.id && <small>Nearest branch</small>}
                          <small>
                            <MapPin size={15} /> {b.area}
                            {position && b.coordinates
                              ? ` · Approx. ${distance(position, b.coordinates).toFixed(1)} km`
                              : ""}
                          </small>
                        </span>
                        <ArrowUpRight size={20} />
                      </button>
                      {b.id === "fruitmania-al-ain" && (
                        <small className="availability-note">
                          Menu availability in Al Ain is unconfirmed.
                        </small>
                      )}
                      <div className="card-links">
                        <a
                          href={byId[b.restaurantId].menu}
                          target="_blank"
                          rel="noreferrer"
                        >
                          View menu <ArrowUpRight size={17} />
                        </a>
                        <a href={b.directions} target="_blank" rel="noreferrer">
                          Get directions <ArrowUpRight size={17} />
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}
        {route === "#menu" && (
          <MenuSection
            dishes={dishes}
            results={results}
            guided={guided}
            filters={filters}
            update={update}
            limit={limit}
            setLimit={setLimit}
            onEdit={editFinder}
            onBrowse={browse}
            onClear={() => {
              setFilters({});
              setGuided(false);
              setLimit(24);
            }}
          />
        )}
      </main>
      <footer className="personal-footer theme-dark" inert={nav}>
        <div className="site-wrap">
          <div className="footer-main">
            <div>
              <h2>
                SHADI
                <br />
                <em>SHAWQI.</em>
              </h2>
            </div>
            <div className="footer-personal">
              <p>
                Different kitchens.
                <br />
                Good food. Shared experiences.
              </p>
              <a
                className="instagram-link"
                href="https://www.instagram.com/the.ss/"
                target="_blank"
                rel="noreferrer"
              >
                <Instagram size={23} /> Follow @the.ss{" "}
                <ArrowUpRight size={21} />
              </a>
              <a className="footer-top-link text-link" href="#home">
                Back to the top <ArrowUpRight size={20} />
              </a>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Shadi Shawqi</span>
            <div className="footer-links">
              <a href="#about">About</a>
              <a href="#restaurants">Restaurants</a>
              <a
                href="#locations"
                onClick={() => {
                  setLocFilter("");
                  setAreaFilter("");
                }}
              >
                Locations
              </a>
              <a href="#finder">SS Menu Finder</a>
            </div>
            <span>United Arab Emirates</span>
          </div>
        </div>
      </footer>
      <Finder
        open={finder}
        onClose={() => setFinder(false)}
        step={step}
        setStep={setStep}
        answers={answers}
        setAnswers={setAnswers}
        dishes={dishes}
        onResults={showResults}
        position={position}
        onLocate={locate}
        geoStatus={geoStatus}
      />
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <DiscoveryProvider dishes={dishes}>
    <App />
    <DiscoveryPanels />
  </DiscoveryProvider>,
);
