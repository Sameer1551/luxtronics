import { Layout } from "./components/layout/Layout";
import { EmptyState } from "./components/ui/EmptyState";
import {
  AccountPage,
  OrderDetailPage,
  OrdersPage,
  WishlistPage,
} from "./views/AccountPages";
import { LoginPage, RegisterPage } from "./views/AuthPages";
import { CartPage } from "./views/CartPage";
import { CatalogPage } from "./views/CatalogPage";
import { CheckoutPage } from "./views/CheckoutPage";
import { HomePage } from "./views/HomePage";
import {
  AboutPage,
  ContactPage,
  HelpPage,
  PrivacyPage,
  TermsPage,
} from "./views/InfoPages";
import { OrderConfirmedPage } from "./views/OrderConfirmedPage";
import { ProductDetailPage } from "./views/ProductDetailPage";
import {
  matchRoute,
  RouterProvider,
  useLocation,
} from "./router/Router";
import { StoreProvider } from "./state/StoreContext";
import type { CategorySlug } from "./types/product";

function AppRoutes() {
  const { pathname } = useLocation();

  if (pathname === "/") {
    return <HomePage />;
  }

  const categoryMatch = matchRoute("/category/:slug", pathname);
  if (categoryMatch) {
    return (
      <CatalogPage categorySlug={categoryMatch.slug as CategorySlug} />
    );
  }

  if (pathname === "/search") {
    return <CatalogPage />;
  }

  const productMatch = matchRoute("/products/:slug", pathname);
  if (productMatch) {
    return <ProductDetailPage slug={productMatch.slug} />;
  }

  if (pathname === "/cart") return <CartPage />;
  if (pathname === "/checkout") return <CheckoutPage />;

  const confirmedMatch = matchRoute("/order-confirmed/:id", pathname);
  if (confirmedMatch) {
    return <OrderConfirmedPage orderId={confirmedMatch.id} />;
  }

  if (pathname === "/account") return <AccountPage />;
  if (pathname === "/login") return <LoginPage />;
  if (pathname === "/register") return <RegisterPage />;
  if (pathname === "/wishlist") return <WishlistPage />;
  if (pathname === "/orders") return <OrdersPage />;

  const orderDetailMatch = matchRoute("/orders/:id", pathname);
  if (orderDetailMatch) {
    return <OrderDetailPage orderId={orderDetailMatch.id} />;
  }

  if (pathname === "/contact") return <ContactPage />;
  if (pathname === "/about") return <AboutPage />;
  if (pathname === "/help") return <HelpPage />;
  if (pathname === "/privacy") return <PrivacyPage />;
  if (pathname === "/terms") return <TermsPage />;

  return (
    <div className="mx-auto max-w-[1440px] px-8 py-16 mobile:px-4">
      <EmptyState
        title="Page not found"
        description="The page you requested does not exist on Luxtronics."
        actionLabel="Return to Homepage"
        actionTo="/"
      />
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <StoreProvider>
        <Layout>
          <AppRoutes />
        </Layout>
      </StoreProvider>
    </RouterProvider>
  );
}
