import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider, ErrorBoundary } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import {
  FanClubPage,
  FanRegistrationPage,
  MembershipPage,
} from './pages/FanClubPages';
import { MeetGreetPage, SpecialEventsPage } from './pages/MeetGreetPages';
import {
  BunnymanCollectionPage,
  HollywoodVampiresPage,
  JewelleryPage,
  MerchandiseStorePage,
  ThreeHeartsRumPage,
} from './pages/StorePages';
import { ArtCollectionPage } from './pages/ArtCollectionPage';
import {
  GalleryPage,
  MoviesProjectsPage,
  NewsUpdatesPage,
  UpcomingEventsPage,
} from './pages/EditorialPages';
import { ContactPage, CustomerSupportPage } from './pages/SupportAndContactPages';
import { CartPage, CheckoutPage, MyOrdersPage } from './pages/CartAndCheckoutPages';
import { PolicyPage } from './pages/PolicyPage';
import { QvAdminPage } from './pages/QvAdminPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <ScrollToTop />
          <div className="min-h-screen flex flex-col bg-[#09090B] text-[#F4EFE6]">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/fan-club" element={<FanClubPage />} />
                <Route path="/membership" element={<MembershipPage />} />
                <Route path="/fan-registration" element={<FanRegistrationPage />} />
                <Route path="/meet-and-greet" element={<MeetGreetPage />} />
                <Route path="/special-events" element={<SpecialEventsPage />} />
                <Route path="/store" element={<MerchandiseStorePage />} />
                <Route path="/three-hearts-rum" element={<ThreeHeartsRumPage />} />
                <Route path="/hollywood-vampires" element={<HollywoodVampiresPage />} />
                <Route path="/jewellery" element={<JewelleryPage />} />
                <Route path="/bunnyman" element={<BunnymanCollectionPage />} />
                <Route path="/art-collection" element={<ArtCollectionPage />} />
                <Route path="/movies-and-projects" element={<MoviesProjectsPage />} />
                <Route path="/news" element={<NewsUpdatesPage />} />
                <Route path="/upcoming-events" element={<UpcomingEventsPage />} />
                <Route path="/gallery" element={<GalleryPage />} />
                <Route path="/support" element={<CustomerSupportPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/my-orders" element={<MyOrdersPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/policies/:slug" element={<PolicyPage />} />
                <Route path="/qv" element={<QvAdminPage />} />
                <Route path="*" element={<HomePage />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}
