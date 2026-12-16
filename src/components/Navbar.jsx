import { Link, useNavigate, useSearchParams } from "react-router";
import logo from "../assets/logo.png";
import smallLogo from "../assets/small_logo.png";

export default function Navbar() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const currentSearch = searchParams.get("q") ?? "";

  function handleSubmit(event) {
    event.preventDefault();
    const q = new FormData(event.currentTarget).get("q").trim();
    if (q) navigate(`/search?${new URLSearchParams({ q })}`);
  }

  return (
    <header className="navbar-top">
      <Link to="/" aria-label="YouTube Clone home">
        <picture>
          <source media="(max-width: 575px)" srcSet={smallLogo} />
          <img src={logo} alt="" height="40" />
        </picture>
      </Link>
      <form role="search" className="input-group" onSubmit={handleSubmit}>
        {/* The key fills the box again when you go back to an older search */}
        <input
          key={currentSearch}
          type="search"
          name="q"
          defaultValue={currentSearch}
          maxLength={100}
          className="form-control rounded-start-pill bg-black"
          placeholder="Search"
          aria-label="Search videos and channels"
        />
        <button
          type="submit"
          className="btn btn-secondary rounded-end-pill px-3"
          aria-label="Search"
        >
          <i className="bi bi-search" aria-hidden="true" />
        </button>
      </form>
    </header>
  );
}
