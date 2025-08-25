import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";

const ProductDetails = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);

  useEffect(() => {
    axios
      .get(`http://localhost:8080/products/${id}`)
      .then((res) => setProduct(res.data))
      .catch((err) => console.error(err));
  }, [id]);

  if (!product) {
    return <p className="text-center mt-10">Loading...</p>;
  }

  const inStock = product.quantity > 0;

  return (
    <div className="container mx-auto p-4">
        <button className="bg-amber-500 text-white flex text-center content-center rounded-md h-7 px-2">
            <Link to="/" className=" mb-4">
                back
            </Link>
        </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-3">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-96 object-cover rounded"
        />

        <div>
          <h1 className="text-2xl font-bold">{product.name}</h1>
          <p className="text-gray-500">{product.brand}</p>
          <p className="mt-2 text-sm text-gray-400">{product.category}</p>
          <p className="mt-4">{product.description}</p>
          <p className="text-yellow-500 mt-2">⭐ {product.rating || "N/A"}</p>
          <p className="text-xl font-bold mt-4">₹{product.price}</p>
          <p className={`mt-2 ${inStock ? "text-green-500" : "text-red-500"}`}>
            {inStock ? "Available in Stock" : "Out of Stock"}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
