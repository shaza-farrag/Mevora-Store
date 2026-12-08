import Header from "./header.jsx";
import Footer from "./footer.jsx";

/** Shared page shell: header on top, footer at the bottom. */
function Layout({ children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default Layout;
