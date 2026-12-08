import { Outlet } from "react-router-dom";
import Header from "./header.jsx";
import Footer from "./footer.jsx";

function Layout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100">
      <Header />
      <main className="flex-1 flex flex-col">
        {children ?? <Outlet />}
      </main>
      <Footer />
    </div>
  );
}

export default Layout;