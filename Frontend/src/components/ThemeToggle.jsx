import { useContext } from "react";

import {
  ThemeContext
} from "../context/ThemeContext";

export default function ThemeToggle() {

  const {
    darkMode,
    toggleTheme
  } = useContext(ThemeContext);

  return (
    <button
      onClick={toggleTheme}
      className="
        px-4 py-2 rounded-lg
        bg-gray-200 dark:bg-gray-700
        text-black dark:text-white
      "
    >

      {darkMode
        ? "☀️ Light"
        : "🌙 Dark"
      }

    </button>
  );
}