import React, { useEffect, useState } from "react";
import axios from "axios";

const Navbar = ({ onSelectCategory, onSearch }) => {

  const getInitialTheme = () => {
    const storedTheme = localStorage.getItem("theme");

    return storedTheme || "light-theme";
  };

  const [selectedCategory, setSelectedCategory] = useState("");

  const [theme, setTheme] = useState(getInitialTheme());

  const [input, setInput] = useState("");

  const [searchResults, setSearchResults] = useState([]);

  const [noResults, setNoResults] = useState(false);

  const [showSearchResults, setShowSearchResults] = useState(false);

  const API_BASE = import.meta.env.VITE_API_URL;


  // Fetch products

  useEffect(() => {

    fetchData();

  }, []);


  const fetchData = async () => {

    try {

      const response = await axios.get(
        `${API_BASE}/api/products`
      );

      setSearchResults(response.data);

    } catch (error) {

      console.error("Error fetching data:", error);

    }

  };


  // Search products

  const handleChange = async (value) => {

    setInput(value);

    if (onSearch) {
      onSearch(value);
    }

    if (value.trim().length >= 1) {

      setShowSearchResults(true);

      try {

        const response = await axios.get(
          `${API_BASE}/api/product/search?keyword=${encodeURIComponent(value)}`
        );

        setSearchResults(response.data);

        setNoResults(response.data.length === 0);

      } catch (error) {

        console.error("Error searching:", error);

        setSearchResults([]);

        setNoResults(true);

      }

    } else {

      setShowSearchResults(false);

      setSearchResults([]);

      setNoResults(false);

    }

  };


  // Category selection

  const handleCategorySelect = (category) => {

    setSelectedCategory(category);

    onSelectCategory(category);

  };


  // Theme toggle

  const toggleTheme = () => {

    const newTheme =
      theme === "dark-theme"
        ? "light-theme"
        : "dark-theme";

    setTheme(newTheme);

    localStorage.setItem("theme", newTheme);

  };


  // Apply theme

  useEffect(() => {

    document.body.classList.remove(
      "light-theme",
      "dark-theme"
    );

    document.body.classList.add(theme);

  }, [theme]);


  // Categories

  const categories = [
    "Laptop",
    "Headphone",
    "Mobile",
    "Electronics",
    "Toys",
    "Fashion",
  ];


  return (

    <header>

      <nav className="navbar">

        <div className="navbar-container">


          {/* LEFT SIDE */}

          <div className="navbar-left">

            <ul className="navbar-nav">


              {/* HOME */}

              <li className="nav-item">

                <a
                  className="nav-link active"
                  href="/"
                >
                  Home
                </a>

              </li>


              {/* ADD PRODUCT */}

              <li className="nav-item">

                <a
                  className="nav-link"
                  href="/add_product"
                >
                  Add Product
                </a>

              </li>


              {/* CATEGORIES */}

              <li className="nav-item dropdown">

                <a
                  className="nav-link dropdown-toggle"
                  href="/"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  Categories
                </a>


                <ul className="dropdown-menu">

                  {categories.map((category) => (

                    <li key={category}>

                      <button
                        className="dropdown-item"
                        onClick={() =>
                          handleCategorySelect(category)
                        }
                      >
                        {category}
                      </button>

                    </li>

                  ))}

                </ul>

              </li>

            </ul>

          </div>



          {/* RIGHT SIDE */}

          <div className="navbar-right">


            {/* SEARCH */}

            <div className="navbar-search">

              <input
                type="search"
                placeholder="Search"
                aria-label="Search"
                value={input}

                onChange={(e) =>
                  handleChange(e.target.value)
                }

                onFocus={() => {

                  if (input.length > 0) {
                    setShowSearchResults(true);
                  }

                }}

                onBlur={() => {

                  setTimeout(() => {
                    setShowSearchResults(false);
                  }, 200);

                }}

              />


              {/* SEARCH RESULTS */}

              {showSearchResults && (

                <ul className="search-results">

                  {searchResults.length > 0 ? (

                    searchResults.map((result) => (

                      <li key={result.id}>

                        <a
                          href={`/product/${result.id}`}
                          className="search-result-link"
                        >

                          {result.name}

                        </a>

                      </li>

                    ))

                  ) : (

                    noResults && (

                      <li className="no-results-message">

                        No Product with such Name

                      </li>

                    )

                  )}

                </ul>

              )}

            </div>



            {/* CART */}

            <a
              href="/cart"
              className="cart-link"
            >

              <i className="bi bi-cart"></i>

              Cart

            </a>



            {/* THEME TOGGLE */}

            <button
              className="theme-btn"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              title="Toggle theme"
            >

              {theme === "dark-theme" ? (

                <i className="bi bi-moon-fill"></i>

              ) : (

                <i className="bi bi-sun-fill"></i>

              )}

            </button>


          </div>

        </div>

      </nav>

    </header>

  );

};

export default Navbar;
