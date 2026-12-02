import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";

import PublicLayout from "./components/layout/PublicLayout.jsx";
import HomePage from "./pages/HomePage.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import ArtworksPage from "./pages/ArtworksPage.jsx";
import ArtworkDetailPage from "./pages/ArtworkDetailPage.jsx";
import ArtistsPage from "./pages/ArtistsPage.jsx";
import ArtistDetailPage from "./pages/ArtistDetailPage.jsx";
import CollectionsPage from "./pages/CollectionsPage.jsx";
import CollectionDetailPage from "./pages/CollectionDetailPage.jsx";
import OfferingsPage from "./pages/OfferingsPage.jsx";
import OfferingDetailPage from "./pages/OfferingDetailPage.jsx";
import BlogPage from "./pages/BlogPage.jsx";
import BlogDetailPage from "./pages/BlogDetailPage.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import CartPage from "./pages/CartPage.jsx";
import CheckoutPage from "./pages/CheckoutPage.jsx";
import AccountOrdersPage from "./pages/AccountOrdersPage.jsx";
import OrderDetailPage from "./pages/OrderDetailPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

import AdminLayout from "./pages/admin/AdminLayout.jsx";
import DashboardPage from "./pages/admin/DashboardPage.jsx";
import AdminArtworksPage from "./pages/admin/AdminArtworksPage.jsx";
import AdminArtworkFormPage from "./pages/admin/AdminArtworkFormPage.jsx";
import AdminArtistsPage from "./pages/admin/AdminArtistsPage.jsx";
import AdminCollectionsPage from "./pages/admin/AdminCollectionsPage.jsx";
import AdminOfferingsPage from "./pages/admin/AdminOfferingsPage.jsx";
import AdminHeroMediaPage from "./pages/admin/AdminHeroMediaPage.jsx";
import AdminBlogPage from "./pages/admin/AdminBlogPage.jsx";
import AdminBlogFormPage from "./pages/admin/AdminBlogFormPage.jsx";
import AdminTestimonialsPage from "./pages/admin/AdminTestimonialsPage.jsx";
import AdminSubmissionsPage from "./pages/admin/AdminSubmissionsPage.jsx";
import AdminOrdersPage from "./pages/admin/AdminOrdersPage.jsx";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route index element={<HomePage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="gallery" element={<ArtworksPage />} />
              <Route path="gallery/:slug" element={<ArtworkDetailPage />} />
              <Route path="artists" element={<ArtistsPage />} />
              <Route path="artists/:slug" element={<ArtistDetailPage />} />
              <Route path="collections" element={<CollectionsPage />} />
              <Route path="collections/:slug" element={<CollectionDetailPage />} />
              <Route path="commissions" element={<OfferingsPage />} />
              <Route path="commissions/:slug" element={<OfferingDetailPage />} />
              <Route path="blog" element={<BlogPage />} />
              <Route path="blog/:slug" element={<BlogDetailPage />} />
              <Route path="contact" element={<ContactPage />} />
              <Route element={<ProtectedRoute />}>
                <Route path="cart" element={<CartPage />} />
                <Route path="checkout" element={<CheckoutPage />} />
                <Route path="account/orders" element={<AccountOrdersPage />} />
                <Route path="account/orders/:id" element={<OrderDetailPage />} />
              </Route>
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />

            <Route element={<ProtectedRoute roles={["ADMIN", "EDITOR"]} />}>
              <Route path="admin" element={<AdminLayout />}>
                <Route index element={<DashboardPage />} />
                <Route path="artworks" element={<AdminArtworksPage />} />
                <Route path="artworks/:id" element={<AdminArtworkFormPage />} />
                <Route path="artists" element={<AdminArtistsPage />} />
                <Route path="collections" element={<AdminCollectionsPage />} />
                <Route path="offerings" element={<AdminOfferingsPage />} />
                <Route path="hero-media" element={<AdminHeroMediaPage />} />
                <Route path="blog" element={<AdminBlogPage />} />
                <Route path="blog/:id" element={<AdminBlogFormPage />} />
                <Route path="testimonials" element={<AdminTestimonialsPage />} />
                <Route path="submissions" element={<AdminSubmissionsPage />} />
              </Route>
            </Route>

            <Route element={<ProtectedRoute roles={["ADMIN"]} />}>
              <Route path="admin" element={<AdminLayout />}>
                <Route path="orders" element={<AdminOrdersPage />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
