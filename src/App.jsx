import { RouterProvider } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";
import router from "./routes/AppRouter";
import { ToastContainer, Slide } from "react-toastify";


function App() {
  return(
  <>
    <RouterProvider router={router} />
    <ToastContainer
      position="top-center"
      theme="dark"
      autoClose={2000}
      hideProgressBar
      closeButton={false}
      transition={Slide}
      toastStyle={{
        background: "#334766",
        borderRadius: "10px",
        width: "fit-content",
        minHeight: "40px",
        padding: "8px 14px",
        fontSize: "13px",
        margin: "0 auto 8px",
        }}
    />
  </>
  );
}

export default App;