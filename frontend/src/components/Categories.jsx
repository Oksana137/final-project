import { useEffect, useState } from "react";
import { fetchCategories } from "../units/network";
import { NavLink } from "react-router-dom";

const Categories = () => {
  const [categories, setCategories] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchCategories({
      signal: controller.signal,
    })
      .then((data) => setCategories(data))
      .catch((error) =>
        console.error("Error fetching categories:", error.message)
      );

    return () => {
      controller.abort();
    };
  }, []);

  const tabClassName = ({ isActive }) =>
    `shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold sm:text-base ${
      isActive ? "bg-slate-950 text-white" : "text-slate-950 hover:bg-slate-100"
    }`;

  return (
    <nav aria-label="Product categories" className="flex items-center justify-start gap-2 overflow-x-auto border-b border-slate-200 py-3 sm:gap-4">
      <NavLink to="/" end className={tabClassName}>All Products</NavLink>
      {categories &&
        categories.map((category) => (
          <NavLink key={category.id} to={`/category/${category.id}`} className={tabClassName}>
            {category.name}
          </NavLink>
        ))}
    </nav>
  );
};

export default Categories;
