import { Link, useMatch, useSearchParams } from "react-router-dom";
import { useContext, useEffect, useRef } from "react";
import { AuthContext } from "../contexts/AuthContext";
import { CartContext } from "../contexts/CartContext";
import Logout from "./Logout";

const Navigation = () => {
  const { cartQuantities } = useContext(CartContext);
  const { isAuth } = useContext(AuthContext);
  const accountMenu = useRef(null);
  const catalog = useMatch("/");
  const category = useMatch("/category/:categoryName");
  const [searchParams, setSearchParams] = useSearchParams();
  const showSearch = Boolean(catalog || category);

  useEffect(() => {
    const menu = accountMenu.current;
    if (!menu) return;

    const closeOnOutsideClick = (event) => {
      if (menu.open && !menu.contains(event.target)) {
        menu.open = false;
      }
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [isAuth]);

  const closeAccountMenuOnEscape = (event) => {
    const menu = event.currentTarget;
    if (event.key === "Escape" && menu.open) {
      menu.open = false;
      menu.querySelector("summary").focus();
    }
  };

  const updateSearch = (event) => {
    const query = event.target.value;
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("page");

    if (query) {
      nextParams.set("q", query);
    } else {
      nextParams.delete("q");
    }

    setSearchParams(nextParams, { replace: true });
  };

  return (
    <div className={`mx-auto grid w-full max-w-screen-2xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-4 border-b border-slate-200 bg-white px-4 py-4 text-slate-950 sm:px-8 ${
      showSearch ? "md:grid-cols-[1fr_minmax(0,32rem)_1fr]" : ""
    }`}>
      <div className="col-start-1 row-start-1 min-w-0">
        <Link to={"/"} className="inline-flex items-center gap-2 text-lg font-bold tracking-tight sm:text-3xl">
          <svg aria-hidden="true" className="h-7 w-7 shrink-0 text-blue-600 sm:h-9 sm:w-9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <rect x="5" y="5" width="14" height="14" rx="2" />
            <rect x="10" y="10" width="4" height="4" rx="1" />
            <path d="M9 2v3m6-3v3m-6 14v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3" />
          </svg>
          Tech Shop
        </Link>
      </div>
      {showSearch && (
        <div role="search" className="relative col-span-2 row-start-2 md:col-span-1 md:col-start-2 md:row-start-1">
          <svg aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m16 16 4 4" />
          </svg>
          <input
            type="search"
            aria-label="Search products"
            placeholder="Search products…"
            value={searchParams.get("q") ?? ""}
            onChange={updateSearch}
            className="w-full rounded-xl bg-slate-100 py-3 pl-12 pr-4 text-slate-950 placeholder:text-slate-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
          />
        </div>
      )}
      <div className={`col-start-2 row-start-1 flex items-center justify-self-end gap-1 sm:gap-3 ${
        showSearch ? "md:col-start-3" : ""
      }`}>
        <Link to={"/orders"} aria-label="Orders" title="Orders" className="btn btn-ghost btn-sm btn-square border-slate-300 bg-white sm:btn-md">
          <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M7 2h7l5 5v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" />
            <path d="M14 2v4a1 1 0 0 0 1 1h4M9 11h6m-6 4h6m-6 4h6" />
          </svg>
        </Link>
        <Link to={"/cart"} aria-label={cartQuantities ? `Cart (${cartQuantities})` : "Cart"} className="btn btn-ghost btn-sm btn-square border-slate-300 bg-white sm:btn-md">
          <div className="indicator">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            {cartQuantities != 0 && (
              <span className="badge badge-sm indicator-item min-w-5 border-blue-600 bg-blue-600 px-1 font-semibold text-white">
                {cartQuantities}
              </span>
            )}
          </div>
        </Link>
        {isAuth && (
          <details ref={accountMenu} onKeyDown={closeAccountMenuOnEscape} className="relative">
            <summary
              aria-label="Account"
              className="btn btn-circle btn-ghost btn-sm list-none border-transparent bg-blue-100 text-blue-600 hover:border-transparent hover:bg-blue-200 focus-visible:outline-blue-600 sm:btn-md [&::-webkit-details-marker]:hidden"
            >
              <svg aria-hidden="true" className="h-5 w-5 sm:h-6 sm:w-6" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="12" cy="6.5" r="4" />
                <path d="M12 12a8 8 0 0 0-8 8 1 1 0 0 0 1 1h14a1 1 0 0 0 1-1 8 8 0 0 0-8-8Z" />
              </svg>
            </summary>
            <div className="absolute right-0 top-full z-30 mt-2 w-36 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
              <Logout />
            </div>
          </details>
        )}
      </div>
    </div>
  );
};

export default Navigation;
