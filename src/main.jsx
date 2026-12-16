import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.min.css";
import "./index.css";
import Layout from "./components/Layout";
import CategoryPage from "./pages/CategoryPage";
import ChannelPage from "./pages/ChannelPage";
import NotFoundPage from "./pages/NotFoundPage";
import SearchPage, { OldSearchLink } from "./pages/SearchPage";
import VideoPage from "./pages/VideoPage";

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: "/", element: <CategoryPage /> },
      { path: "/category/:id", element: <CategoryPage /> },
      { path: "/search", element: <SearchPage /> },
      { path: "/search/*", element: <OldSearchLink /> },
      { path: "/video/:id", element: <VideoPage /> },
      { path: "/channel/:id", element: <ChannelPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
