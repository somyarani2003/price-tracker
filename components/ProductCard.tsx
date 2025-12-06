import { Product } from "@/types";
import Link from "next/link";
import React from "react";
import Image from "next/image";

interface Props {
  product: Product;
}

const ProductCard = ({ product }: Props) => {
  return (
    <Link
      href={`/products/${product._id}`}
      className="w-full max-w-sm flex flex-col gap-4 p-4 rounded-xl shadow-md bg-white hover:shadow-lg transition"
    >
      <div className="w-full flex justify-center items-center">
        <Image
          src={product.image || "/assets/images/placeholder.svg"}
          alt={product.title || "Product Image"}
          width={200}
          height={200}
          className="object-contain"
          unoptimized
        />
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="font-semibold text-lg line-clamp-2">{product.title}</h3>

        <div className="flex justify-between items-center">
          <p className="text-black/50 text-sm capitalize">
            {product.category || "Unknown Category"}
          </p>

          <p className="text-black text-lg font-bold">
            <span>{product.currency}</span>{" "}
            <span>{product.currentPrice?.toLocaleString()}</span>
          </p>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
