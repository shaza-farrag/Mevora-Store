import { RouterProvider } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";
import router from "./routes/AppRouter";
import { useTheme } from "./context/useTheme";
import { ToastContainer } from "react-toastify";

function App() {
  const { theme } = useTheme();

  return (
    <>
      <RouterProvider router={router} />
      <ToastContainer position="top-right" theme={theme} autoClose={3000} />
    </>
  );
}

export default App;