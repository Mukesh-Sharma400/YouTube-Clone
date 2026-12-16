import { NavLink, Outlet, ScrollRestoration } from "react-router";
import { categories, getCategoryPath } from "../categories";
import Navbar from "./Navbar";

export default function Layout() {
  return (
    <>
      <Navbar />
      <div className="layout">
        <nav className="categories" aria-label="Categories">
          <ul>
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
        <main>
          <Outlet />
        </main>
      </div>
      <footer className="footer">
        Unofficial practice project by{" "}
        <a href="https://mukesh-sharma.netlify.app">Mukesh Sharma</a>. Not
        connected to YouTube or Google.
      </footer>
      <ScrollRestoration />
    </>
  );
}
