import React, { useEffect, useRef, useMemo } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  MapPin,
  LocateFixed,
  Globe2,
  X,
} from "lucide-react";
import { branches, byId, cravings } from "./data";
import { matchesCraving, preferenceGroups } from "./menuRoles";
import { FoodImage } from "./Portfolio";
import { cravingMedia } from "./cravingMedia";
import { findMatches } from "./matching";

export const emptyAnswers = () => ({
  cravings: [],
  preferences: [],
  budget: "",
  branch: "",
  locationMode: "all",
});
const steps = [
  { id: 0, label: "Craving" },
  { id: 1, label: "Preferences" },
  { id: 2, label: "Budget" },
  { id: 3, label: "Location" },
];

export default function Finder({
  open,
  onClose,
  step,
  setStep,
  answers,
  setAnswers,
  dishes,
  onResults,
  position,
  onLocate,
  geoStatus,
}) {
  const dialog = useRef(null),
    lastFocus = useRef(null),
    question = useRef(null),
    questionAnimation = useRef(null),
    previousStep = useRef(step);
  const groups = preferenceGroups(dishes, answers.cravings);
  const activeSteps = steps.filter((s) => s.id !== 1 || groups.length);
  const currentIndex = activeSteps.findIndex((s) => s.id === step);
  const move = (direction) =>
    setStep(
      activeSteps[
        Math.max(0, Math.min(activeSteps.length - 1, currentIndex + direction))
      ].id,
    );
  useEffect(() => {
    if (open) {
      lastFocus.current = document.activeElement;
      dialog.current.showModal();
      dialog.current.querySelector("button")?.focus();
    } else if (dialog.current?.open) {
      dialog.current.close();
      if (
        lastFocus.current?.isConnected &&
        lastFocus.current.getClientRects().length
      )
        lastFocus.current.focus();
      else {
        const fallback = [
          document.querySelector(".nav-finder"),
          document.querySelector(".mobile-toggle"),
        ].find((el) => el?.getClientRects().length);
        fallback?.focus();
      }
    }
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [open]);
  useEffect(() => {
    if (open) {
      dialog.current.scrollTop = 0;
      if (question.current?.parentElement)
        question.current.parentElement.scrollTop = 0;
      question.current?.focus({ preventScroll: true });
    }
  }, [step, open]);
  useEffect(() => {
    const previous = previousStep.current;
    previousStep.current = step;
    questionAnimation.current?.cancel();
    if (
      !open ||
      matchMedia("(prefers-reduced-motion:reduce)").matches ||
      document.documentElement.dataset.inputMethod === "keyboard"
    )
      return;
    const content = question.current?.parentElement;
    if (!content?.animate) return;
    questionAnimation.current = content.animate(
      [
        {
          opacity: 1,
          transform: `translateX(${step < previous ? -10 : 10}px)`,
        },
        { opacity: 1, transform: "translateX(0)" },
      ],
      { duration: 180, easing: "cubic-bezier(.23,1,.32,1)" },
    );
    return () => questionAnimation.current?.cancel();
  }, [step, open]);
  const trap = (e) => {
    if (e.key !== "Tab") return;
    const items = [
      ...dialog.current.querySelectorAll(
        'button:not(:disabled),a[href],input,select,[tabindex="0"]',
      ),
    ].filter((el) => el.getClientRects().length);
    const first = items[0],
      last = items.at(-1);
    if (
      e.shiftKey &&
      (document.activeElement === first ||
        document.activeElement === question.current)
    ) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first?.focus();
    }
  };
  const setCraving = (c) =>
    setAnswers((a) => ({
      ...a,
      cravings: a.cravings.includes(c)
        ? a.cravings.filter((v) => v !== c)
        : [...a.cravings, c],
      preferences: [],
    }));
  const setPreference = (group, value) =>
    setAnswers((a) => ({
      ...a,
      preferences:
        value === null
          ? a.preferences.filter((v) => !group.values.includes(v))
          : a.preferences.includes(value)
            ? a.preferences.filter((v) => v !== value)
            : [
                ...a.preferences.filter(
                  (v) => group.id === "protein" || !group.values.includes(v),
                ),
                value,
              ],
    }));
  const mode = answers.locationMode || (answers.branch ? "branch" : "all");
  const liveCount = useMemo(
    () =>
      findMatches(
        dishes,
        { ...answers, branch: mode === "branch" ? answers.branch : "" },
        byId,
        branches,
      ).length,
    [dishes, answers, mode],
  );
  const titles = {
    0: "What are you craving?",
    1: "How do you like it?",
    2: "What’s your budget?",
    3: "Where would you like to eat?",
  };
  const descriptions = {
    0: "Choose one or more flavours to explore.",
    1: "Pick what you enjoy, or keep an open mind.",
    2: "Maximum original price per dish, in AED.",
    3: "Explore every kitchen, look nearby, or pick a branch.",
  };
  const summary = [
    {
      id: 0,
      label: answers.cravings.join(" + ") || "Surprise me",
      aria: "Edit craving",
    },
    ...(groups.length
      ? [
          {
            id: 1,
            label: answers.preferences.join(", ") || "No preference",
            aria: "Edit preferences",
          },
        ]
      : []),
    {
      id: 2,
      label:
        answers.budget !== "" ? `Up to AED ${answers.budget}` : "Any budget",
      aria: "Edit budget",
    },
    {
      id: 3,
      label:
        mode === "branch" && answers.branch
          ? `${byId[branches.find((b) => b.id === answers.branch).restaurantId].name} · ${branches.find((b) => b.id === answers.branch).area}`
          : mode === "nearby"
            ? "Near me"
            : "All locations",
      aria: "Edit location",
    },
  ];
  return (
    <dialog
      ref={dialog}
      className="finder-dialog"
      aria-label="SS Menu Finder"
      onKeyDown={trap}
      onCancel={onClose}
    >
      <div className="finder-heading">
        <span>
          SS Menu Finder{" "}
          <small className="finder-total" role="status">
            {liveCount} dishes
          </small>
          <small className="finder-step-label">
            Step {currentIndex + 1}/{activeSteps.length}
          </small>
        </span>
        <button
          className="icon-button"
          aria-label="Close finder"
          onClick={onClose}
        >
          <X />
        </button>
      </div>
      <div
        className="progress"
        aria-label={`Step ${currentIndex + 1} of ${activeSteps.length}`}
      >
        {activeSteps.map((s, i) => (
          <button
            key={s.id}
            onClick={() => setStep(s.id)}
            aria-current={s.id === step ? "step" : undefined}
          >
            <span>{i < currentIndex ? <Check size={16} /> : i + 1}</span>
            <small>{s.label}</small>
          </button>
        ))}
      </div>
      <div className="finder-content">
        <h2 ref={question} tabIndex={-1}>
          {titles[step]}
        </h2>
        <p>{descriptions[step]}</p>
        {step === 0 && (
          <>
            <div className="choices cravings">
              {cravings.map((c) => {
                const media = cravingMedia[c];
                const d = dishes.find((d) => d.id === media.dishId);
                const chosen = answers.cravings.includes(c);
                return (
                  <button
                    key={c}
                    data-illustration-dish-id={d.id}
                    aria-label={c}
                    className={chosen ? "chosen" : ""}
                    aria-pressed={chosen}
                    onClick={() => setCraving(c)}
                  >
                    <FoodImage dish={d} />
                    <span>{c}</span>
                    <small className="craving-caption">{media.caption}</small>
                    {chosen && <Check className="choice-check" size={22} />}
                  </button>
                );
              })}
            </div>
            <button
              className={`surprise-choice ${answers.cravings.length ? "" : "chosen"}`}
              aria-pressed={!answers.cravings.length}
              onClick={() =>
                setAnswers((a) => ({ ...a, cravings: [], preferences: [] }))
              }
            >
              Surprise me <span>A few meals from different kitchens</span>
              {!answers.cravings.length && <Check size={20} />}
            </button>
          </>
        )}
        {step === 1 && (
          <div className="preference-groups">
            {groups.map((group) => (
              <fieldset key={group.id}>
                <legend>{group.label}</legend>
                <div className="choices preferences">
                  {group.values.map((value) => (
                    <button
                      key={value}
                      aria-pressed={answers.preferences.includes(value)}
                      className={
                        answers.preferences.includes(value) ? "chosen" : ""
                      }
                      onClick={() => setPreference(group, value)}
                    >
                      {value[0].toUpperCase() + value.slice(1)}
                      {answers.preferences.includes(value) && (
                        <Check size={18} />
                      )}
                    </button>
                  ))}
                  <button
                    aria-pressed={
                      !group.values.some((v) => answers.preferences.includes(v))
                    }
                    className={
                      !group.values.some((v) => answers.preferences.includes(v))
                        ? "chosen"
                        : ""
                    }
                    onClick={() => setPreference(group, null)}
                  >
                    No preference
                  </button>
                </div>
              </fieldset>
            ))}
          </div>
        )}
        {step === 2 && (
          <>
            <div className="choices budgets">
              {["", 25, 50, 75, 100, 150].map((v) => (
                <button
                  key={v}
                  aria-pressed={String(answers.budget) === String(v)}
                  className={
                    String(answers.budget) === String(v) ? "chosen" : ""
                  }
                  onClick={() => setAnswers((a) => ({ ...a, budget: v }))}
                >
                  {v ? (
                    <>
                      Up to <strong>AED {v}</strong>
                    </>
                  ) : (
                    <strong>Any budget</strong>
                  )}
                  {String(answers.budget) === String(v) && <Check size={18} />}
                </button>
              ))}
            </div>
            <label className="custom-budget">
              Or enter a maximum price
              <input
                aria-label="Custom maximum price per dish"
                type="number"
                min="0"
                step="1"
                value={answers.budget}
                placeholder="Any budget"
                onChange={(e) =>
                  setAnswers((a) => ({ ...a, budget: e.target.value }))
                }
              />
            </label>
            <p className="quiet">
              Per dish, before delivery fees. This is not a total meal budget.
            </p>
          </>
        )}
        {step === 3 && (
          <>
            <div className="location-choices">
              {[
                {
                  id: "all",
                  title: "All locations",
                  description: "Explore the whole portfolio",
                  Icon: Globe2,
                },
                {
                  id: "nearby",
                  title: "Near me",
                  description: position
                    ? "Reuse my location"
                    : "Use my current location",
                  Icon: LocateFixed,
                },
                {
                  id: "branch",
                  title: "Choose a branch",
                  description: "Pick a place you have in mind",
                  Icon: MapPin,
                },
              ].map(({ id, title, description, Icon }) => (
                <button
                  key={id}
                  aria-pressed={mode === id}
                  className={mode === id ? "chosen" : ""}
                  onClick={() => {
                    setAnswers((a) => ({
                      ...a,
                      locationMode: id,
                      branch: id === "branch" ? a.branch : "",
                    }));
                    if (id === "nearby") onLocate();
                  }}
                >
                  <Icon size={26} />
                  <span>
                    <strong>{title}</strong>
                    <small>{description}</small>
                  </span>
                  {mode === id && <Check size={20} />}
                </button>
              ))}
            </div>
            {mode === "branch" && (
              <fieldset className="branch-choices">
                <legend>Select a branch</legend>
                {branches.map((b) => (
                  <button
                    key={b.id}
                    aria-label={`${byId[b.restaurantId].name} ${b.area}`}
                    className={answers.branch === b.id ? "chosen" : ""}
                    aria-pressed={answers.branch === b.id}
                    onClick={() => setAnswers((a) => ({ ...a, branch: b.id }))}
                  >
                    <span>
                      {byId[b.restaurantId].name}
                      <small>{b.area}</small>
                    </span>
                    {answers.branch === b.id && <Check size={20} />}
                  </button>
                ))}
              </fieldset>
            )}
            {mode === "nearby" && (
              <div className="finder-geo-status">
                <p role="status">{geoStatus}</p>
                {!position && (
                  <button className="text-link" onClick={onLocate}>
                    Try location again
                  </button>
                )}
                <small>
                  Location stays in this session. Distances are approximate
                  straight-line distances.
                </small>
              </div>
            )}
            {mode === "branch" && answers.branch === "fruitmania-al-ain" && (
              <p className="availability-note">
                The supplied FruitMania menu is from Abu Dhabi. Al Ain menu
                availability is unconfirmed.
              </p>
            )}
          </>
        )}
      </div>
      <details className="finder-summary compact-summary">
        <summary>
          <span>
            {answers.cravings.join(" + ") || "Surprise me"} ·{" "}
            {answers.budget !== ""
              ? `Up to AED ${answers.budget}`
              : "Any budget"}
          </span>
          <span>Edit choices</span>
        </summary>
        <div className="summary-edit">
          {summary.map((s) => (
            <button
              key={s.id}
              aria-label={s.aria}
              onClick={() => setStep(s.id)}
            >
              {s.label}
            </button>
          ))}
          <button
            className="text-link"
            onClick={() => {
              setAnswers(emptyAnswers());
              setStep(0);
            }}
          >
            Start again
          </button>
        </div>
      </details>
      <div className="finder-actions">
        <button
          className="button secondary"
          onClick={() => (currentIndex ? move(-1) : onClose())}
        >
          <ArrowLeft size={18} />
          {currentIndex ? "Back" : "Close"}
        </button>
        {step < 3 && (
          <button className="text-link finder-skip" onClick={onResults}>
            See dishes now <ArrowRight size={16} />
          </button>
        )}
        <button
          className="button primary"
          disabled={step === 3 && mode === "branch" && !answers.branch}
          onClick={() => (step === 3 ? onResults() : move(1))}
        >
          {step === 3
            ? mode === "nearby" && !position
              ? "Show matches in all locations"
              : "Show my matches"
            : "Continue"}
          <ArrowRight size={18} />
        </button>
      </div>
    </dialog>
  );
}
