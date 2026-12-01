import React, { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { byId } from "./data";
import menuData from "./dishes.json";
import { preferenceGroups } from "./menuRoles";
import {
  PersonalHero,
  PersonalIntroduction,
  RestaurantShowcase,
  CravingFeature,
  PersonalFooter,
  usePortfolioReveals,
} from "./VisualPortfolio";
import Finder, { emptyAnswers } from "./Finder";
import TasteExplorer from "./TasteExplorer";
import { DiscoveryProvider } from "./DiscoveryContext";
import DiscoveryPanels from "./DiscoveryPanels";
import MenuSection from "./MenuSection";
import Locations from "./Locations";
import useInputMethod from "./useInputMethod";
import "./style.css";
import "./expressive.css";
import "./menu.css";
import "./finder.css";
import "./discovery.css";

const dishes = menuData.map((dish) => ({
  ...dish,
  imagePath: dish.imagePath ? "." + dish.imagePath : null,
}));

const navigation = [
  ["About", "about"],
  ["Restaurants", "restaurants"],
  ["Locations", "locations"],
];

function SiteHeader({ section, expanded, setExpanded }) {
  const toggle = useRef(null);
  const header = useRef(null);

  useEffect(() => {
    if (!expanded) return;
    if (document.documentElement.dataset.inputMethod === "keyboard") {
      header.current.querySelector("nav a")?.focus();
    }
    const close = (event) => {
      const keyboard = event.key === "Escape";
      if (!keyboard && (event.type !== "pointerdown" || header.current.contains(event.target))) return;
      setExpanded(false);
      if (keyboard) toggle.current.focus();
    };
    const desktop = matchMedia("(min-width: 821px)");
    const onResize = () => { if (desktop.matches) setExpanded(false); };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", close);
    desktop.addEventListener("change", onResize);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", close);
      desktop.removeEventListener("change", onResize);
    };
  }, [expanded, setExpanded]);

  return (
    <header className="site-header" ref={header}>
      <div className="site-wrap site-nav-inner">
        <a className="wordmark" href="#home" onClick={() => setExpanded(false)}>Shadi Shawqi</a>
        <button
          ref={toggle}
          type="button"
          className="mobile-toggle icon-button"
          aria-label={expanded ? "Close navigation" : "Open navigation"}
          aria-expanded={expanded}
          aria-controls="primary-navigation"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav id="primary-navigation" className={expanded ? "expanded" : ""} aria-label="Main navigation">
          {navigation.map(([label, id]) => (
            <a href={`#${id}`} key={id} aria-current={section === id ? "location" : undefined} onClick={() => setExpanded(false)}>{label}</a>
          ))}
        </nav>
        <a className="nav-finder" href="#finder" aria-current={section === "finder" ? "location" : undefined} onClick={() => setExpanded(false)}>
          SS Menu Finder <ArrowUpRight size={17} />
        </a>
      </div>
    </header>
  );
}

function useLocation() {
  const [position, setPosition] = useState(null);
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);
  const request = useRef(false);
  const locate = useCallback(() => {
    if (request.current || position) return;
    const unavailable = "Location is unavailable. You can still choose a branch.";
    if (!navigator.geolocation) {
      setStatus(unavailable);
      return;
    }
    request.current = true;
    setPending(true);
    setStatus("Finding your location…");
    const finish = () => {
      request.current = false;
      setPending(false);
    };
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPosition([coords.latitude, coords.longitude]);
        setStatus("Showing nearest branches first. Distances are approximate and straight-line.");
        finish();
      },
      ({ code }) => {
        setStatus({
          1: "Location access was denied. You can still choose a branch.",
          3: "The location request timed out. Try again or choose a branch.",
        }[code] || unavailable);
        finish();
      },
      { timeout: 10000, maximumAge: 60000 },
    );
  }, [position]);
  return { position, status, pending, onLocate: locate };
}

