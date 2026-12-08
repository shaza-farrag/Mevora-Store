import { Link } from "react-router-dom";
import { ImageOff } from "lucide-react";
import { normalizeProduct } from "../../utils/normalize.js";

const money = new Intl.NumberFormat("en-EG", {
  style: "currency",
  currency: "EGP",
  maximumFractionDigits: 0,
});

function ProductCard({ product }) {
  const { id, name, price, image } = normalizeProduct(product);

  return (
    <Link
      to={`/product/${id}`}
      className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex aspect-square items-center justify-center overflow-hidden bg-slate-100 dark:bg-slate-800">
        {image ? (
          <img
            src={image}
            alt={name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <ImageOff className="text-slate-400" size={32} />
        )}
      </div>
      <div className="p-4">
        <h3 className="truncate font-semibold text-slate-900 dark:text-white">{name}</h3>
        {price !== null && (
          <p className="mt-1 font-bold text-indigo-600 dark:text-indigo-400">{money.format(price)}</p>
        )}
      </div>
    </Link>
  );
}

export default ProductCard;
