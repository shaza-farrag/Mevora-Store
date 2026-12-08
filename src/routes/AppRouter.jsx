import { createBrowserRouter } from "react-router-dom";

import Layout from "../components/layout/Layout.jsx";
import ProtectedRoute from "./ProtectedRouter.jsx";

import Home from "../pages/home.jsx";
import Shop from "../pages/shop.jsx";
import Login from "../pages/login.jsx";
import Register from "../pages/register.jsx";
import ForgotPass from "../pages/forgotPass.jsx";
import ProductDetails from "../pages/productDetails.jsx";

import Cart from "../pages/cart.jsx";
import Wishlist from "../pages/wishlist.jsx";
import Profile from "../pages/profile.jsx";
import MyOrders from "../pages/myOrders.jsx";
import OrderDetails from "../pages/orderDetailes.jsx";

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "/shop",
        element: <Shop />,
      },
      {
        path: "/product/:id",
        element: <ProductDetails />,
      },
      {
        path: "/login",
        element: <Login />,
      },
      {
        path: "/register",
        element: <Register />,
      },
      {
        path: "/forgot-password",
        element: <ForgotPass />,
      },

      {
        element: <ProtectedRoute />,
        children: [
          {
            path: "/cart",
            element: <Cart />,
          },
          {
            path: "/wishlist",
            element: <Wishlist />,
          },
          {
            path: "/profile",
            element: <Profile />,
          },
          {
            path: "/my-orders",
            element: <MyOrders />,
          },
          {
            path: "/orders/:id",
            element: <OrderDetails />,
          },
        ],
      },

      {
        path: "*",
        element: (
          <div className="flex-1 flex items-center justify-center p-10 text-center">
            <h1 className="text-2xl font-bold">404 - Page Not Found</h1>
          </div>
        ),
      },
    ],
  },
]);

export default router;