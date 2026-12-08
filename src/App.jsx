import { RouterProvider } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import router from "./routes/AppRouter";
import { useTheme } from "./context/useTheme";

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