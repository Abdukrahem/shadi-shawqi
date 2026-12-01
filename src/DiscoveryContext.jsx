import React, {
  createContext,
  useContext,
  useMemo,
  useState,
  useCallback,
} from "react";
const DiscoveryContext = createContext(null);
const DiscoveryActions = createContext(null);
const DiscoverySelection = createContext(null);
export function DiscoveryProvider({ dishes, children }) {
  const [selectedIds, setSelectedIds] = useState([]),
    [comparisonOpen, setComparisonOpen] = useState(false),
    [activeDishId, setActiveDishId] = useState(null),
    [notice, setNotice] = useState("");
  const byId = useMemo(
    () => Object.fromEntries(dishes.map((d) => [d.id, d])),
    [dishes],
  );
  const toggle = useCallback(
    (id) => {
      if (selectedIds.includes(id)) {
        setSelectedIds((ids) => ids.filter((v) => v !== id));
        setNotice("Dish removed from comparison.");
      } else if (selectedIds.length < 3) {
        setSelectedIds((ids) => [...ids, id]);
        setNotice(
          `${selectedIds.length + 1} of 3 dishes selected for comparison.`,
        );
      } else {
        setNotice("Compare up to 3 dishes. Remove one to add another.");
        setActiveDishId(null);
        setComparisonOpen(true);
      }
    },
    [selectedIds],
  );
  const actions = useMemo(() => ({ setActiveDishId, setComparisonOpen }), []);
  const selection = useMemo(
    () => ({ selectedIds, toggle, setComparisonOpen }),
    [selectedIds, toggle],
  );
  return (
    <DiscoveryActions.Provider value={actions}>
      <DiscoverySelection.Provider value={selection}>
        <DiscoveryContext.Provider
          value={{
            dishes,
            byId,
            selectedIds,
            toggle,
            comparisonOpen,
            setComparisonOpen,
            activeDishId,
            setActiveDishId,
            notice,
            setNotice,
            clear: () => {
              setSelectedIds([]);
              setNotice("Comparison cleared.");
            },
          }}
        >
          {children}
          <p className="sr-only" role="status">
            {notice}
          </p>
        </DiscoveryContext.Provider>
      </DiscoverySelection.Provider>
    </DiscoveryActions.Provider>
  );
}
export const useDiscovery = () => useContext(DiscoveryContext);

export const useDiscoveryActions = () => useContext(DiscoveryActions);
export const useDiscoverySelection = () => useContext(DiscoverySelection);
