import { useNavigate, useParams } from "react-router-dom";
import { useContext, useEffect, useState } from "react";
import AppContext from "../Context/Context";
import axios from "../axios";

const Product = () => {

  const { id } = useParams();

  const {
    addToCart,
    removeFromCart,
    refreshData
  } = useContext(AppContext);

  const [product, setProduct] = useState(null);
  const [imageUrl, setImageUrl] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  const navigate = useNavigate();

  const API_BASE = import.meta.env.VITE_API_URL;


  // FETCH PRODUCT

  useEffect(() => {

    let isMounted = true;
    let objectUrl = null;

    const fetchProduct = async () => {

      setIsLoading(true);
      setIsError(false);
      setProduct(null);
      setImageUrl("");

      try {

        const response = await axios.get(
          `${API_BASE}/api/product/${id}`
        );

        if (!isMounted) return;

        setProduct(response.data);

        if (response.data.imageName) {

          const imageResponse = await axios.get(
            `${API_BASE}/api/product/${id}/image`,
            {
              responseType: "blob"
            }
          );

          objectUrl = URL.createObjectURL(
            imageResponse.data
          );

          if (isMounted) {
            setImageUrl(objectUrl);
          }

        }

      } catch (error) {

        console.error("Error fetching product:", error);

        if (isMounted) {
          setIsError(true);
        }

      } finally {

        if (isMounted) {
          setIsLoading(false);
        }

      }

    };

    fetchProduct();

    return () => {

      isMounted = false;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }

    };

  }, [id, API_BASE]);


  // DELETE PRODUCT

  const deleteProduct = async () => {

    try {

      await axios.delete(
        `${API_BASE}/api/product/${id}`
      );

      removeFromCart(id);

      alert("Product deleted successfully");

      await refreshData();

      navigate("/");

    } catch (error) {

      console.error("Error deleting product:", error);

    }

  };


  // UPDATE PRODUCT

  const handleEditClick = () => {

    navigate(`/product/update/${id}`);

  };


  // ADD TO CART

  const handleAddToCart = () => {

    if (!product.productAvailable) {
      return;
    }

    addToCart(product);

    alert("Product added to cart");

  };


  // LOADING ANIMATION

  if (isLoading) {

    return (

      <div className="loading-container">

        <div className="loader"></div>

        <p>Loading product...</p>

      </div>

    );

  }


  // SERVER ERROR ANIMATION

  if (isError || !product) {

    return (

      <div className="error-container">

        <div className="error-animation">

          <i className="bi bi-wifi-off"></i>

        </div>

        <h2>
          Unable to connect to server
        </h2>

        <p>
          Unable to load product.
          Please check your connection and try again.
        </p>

        <button
          className="btn btn-primary"
          onClick={() => navigate("/")}
        >
          Go Home
        </button>

      </div>

    );

  }


  return (

    <div
      className="containers"
      style={{
        display: "flex"
      }}
    >

      {/* PRODUCT IMAGE */}

      <img
        className="left-column-img"
        src={imageUrl}
        alt={product.imageName || product.name}
        style={{
          width: "50%",
          height: "auto",
          objectFit: "contain"
        }}
      />


      {/* PRODUCT DETAILS */}

      <div
        className="right-column"
        style={{
          width: "50%"
        }}
      >

        <div className="product-description">

          <div
            style={{
              display: "flex",
              justifyContent: "space-between"
            }}
          >

            <span
              style={{
                fontSize: "1.2rem",
                fontWeight: "lighter"
              }}
            >
              {product.category}
            </span>

            <div className="release-date">

              <h6>
                Listed : {" "}

                <span>
                  <i>
                    {new Date(
                      product.releaseDate
                    ).toLocaleDateString()}
                  </i>
                </span>
              </h6>

            </div>

          </div>


          <h1
            style={{
              fontSize: "2rem",
              marginBottom: "0.5rem",
              textTransform: "capitalize",
              letterSpacing: "1px"
            }}
          >
            {product.name}
          </h1>


          <i style={{ marginBottom: "3rem" }}>
            {product.brand}
          </i>


          <p
            style={{
              fontWeight: "bold",
              fontSize: "1rem",
              margin: "10px 0 0"
            }}
          >
            PRODUCT DESCRIPTION :
          </p>


          <p style={{ marginBottom: "1rem" }}>
            {product.description}
          </p>

        </div>


        {/* PRODUCT PRICE */}

        <div className="product-price">

          <span
            style={{
              fontSize: "2rem",
              fontWeight: "bold"
            }}
          >
            {"₹" + product.price}
          </span>


          <button
            className={`cart-btn ${
              !product.productAvailable
                ? "disabled-btn"
                : ""
            }`}
            onClick={handleAddToCart}
            disabled={!product.productAvailable}
            style={{
              padding: "1rem 2rem",
              fontSize: "1rem",
              backgroundColor: "#007bff",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: product.productAvailable
                ? "pointer"
                : "not-allowed",
              marginBottom: "1rem"
            }}
          >

            {product.productAvailable
              ? "Add to cart"
              : "Out of Stock"}

          </button>


          <h6 style={{ marginBottom: "1rem" }}>

            Stock Available : {" "}

            <i
              style={{
                color: "green",
                fontWeight: "bold"
              }}
            >
              {product.stockQuantity}
            </i>

          </h6>

        </div>


        {/* UPDATE AND DELETE */}

        <div
          className="update-button"
          style={{
            display: "flex",
            gap: "1rem"
          }}
        >

          <button
            className="btn btn-primary"
            type="button"
            onClick={handleEditClick}
          >
            Update
          </button>


          <button
            className="btn btn-danger"
            type="button"
            onClick={deleteProduct}
          >
            Delete
          </button>

        </div>

      </div>

    </div>

  );

};

export default Product;
