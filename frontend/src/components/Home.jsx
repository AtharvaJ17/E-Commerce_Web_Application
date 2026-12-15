import React, {
  useContext,
  useEffect,
  useState
} from "react";

import { Link } from "react-router-dom";
import axios from "axios";
import AppContext from "../Context/Context";

const Home = ({ selectedCategory }) => {

  const {
    data,
    isError,
    addToCart,
    refreshData
  } = useContext(AppContext);

  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isImageLoading, setIsImageLoading] = useState(false);

  const API_BASE = import.meta.env.VITE_API_URL;


  // FETCH PRODUCTS

  useEffect(() => {

    let isMounted = true;

    const fetchProducts = async () => {

      setIsLoading(true);

      try {

        await refreshData();

      } catch (error) {

        console.error("Error fetching products:", error);

      } finally {

        if (isMounted) {
          setIsLoading(false);
        }

      }

    };

    fetchProducts();

    return () => {
      isMounted = false;
    };

  }, [refreshData]);


  // FETCH PRODUCT IMAGES

  useEffect(() => {

    let isMounted = true;
    const imageUrls = [];

    const fetchImages = async () => {

      if (!data || data.length === 0) {

        setProducts([]);
        setIsImageLoading(false);

        return;

      }

      setIsImageLoading(true);

      try {

        const updatedProducts = await Promise.all(

          data.map(async (product) => {

            try {

              const response = await axios.get(
                `${API_BASE}/api/product/${product.id}/image`,
                {
                  responseType: "blob"
                }
              );

              const imageUrl = URL.createObjectURL(
                response.data
              );

              imageUrls.push(imageUrl);

              return {
                ...product,
                imageUrl
              };

            } catch (error) {

              console.error(
                "Error fetching image:",
                product.id,
                error
              );

              return {
                ...product,
                imageUrl: null
              };

            }

          })

        );

        if (isMounted) {
          setProducts(updatedProducts);
        }

      } catch (error) {

        console.error("Error updating products:", error);

      } finally {

        if (isMounted) {
          setIsImageLoading(false);
        }

      }

    };

    fetchImages();

    return () => {

      isMounted = false;

      imageUrls.forEach((url) => {
        URL.revokeObjectURL(url);
      });

    };

  }, [data, API_BASE]);


  // CATEGORY FILTERING

  const filteredProducts = selectedCategory
    ? products.filter(
        (product) =>
          product.category === selectedCategory
      )
    : products;


  // ANIMATED SERVER ERROR

  if (isError) {

    return (

      <div className="error-container">

        <div className="error-animation">

          <i className="bi bi-wifi-off"></i>

        </div>

        <h2>
          Unable to connect to server
        </h2>

        <p>
          The server is currently unavailable.
          Please check your connection and try again.
        </p>

      </div>

    );

  }


  // LOADING ANIMATION

  if (isLoading || isImageLoading) {

    return (

      <div className="loading-container">

        <div className="loader"></div>

        <p>Loading products...</p>

      </div>

    );

  }


  return (

    <div className="grid">

      {filteredProducts.length === 0 ? (

        <h2
          className="text-center"
          style={{
            gridColumn: "1 / -1",
            textAlign: "center",
            padding: "30px"
          }}
        >
          No Products Available
        </h2>

      ) : (

        filteredProducts.map((product) => {

          const {
            id,
            brand,
            name,
            price,
            stockQuantity,
            imageUrl
          } = product;

          const isAvailable = stockQuantity > 0;

          return (

            <div
              className="home-product-card"
              key={id}
            >

              {/* PRODUCT IMAGE */}

              <Link
                to={`/product/${id}`}
                style={{
                  textDecoration: "none",
                  color: "inherit"
                }}
              >

                <div className="product-image-container">

                  {imageUrl ? (

                    <img
                      src={imageUrl}
                      alt={name}
                    />

                  ) : (

                    <span className="image-unavailable">
                      Image unavailable
                    </span>

                  )}

                </div>


                {/* PRODUCT DETAILS */}

                <div className="card-body">

                  <div>

                    <h5 className="card-title">
                      {name.toUpperCase()}
                    </h5>

                    <i className="card-brand">
                      {"~ " + brand}
                    </i>

                  </div>

                  <hr className="hr-line" />

                  <div className="home-cart-price">

                    <h5 className="card-text">

                      <i className="bi bi-currency-rupee"></i>

                      {price}

                    </h5>

                  </div>

                </div>

              </Link>


              {/* ADD TO CART */}

              <button
                className="btn-hover color-9"
                style={{
                  width: "100%",
                  margin: "auto 0 0",
                  flexShrink: 0
                }}
                onClick={() => {

                  if (!isAvailable) {

                    alert("Out of stock");
                    return;

                  }

                  addToCart(product);

                }}
              >

                {isAvailable
                  ? "Add to Cart"
                  : "Out of Stock"}

              </button>

            </div>

          );

        })

      )}

    </div>

  );

};

export default Home;
