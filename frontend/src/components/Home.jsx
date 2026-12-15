import React, {
  useContext,
  useEffect,
  useState
} from "react";

import { Link } from "react-router-dom";

import axios from "axios";

import AppContext from "../Context/Context";

import unplugged from "../assets/unplugged.png";


const Home = ({ selectedCategory }) => {

  const {
    data,
    isError,
    addToCart,
    refreshData
  } = useContext(AppContext);


  const [products, setProducts] = useState([]);

  const API_BASE = import.meta.env.VITE_API_URL;


  // Fetch products

  useEffect(() => {

    refreshData();

  }, [refreshData]);


  // Fetch product images

  useEffect(() => {

    let isMounted = true;

    const fetchImagesAndUpdateProducts = async () => {

      if (!data || data.length === 0) {

        setProducts([]);

        return;

      }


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


              return {
                ...product,
                imageUrl
              };


            } catch (error) {

              console.error(
                "Error fetching image for product ID:",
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

        } else {

          updatedProducts.forEach((product) => {

            if (product.imageUrl) {
              URL.revokeObjectURL(product.imageUrl);
            }

          });

        }


      } catch (error) {

        console.error(
          "Error updating products:",
          error
        );

      }

    };


    fetchImagesAndUpdateProducts();


    return () => {

      isMounted = false;

    };

  }, [data, API_BASE]);


  // Cleanup image URLs

  useEffect(() => {

    return () => {

      products.forEach((product) => {

        if (product.imageUrl) {

          URL.revokeObjectURL(product.imageUrl);

        }

      });

    };

  }, [products]);


  // Filter products by category

  const filteredProducts = selectedCategory

    ? products.filter(
        (product) =>
          product.category === selectedCategory
      )

    : products;


  // Error handling

  if (isError) {

    return (

      <div
        className="text-center"
        style={{
          paddingTop: "150px"
        }}
      >

        <img
          src={unplugged}
          alt="Error"
          style={{
            width: "100px",
            height: "100px"
          }}
        />

        <h2>
          Unable to connect to server
        </h2>

      </div>

    );

  }


  return (

    <>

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

                      <span
                        style={{
                          color: "#777",
                          fontSize: "13px"
                        }}
                      >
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


                    {/* PRICE */}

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

    </>

  );

};


export default Home;
