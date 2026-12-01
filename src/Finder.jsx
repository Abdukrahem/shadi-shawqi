import React, { useLayoutEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Globe2, LocateFixed, MapPin } from "lucide-react";
import { branches, byId, cravings } from "./data";
import { preferenceGroups } from "./menuRoles";
import { FoodImage } from "./Portfolio";
import { cravingMedia } from "./cravingMedia";

export const emptyAnswers = () => ({
  cravings: [],
  preferences: [],
  budget: "",
  branch: "",
  locationMode: "all",
});

const steps = [
  { title: "What are you craving?", label: "Craving", description: "Choose one or more kinds of food." },
  { title: "How do you like it?", label: "Preferences", description: "Choose what you prefer to see first." },
  { title: "What’s your budget?", label: "Budget", description: "Set the maximum original delivery-menu price per dish, before fees." },
  { title: "Where would you like to eat?", label: "Location", description: "Choose which locations to include." },
];

function Choice({ children, chosen, onClick }) {
  return (
    <button className="answer-choice" aria-pressed={chosen} onClick={onClick}>
      <span>{children}</span>
      {chosen && <Check size={18} aria-hidden="true" />}
    </button>
  );
}

export default function Finder({ step, setStep, answers, setAnswers, dishes, onResults, returnTo, position, onLocate, status, pending }) {
  const workspace = useRef(null);
  const heading = useRef(null);
  const question = useRef(null);
  const previousStep = useRef(step);
  const groups = preferenceGroups(dishes, answers.cravings);
  const order = groups.length ? [0, 1, 2, 3] : [0, 2, 3];
  const current = Math.max(0, order.indexOf(step));
  const activeStep = order[current];
  const mode = answers.locationMode;
  const selectedBranch = branches.find((branch) => branch.id === answers.branch);
  const budgetLabel = answers.budget === "" ? "Any budget" : `Up to AED ${answers.budget}`;
  const locationLabel = mode === "branch" && selectedBranch
    ? `${byId[selectedBranch.restaurantId].name} · ${selectedBranch.area}`
    : mode === "nearby" ? "Near me" : "All locations";
  const incomplete = activeStep === 3 && ((mode === "branch" && !selectedBranch) || (mode === "nearby" && pending));

  useLayoutEffect(() => {
    const previous = previousStep.current;
    previousStep.current = activeStep;
    workspace.current.scrollIntoView({ block: "start" });
    heading.current.focus({ preventScroll: true });
    if (previous === activeStep || document.documentElement.dataset.inputMethod === "keyboard" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animation = question.current.animate?.(
      [{ opacity: 0.84, transform: `translateX(${activeStep < previous ? -12 : 12}px)` }, { opacity: 1, transform: "translateX(0)" }],
      { duration: 190, easing: "cubic-bezier(.23,1,.32,1)" },
    );
    return () => animation?.cancel();
  }, [activeStep]);

  const setAnswer = (key, value) => setAnswers((previous) => ({ ...previous, [key]: value }));
  const setCraving = (craving) => setAnswers((previous) => ({
    ...previous,
    cravings: previous.cravings.includes(craving) ? previous.cravings.filter((c) => c !== craving) : [...previous.cravings, craving],
    preferences: [],
  }));
  const setPreference = (group, value) => setAnswers((previous) => {
    const rest = previous.preferences.filter((item) => !group.values.includes(item));
    if (!value) return { ...previous, preferences: rest };
    if (previous.preferences.includes(value)) {
      return { ...previous, preferences: previous.preferences.filter((item) => item !== value) };
    }
    return { ...previous, preferences: [...(group.id === "protein" ? previous.preferences : rest), value] };
  });

  const summary = [
    answers.cravings.join(", ") || "Surprise me",
    answers.preferences.join(", ") || "No preference",
    budgetLabel,
    locationLabel,
  ];

  return (
    <section className="finder-workspace theme-cream" ref={workspace} aria-labelledby="finder-question">
      <div className="finder-wrap">
        <div className="finder-heading">
          <a className="text-link" href={returnTo}><ArrowLeft size={18} /> {returnTo === "#menu/matches" ? "Back to matches" : "Back to portfolio"}</a>
          <strong>SS Menu Finder</strong>
        </div>
        <ol className="finder-progress" aria-label={`Step ${current + 1} of ${order.length}`}>
          {order.map((index, i) => (
            <li key={index}>
              <button type="button" aria-current={i === current ? "step" : undefined} className={i <= current ? "reached" : ""} onClick={() => setStep(index)}>
                <span>{i < current ? <Check size={15} aria-hidden="true" /> : i + 1}</span>
                {steps[index].label}
              </button>
            </li>
          ))}
        </ol>
        <div className="finder-question" ref={question}>
          <h1 id="finder-question" tabIndex={-1} ref={heading}>{steps[activeStep].title}</h1>
          <p className="question-description">{steps[activeStep].description}</p>
          {activeStep === 0 && (
            <>
              <div className="finder-cravings" role="group" aria-label="Cravings">
                {cravings.map((craving) => {
                  const dish = dishes.find((d) => d.id === cravingMedia[craving].dishId);
                  const chosen = answers.cravings.includes(craving);
                  return (
                    <button type="button" key={craving} aria-pressed={chosen} data-illustration-dish-id={dish.id} onClick={() => setCraving(craving)}>
                      <FoodImage dish={dish} decorative />
                      <span>{craving} {chosen && <Check size={18} aria-hidden="true" />}</span>
                    </button>
                  );
                })}
              </div>
              <div className="surprise-option">
                <Choice chosen={!answers.cravings.length} onClick={() => setAnswers((previous) => ({ ...previous, cravings: [], preferences: [] }))}>Surprise me</Choice>
              </div>
            </>
          )}
          {activeStep === 1 && (
            <div className="preference-groups">
              {groups.map((group) => (
                <fieldset key={group.id}>
                  <legend>{group.label}</legend>
                  <div className="preference-options">
                    <Choice chosen={!group.values.some((value) => answers.preferences.includes(value))} onClick={() => setPreference(group, null)}>No preference</Choice>
                    {group.values.map((value) => (
                      <Choice key={value} chosen={answers.preferences.includes(value)} onClick={() => setPreference(group, value)}>
                        {value.charAt(0).toUpperCase() + value.slice(1)}
                      </Choice>
                    ))}
                  </div>
                </fieldset>
              ))}
            </div>
          )}
          {activeStep === 2 && (
            <>
              <div className="budget-options" role="group" aria-label="Maximum price per dish">
                {["", 25, 50, 75, 100, 150].map((budget) => (
                  <Choice key={budget} chosen={String(answers.budget) === String(budget)} onClick={() => setAnswer("budget", budget)}>
                    {budget ? <>Up to <strong>AED {budget}</strong></> : <strong>Any budget</strong>}
                  </Choice>
                ))}
              </div>
              <label className="custom-budget">
                Custom maximum price per dish
                <span><strong>AED</strong><input aria-label="Custom maximum price per dish" type="number" min="0" step="0.01" inputMode="decimal" value={answers.budget} placeholder="Any budget" onChange={(event) => setAnswer("budget", event.target.value === "" ? "" : Math.max(0, Number(event.target.value)))} /></span>
              </label>
            </>
          )}
          {activeStep === 3 && (
            <>
              <div className="location-options" role="group" aria-label="Location options">
                {[
                  ["all", "All locations", Globe2],
                  ["nearby", "Near me", LocateFixed],
                  ["branch", "Choose a branch", MapPin],
                ].map(([id, label, Icon]) => (
                  <Choice key={id} chosen={mode === id} onClick={() => { setAnswer("locationMode", id); if (id === "nearby") onLocate(); }}>
                    <Icon size={20} aria-hidden="true" /> <strong>{label}</strong>
                  </Choice>
                ))}
              </div>
              {mode === "branch" && (
                <div className="branch-choice">
                  <label>
                    Branch
                    <select value={answers.branch} onChange={(event) => setAnswer("branch", event.target.value)}>
                      <option value="">Select a branch</option>
                      {branches.map((branch) => <option key={branch.id} value={branch.id}>{byId[branch.restaurantId].name} · {branch.area}</option>)}
                    </select>
                  </label>
                  {selectedBranch?.id === "fruitmania-al-ain" && <p>The supplied FruitMania menu is for Abu Dhabi. Al Ain availability is unconfirmed.</p>}
                </div>
              )}
              {mode === "nearby" && (
                <div className="finder-geo-status">
                  <p role="status">{status}</p>
                  {!position && !pending && <button className="text-link" onClick={onLocate}>Try location again</button>}
                </div>
              )}
            </>
          )}
        </div>
        <details className="finder-summary">
          <summary>
            <span>{summary[0]} · {budgetLabel}</span>
            <span>Edit answers <ChevronDown size={16} /></span>
          </summary>
          <div className="summary-edit">
            {order.map((index) => <button key={index} className="text-link" aria-label={`Edit ${steps[index].label.toLowerCase()}`} onClick={() => setStep(index)}>{summary[index]}</button>)}
            <button className="text-link" onClick={() => { setAnswers(emptyAnswers()); setStep(0); }}>Start again</button>
          </div>
        </details>
        <div className="finder-actions">
          {current ? (
            <button className="button secondary" onClick={() => setStep(order[current - 1])}><ArrowLeft size={19} /> Back</button>
          ) : (
            <a className="button secondary" href={returnTo}><ArrowLeft size={19} /> Back</a>
          )}
          <button className="button primary" disabled={incomplete} onClick={() => activeStep === 3 ? onResults() : setStep(order[current + 1])}>
            {activeStep < 3 ? "Continue" : mode === "nearby" && !position && !pending ? "Show matches in all locations" : "Show my matches"} <ArrowRight size={19} />
          </button>
        </div>
      </div>
    </section>
  );
}
