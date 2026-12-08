import { Link } from "react-router-dom";
import { Globe, Heart, MessageCircle, Zap } from "lucide-react";

const QUICK_LINKS = [
  { to: "/shop", label: "Shop" },
  { to: "/my-orders", label: "My Orders" },
  { to: "/wishlist", label: "Wishlist" },
  { to: "/profile", label: "Profile" },
];

const SOCIALS = [
  { icon: Globe, label: "Website" },
  { icon: MessageCircle, label: "Chat" },
  { icon: Heart, label: "Favorites" },
];

function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[2fr_1fr_1fr]">
          <div>
            <Link to="/" className="inline-flex items-center gap-2 text-xl font-bold text-indigo-600 dark:text-indigo-400">
              <Zap size={22} />
              Mevora Store
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Shop the future, delivered today. Premium products at the best prices with fast delivery across Egypt.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white">Quick Links</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {QUICK_LINKS.map((l) => (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    className="text-slate-500 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-300"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white">Follow Us</h3>
            <div className="mt-4 flex gap-3">
              {SOCIALS.map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  onClick={(e) => e.preventDefault()}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-indigo-600 hover:text-white dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-indigo-600"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 pt-6 text-center text-sm text-slate-400 dark:border-slate-800 dark:text-slate-500">
          © {new Date().getFullYear()} Mevora Store. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

export default Footer;
