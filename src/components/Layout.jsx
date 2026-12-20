import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, ScrollRestoration, useLocation } from "react-router";
import { categories, getCategoryPath } from "../categories";
import { readSaved, save } from "../storage";
import Navbar from "./Navbar";

export default function Layout() {
  const [isWide, setIsWide] = useState(() => {
    const saved = readSaved("sidebar");
    return saved ? saved === "wide" : matchMedia("(min-width: 1200px)").matches;
  });
  const { pathname } = useLocation();
  const list = useRef(null);

  // On phones the categories are a row, and the chosen one may be out of sight
  useEffect(() => {
    const link = list.current.querySelector(".active");
    if (!link) return;
    list.current.scrollLeft =
      link.offsetLeft - (list.current.clientWidth - link.offsetWidth) / 2;
  }, [pathname]);

  function toggle() {
    save("sidebar", isWide ? "narrow" : "wide");
    setIsWide(!isWide);
  }

  return (
    <>
      <Navbar isWide={isWide} onToggle={toggle} />
      <div className={isWide ? "layout wide" : "layout"}>
        <nav className="categories" aria-label="Categories">
          <ul ref={list}>
            {categories.map(({ id, name, icon }) => (
              <li key={id}>
                <NavLink to={getCategoryPath(id)} end>
                  <i className={`bi ${icon}`} aria-hidden="true" />
                  {name}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="content">
          <main>
            <Outlet />
          </main>
          <footer className="footer">
            Unofficial practice project by{" "}
            <a href="https://mukesh-sharma.vercel.app/">Mukesh Sharma</a>. Not
            connected to YouTube or Google.
          </footer>
        </div>
      </div>
      <ScrollRestoration />
    </>
  );
}
