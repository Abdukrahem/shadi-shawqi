import React, { useEffect, useRef } from "react";
import {
  X,
  Plus,
  Check,
  ArrowUpRight,
  Scale,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import {
  useDiscovery,
  useDiscoveryActions,
  useDiscoverySelection,
} from "./DiscoveryContext";
import { FoodImage, Logo, priceLabel, dishTitle } from "./Portfolio";
import { byId as restaurants, branches } from "./data";

function useDialog(open) {
  const ref = useRef(null),
    focus = useRef(null);
  useEffect(() => {
    if (open) {
      focus.current = document.activeElement;
      ref.current.showModal();
      ref.current.querySelector("button")?.focus();
    } else if (ref.current?.open) {
      ref.current.close();
      if (
        focus.current?.isConnected &&
        focus.current !== document.body &&
        !focus.current.disabled &&
        focus.current.getClientRects().length
      )
        focus.current.focus();
      else {
        const target = [
          ...document.querySelectorAll(
            ".compare-toggle:not(:disabled),.nav-finder,.mobile-toggle,#main",
          ),
        ].find((el) => el.getClientRects().length);
        target?.focus();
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
  const trap = (e) => {
    if (e.key !== "Tab") return;
    const controls = [
      ...ref.current.querySelectorAll("button:not(:disabled),a[href],select"),
    ].filter((el) => el.getClientRects().length);
    const first = controls[0],
      last = controls.at(-1);
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first?.focus();
    }
  };
  return { ref, onKeyDown: trap };
}
export function CompareButton({ compact = false }) {
  const { selectedIds, setComparisonOpen } = useDiscoverySelection();
  return (
    <button
      className={`compare-toggle ${compact ? "compact" : ""}`}
      disabled={!selectedIds.length}
      aria-label={`Compare ${selectedIds.length} selected dishes`}
      onClick={() => setComparisonOpen(true)}
    >
      <Scale size={20} />
      <span>Compare</span>
      <strong>{selectedIds.length}</strong>
    </button>
  );
}
export function SelectDishButton({ dish }) {
  const { selectedIds, toggle } = useDiscoverySelection();
  const chosen = selectedIds.includes(dish.id);
  return (
    <button
      className={`select-dish ${chosen ? "chosen" : ""}`}
      aria-label={`${chosen ? "Remove" : "Add"} ${dishTitle(dish)} ${chosen ? "from" : "to"} comparison`}
      aria-pressed={chosen}
      onClick={() => toggle(dish.id)}
    >
      {chosen ? <Check size={17} /> : <Plus size={17} />}
      <span>{chosen ? "Selected" : "Compare"}</span>
    </button>
  );
}
export function ExploreDishButton({ dish, children, className = "" }) {
  const { setActiveDishId } = useDiscoveryActions();
  return (
    <button
      className={className}
      onClick={() => setActiveDishId(dish.id)}
      aria-label={`Explore ${dishTitle(dish)}`}
    >
      {children}
    </button>
  );
}
export default function DiscoveryPanels() {
  const {
    byId,
    selectedIds,
    toggle,
    comparisonOpen,
    setComparisonOpen,
    activeDishId,
    setActiveDishId,
    notice,
    clear,
  } = useDiscovery();
  const comparison = useDialog(comparisonOpen),
    detail = useDialog(Boolean(activeDishId));
  const dish = byId[activeDishId],
    restaurant = dish && restaurants[dish.restaurantId];
  return (
    <>
      <dialog
        {...comparison}
        className="discovery-dialog comparison-dialog"
        aria-label="Compare dishes"
        onCancel={() => setComparisonOpen(false)}
      >
        <div className="discovery-heading">
          <div>
            <p className="eyebrow">Your table, your choice</p>
            <h2>Which one wins?</h2>
          </div>
          <button
            className="icon-button"
            aria-label="Close comparison"
            onClick={() => setComparisonOpen(false)}
          >
            <X />
          </button>
        </div>
        <p>
          Compare up to three dishes. All prices are original prices per dish.
        </p>
        {notice.includes("up to") && (
          <p className="comparison-notice" role="status">
            {notice}
          </p>
        )}
        {selectedIds.length ? (
          <div className="comparison-grid">
            {selectedIds.map((id) => {
              const d = byId[id],
                r = restaurants[d.restaurantId];
              return (
                <article key={id}>
                  <div className="comparison-photo">
                    <FoodImage dish={d} />
                    <button
                      className="remove-compare icon-button"
                      aria-label={`Remove ${dishTitle(d)} from comparison`}
                      onClick={() => {
                        toggle(id);
                        requestAnimationFrame(() =>
                          comparison.ref.current
                            ?.querySelector("button")
                            ?.focus(),
                        );
                      }}
                    >
                      <X size={18} />
                    </button>
                  </div>
                  <p className="comparison-brand">
                    <Logo id={r.id} />
                    {r.name}
                  </p>
                  <h3>{dishTitle(d)}</h3>
                  <strong className="price">{priceLabel(d)}</strong>
                  <p className="comparison-category">{d.category}</p>
                  <p className="comparison-description">
                    {d.description || "More details in the restaurant menu."}
                  </p>
                  <div className="card-links">
                    <a href={r.menu} target="_blank" rel="noreferrer">
                      View menu <ArrowUpRight size={16} />
                    </a>
                    <a
                      href={`#locations/${r.id}`}
                      onClick={() => setComparisonOpen(false)}
                    >
                      Choose branch <ArrowUpRight size={16} />
                    </a>
                  </div>
                </article>
              );
            })}
            {selectedIds.length < 3 && (
              <button
                className="comparison-add"
                onClick={() => setComparisonOpen(false)}
              >
                <Plus size={28} />
                <span>Add another dish</span>
                <small>Choose Compare on any dish.</small>
              </button>
            )}
          </div>
        ) : (
          <div className="comparison-empty">
            <Scale size={36} />
            <p>Choose Compare on a dish to bring your options together.</p>
            <button
              className="button primary"
              onClick={() => setComparisonOpen(false)}
            >
              Explore dishes <ArrowRight size={18} />
            </button>
          </div>
        )}
        <div className="discovery-bottom">
          <button
            className="text-link"
            onClick={clear}
            disabled={!selectedIds.length}
          >
            Clear selection
          </button>
          <button
            className="button secondary"
            onClick={() => setComparisonOpen(false)}
          >
            <ArrowLeft size={17} /> Keep exploring
          </button>
        </div>
        <p className="price-note">
          Prices and availability may vary by branch or platform.
        </p>
      </dialog>
      <dialog
        {...detail}
        className="discovery-dialog dish-dialog"
        aria-label="Dish details"
        onCancel={() => setActiveDishId(null)}
      >
        {dish && (
          <>
            <button
              className="icon-button detail-close"
              aria-label="Close dish details"
              onClick={() => setActiveDishId(null)}
            >
              <X />
            </button>
            <div className="dish-dialog-photo">
              <FoodImage dish={dish} />
            </div>
            <div className="dish-dialog-copy">
              <p className="dish-restaurant">
                <Logo id={restaurant.id} />
                {restaurant.name}
              </p>
              <h2>{dishTitle(dish)}</h2>
              <strong className="price">{priceLabel(dish)}</strong>
              <p>
                {dish.description ||
                  "See the restaurant menu for more details."}
              </p>
              <div className="dish-dialog-actions">
                <SelectDishButton dish={dish} />
                <a
                  className="button primary"
                  href={restaurant.menu}
                  target="_blank"
                  rel="noreferrer"
                >
                  View menu <ArrowUpRight size={18} />
                </a>
                <a
                  className="text-link"
                  href={`#locations/${restaurant.id}`}
                  onClick={() => setActiveDishId(null)}
                >
                  Choose a branch <ArrowUpRight size={18} />
                </a>
              </div>
              {dish.branchIds?.length ? (
                <p className="price-note">
                  Menu listed for{" "}
                  {branches
                    .filter((b) => dish.branchIds.includes(b.id))
                    .map((b) => b.area)
                    .join(", ")}
                  . Prices may vary.
                </p>
              ) : (
                <p className="price-note">
                  Confirm availability with your branch. Delivery-menu price
                  shown.
                </p>
              )}
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