function App() {
  const [route, setRoute] = useState(window.location.hash.slice(1) || "home");
  const [nav, setNav] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [activeBrand, setActiveBrand] = useState("kaizu");
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState(emptyAnswers);
  const [submitted, setSubmitted] = useState(null);
  const [finderReturn, setFinderReturn] = useState("#finder");
  const main = useRef(null);
  const initial = useRef(true);
  const geo = useLocation();
  const [page, slug] = route.split("/");
  const isFinder = page === "finder" && slug === "start";
  const onPortfolio = !isFinder && page !== "menu" && page !== "discover";
  const brandFromRoute = ["restaurant", "restaurants", "explore"].includes(page) && byId[slug] ? slug : "";
  const section = brandFromRoute || page === "explore" || page === "restaurant" ? "restaurants" : page;

  useInputMethod();
  usePortfolioReveals(onPortfolio);

  useEffect(() => {
    const navigate = () => {
      setRoute(window.location.hash.slice(1) || "home");
      setNav(false);
    };
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);

  useEffect(() => {
    if (brandFromRoute) setActiveBrand(brandFromRoute);
  }, [brandFromRoute]);

  useEffect(() => {
    const first = initial.current;
    initial.current = false;
    if (isFinder) return;
    const frame = requestAnimationFrame(() => {
      if (onPortfolio) {
        const destination = document.getElementById(section) || document.getElementById("home");
        destination.scrollIntoView({ block: "start" });
        if (!first) destination.querySelector("h1, h2")?.focus({ preventScroll: true });
      } else {
        window.scrollTo(0, 0);
        if (!first) main.current.querySelector("h1")?.focus({ preventScroll: true });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [route, section, onPortfolio, isFinder]);

  useEffect(() => {
    if (!onPortfolio || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) setActiveSection(entry.target.id);
    }, { rootMargin: "-18% 0px -56% 0px" });
    for (const id of ["home", "about", "restaurants", "finder", "locations"]) {
      observer.observe(document.getElementById(id));
    }
    return () => observer.disconnect();
  }, [onPortfolio]);

  const startFinder = (craving, budget = "") => {
    const next = { ...emptyAnswers(), cravings: craving ? [craving] : [], budget };
    setAnswers(next);
    setStep(craving ? (preferenceGroups(dishes, next.cravings).length ? 1 : 2) : 0);
    setFinderReturn("#finder");
    window.location.hash = "finder/start";
  };

  const finishFinder = () => {
    setSubmitted({
      ...answers,
      branch: answers.locationMode === "branch" ? answers.branch : "",
      locationMode: answers.locationMode === "nearby" && !geo.position ? "all" : answers.locationMode,
    });
    window.location.hash = "menu/matches";
  };

  const editFinder = (nextStep) => {
    setAnswers(submitted);
    setStep(nextStep);
    setFinderReturn("#menu/matches");
    window.location.hash = "finder/start";
  };

  const quickResults = (craving, budget) => {
    setSubmitted({ ...emptyAnswers(), cravings: [craving], budget });
    window.location.hash = "menu/matches";
  };

  const guided = page === "menu" && slug === "matches" && Boolean(submitted);

  return (
    <>
      <a className="skip" href="#main" onClick={(event) => { event.preventDefault(); main.current.focus(); }}>Skip to content</a>
      <SiteHeader section={onPortfolio ? activeSection : isFinder || guided ? "finder" : ""} expanded={nav} setExpanded={setNav} />
      <main id="main" tabIndex={-1} ref={main}>
        {onPortfolio && (
          <>
            <PersonalHero dishes={dishes} />
            <PersonalIntroduction dishes={dishes} onSelectBrand={setActiveBrand} />
            <RestaurantShowcase dishes={dishes} active={activeBrand} onSelect={setActiveBrand} />
            <CravingFeature dishes={dishes} onCraving={startFinder} />
            <Locations key={page === "locations" ? slug || "" : "all"} initialRestaurant={page === "locations" && byId[slug] ? slug : ""} {...geo} />
          </>
        )}
        {isFinder && (
          <Finder
            step={step}
            setStep={setStep}
            answers={answers}
            setAnswers={setAnswers}
            dishes={dishes}
            onResults={finishFinder}
            returnTo={finderReturn}
            {...geo}
          />
        )}
        {page === "menu" && (
          <MenuSection
            key={route}
            dishes={dishes}
            initialRestaurant={byId[slug] ? slug : ""}
            answers={guided ? submitted : null}
            position={geo.position}
            onEdit={editFinder}
            onStart={startFinder}
          />
        )}
        {page === "discover" && <TasteExplorer dishes={dishes} onResults={quickResults} onRefine={startFinder} />}
      </main>
      <PersonalFooter />
    </>
  );
}

createRoot(document.getElementById("root")).render(
  <DiscoveryProvider dishes={dishes}>
    <App />
    <DiscoveryPanels />
  </DiscoveryProvider>,
);
