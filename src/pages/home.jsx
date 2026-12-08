import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CreditCard, Mail, ShoppingBag, Sparkles, Truck, ShieldCheck, RotateCcw, Headphones } from "lucide-react";
import { toast } from "react-toastify";
import Layout from "../components/layout/Layout.jsx";
import ProductCard from "../components/home/ProductCard.jsx";
import { GetProducts } from "../api/products.api.jsx";
import { toProducts } from "../utils/normalize.js";

const PERKS = [
  { icon: Truck, title: "Fast Delivery", text: "Across Egypt" },
  { icon: ShieldCheck, title: "Secure Payment", text: "100% protected" },
  { icon: RotateCcw, title: "Easy Returns", text: "Hassle-free" },
  { icon: Headphones, title: "24/7 Support", text: "Always here" },
];

const STEPS = [
  { icon: ShoppingBag, title: "Browse Products", text: "Explore our wide range of premium products" },
  { icon: CreditCard, title: "Add to Cart", text: "Select your favorites and add them to your cart" },
  { icon: Truck, title: "Order & Receive", text: "Place your order and get it delivered to your doorstep" },
];

function Home() {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | done | error
  const [email, setEmail] = useState("");

  useEffect(() => {
    let active = true;
    GetProducts({ limit: 8 })
      .then((res) => {
        if (!active) return;
        setProducts(toProducts(res?.data).slice(0, 8));
        setStatus("done");
      })
      .catch(() => active && setStatus("error"));
    return () => {
      active = false;
    };
  }, []);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success("Thanks for subscribing!");
    setEmail("");
  };

  return (
    <Layout>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-900 via-indigo-700 to-indigo-600 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-96 w-96 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-20 sm:px-6 md:py-28 lg:grid-cols-2 lg:px-8">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-indigo-100">
              <Sparkles size={16} /> Premium Shopping Experience
            </p>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Shop the future, <br /> delivered today
            </h1>
            <p className="mt-6 max-w-lg text-lg text-indigo-100">
              Discover premium products at unbeatable prices. Fast delivery, easy returns, and exceptional quality.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 font-semibold text-indigo-700 shadow transition hover:bg-indigo-50"
              >
                Shop Now <ArrowRight size={16} />
              </Link>
              <a
                href="#featured"
                className="inline-flex items-center rounded-lg border border-white/30 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
              >
                View Categories
              </a>
            </div>
          </div>

          {/* Decorative perks card */}
          <div className="hidden lg:block">
            <div className="ml-auto grid max-w-md grid-cols-2 gap-4">
              {PERKS.map(({ icon: Icon, title, text }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur transition hover:bg-white/15"
                >
                  <Icon size={24} className="text-cyan-300" />
                  <p className="mt-3 font-semibold">{title}</p>
                  <p className="text-sm text-indigo-100">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured products */}
      <section id="featured" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">Featured Products</h2>
            <p className="mt-1 text-slate-500 dark:text-slate-400">Hand-picked just for you</p>
          </div>
          <Link
            to="/shop"
            className="hidden items-center gap-1 text-sm font-semibold text-indigo-600 hover:underline sm:inline-flex dark:text-indigo-400"
          >
            View all <ArrowRight size={14} />
          </Link>
        </div>

        {status === "loading" && (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                <div className="aspect-square bg-slate-200 dark:bg-slate-800" />
                <div className="space-y-2 p-4">
                  <div className="h-4 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-4 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
                </div>
              </div>
            ))}
          </div>
        )}

        {status === "done" && products.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {products.map((p, i) => (
              <ProductCard key={p._id ?? p.id ?? i} product={p} />
            ))}
          </div>
        )}

        {(status === "error" || (status === "done" && products.length === 0)) && (
          <p className="rounded-2xl border border-dashed border-slate-300 py-12 text-center text-slate-500 dark:border-slate-700 dark:text-slate-400">
            {status === "error" ? "Couldn't load products right now." : "No products yet. Check back soon!"}
          </p>
        )}
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">How It Works</h2>
        <div className="mt-12 grid gap-10 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                <Icon size={24} />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
              <p className="mt-2 max-w-[240px] text-sm text-slate-500 dark:text-slate-400">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-gradient-to-br from-indigo-700 to-indigo-600 px-6 py-14 text-center text-white shadow-lg">
          <Mail size={32} className="mx-auto" />
          <h2 className="mt-4 text-3xl font-bold">Stay Updated</h2>
          <p className="mx-auto mt-3 max-w-md text-indigo-100">
            Subscribe to our newsletter and get exclusive deals and new arrivals first.
          </p>
          <form onSubmit={handleSubscribe} className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="h-12 flex-1 rounded-lg border border-white/25 bg-white/15 px-4 text-white outline-none placeholder:text-indigo-200 focus:border-white/60"
            />
            <button
              type="submit"
              className="h-12 rounded-lg bg-white px-6 font-semibold text-indigo-700 transition hover:bg-indigo-50"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </Layout>
  );
}

export default Home;
