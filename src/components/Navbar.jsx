import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import smallLogo from "../assets/small_logo.png";
import { readSaved, save } from "../storage";

function ThemeButton() {
  const [theme, setTheme] = useState(
    () =>
      readSaved("theme") ??
      (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark")
  );
  const other = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      className="round-button"
      aria-label={`Use the ${other} theme`}
      title={`Use the ${other} theme`}
      onClick={() => {
        document.documentElement.style.colorScheme = other;
        save("theme", other);
        setTheme(other);
      }}
    >
      <i
        className={`bi ${other === "light" ? "bi-sun" : "bi-moon"}`}
        aria-hidden="true"
      />
    </button>
  );
}

export default function Navbar({ isWide, onToggle }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const currentSearch = searchParams.get("q") ?? "";

  function handleSubmit(event) {
    event.preventDefault();
    const q = new FormData(event.currentTarget).get("q").trim();
    if (q) navigate(`/search?${new URLSearchParams({ q })}`);
  }

  return (
    <header className="navbar">
      <button
        type="button"
        className="round-button menu-button"
        aria-label="Wide sidebar"
        aria-pressed={isWide}
        onClick={onToggle}
      >
        <i className="bi bi-list" aria-hidden="true" />
      </button>
      <Link to="/" className="logo" aria-label="YouTube Clone home">
        <img src={smallLogo} alt="" width="36" height="36" />
        <span>YouTube Clone</span>
      </Link>
      <form role="search" onSubmit={handleSubmit}>
        {/* The key fills the box again when you go back to an older search */}
        <input
          key={currentSearch}
          type="search"
          name="q"
          defaultValue={currentSearch}
          maxLength={100}
          placeholder="Search"
          aria-label="Search videos and channels"
        />
        <button type="submit" aria-label="Search">
          <i className="bi bi-search" aria-hidden="true" />
        </button>
      </form>
      <ThemeButton />
    </header>
  );
}
