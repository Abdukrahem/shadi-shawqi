import { useEffect } from "react";

// Keyboard navigation stays immediate; pointer feedback can use short motion.
export default function useInputMethod() {
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.inputMethod = "pointer";
    const keyboard = (event) => {
      if (
        [
          "Tab",
          "Enter",
          " ",
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
          "Home",
          "End",
          "Escape",
        ].includes(event.key) &&
        root.dataset.inputMethod !== "keyboard"
      )
        root.dataset.inputMethod = "keyboard";
    };
    const pointer = () => {
      if (root.dataset.inputMethod !== "pointer")
        root.dataset.inputMethod = "pointer";
    };
    document.addEventListener("keydown", keyboard, true);
    document.addEventListener("pointerdown", pointer, true);
    return () => {
      document.removeEventListener("keydown", keyboard, true);
      document.removeEventListener("pointerdown", pointer, true);
      delete root.dataset.inputMethod;
    };
  }, []);
}
