import React from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#09090B] border-t border-[#C9A45C]/25 text-[#B8B0A0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <BrandLogo showTagline />
            <p className="text-sm leading-relaxed text-[#B8B0A0]">
              An independent luxury fan engagement, curated merchandise, fine art showcase, and
              private hospitality request platform dedicated to classic Hollywood artistry.
            </p>
            <p className="text-xs leading-relaxed text-[#B8B0A0]/75">
              Disclosure: Depp Society operates as a fan engagement and booking intermediary. It
              does not claim personal ownership or direct operation by Johnny Depp unless
              separately authorized in writing.
            </p>
            <div className="pt-1">
              <Link
                to="/support"
                className="inline-block px-4 py-2 bg-[#141418] border border-[#C9A45C]/45 text-xs font-semibold uppercase tracking-wider text-[#F4EFE6] hover:border-[#C9A45C] hover:text-[#C9A45C] transition-colors"
              >
                CUSTOMER SUPPORT
              </Link>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-serif text-lg text-[#F4EFE6]">Navigation</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-[#C9A45C] transition-colors">Home</Link></li>
              <li><Link to="/about" className="hover:text-[#C9A45C] transition-colors">About</Link></li>
              <li><Link to="/fan-club" className="hover:text-[#C9A45C] transition-colors">Fan Club</Link></li>
              <li><Link to="/membership" className="hover:text-[#C9A45C] transition-colors">Membership</Link></li>
              <li><Link to="/fan-registration" className="hover:text-[#C9A45C] transition-colors">Fan Registration</Link></li>
              <li><Link to="/meet-and-greet" className="hover:text-[#C9A45C] transition-colors">Meet & Greet</Link></li>
              <li><Link to="/special-events" className="hover:text-[#C9A45C] transition-colors">Special Events</Link></li>
              <li><Link to="/upcoming-events" className="hover:text-[#C9A45C] transition-colors">Upcoming Events</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-serif text-lg text-[#F4EFE6]">Store & Archive</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/store" className="hover:text-[#C9A45C] transition-colors">Merchandise Store</Link></li>
              <li><Link to="/three-hearts-rum" className="hover:text-[#C9A45C] transition-colors">Three Hearts Rum</Link></li>
              <li><Link to="/hollywood-vampires" className="hover:text-[#C9A45C] transition-colors">Hollywood Vampires</Link></li>
              <li><Link to="/jewellery" className="hover:text-[#C9A45C] transition-colors">Jewellery</Link></li>
              <li><Link to="/bunnyman" className="hover:text-[#C9A45C] transition-colors">The Bunnyman &amp; Collectibles</Link></li>
              <li><Link to="/art-collection" className="hover:text-[#C9A45C] transition-colors">Art Collection</Link></li>
              <li><Link to="/movies-and-projects" className="hover:text-[#C9A45C] transition-colors">Movies & Projects</Link></li>
              <li><Link to="/news" className="hover:text-[#C9A45C] transition-colors">News & Updates</Link></li>
              <li><Link to="/gallery" className="hover:text-[#C9A45C] transition-colors">Gallery</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-serif text-lg text-[#F4EFE6]">Policies & Support</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/support" className="hover:text-[#C9A45C] font-semibold transition-colors">CUSTOMER SUPPORT</Link></li>
              <li><Link to="/my-orders" className="hover:text-[#C9A45C] transition-colors">My Orders</Link></li>
              <li><Link to="/contact" className="hover:text-[#C9A45C] transition-colors">Contact</Link></li>
              <li><Link to="/policies/privacy" className="hover:text-[#C9A45C] transition-colors">Privacy Policy</Link></li>
              <li><Link to="/policies/terms" className="hover:text-[#C9A45C] transition-colors">Terms and Conditions</Link></li>
              <li><Link to="/policies/refund" className="hover:text-[#C9A45C] transition-colors">Refund Policy</Link></li>
              <li><Link to="/policies/shipping" className="hover:text-[#C9A45C] transition-colors">Shipping Policy</Link></li>
              <li><Link to="/policies/membership" className="hover:text-[#C9A45C] transition-colors">Membership Terms</Link></li>
              <li><Link to="/policies/event-booking" className="hover:text-[#C9A45C] transition-colors">Event Booking Terms</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-[#C9A45C]/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <p className="text-[#F4EFE6]/80 flex items-center gap-3">
            <span>© {year} Depp Society. All Rights Reserved.</span>
            <Link
              to="/qv"
              aria-label="QV Operations Portal"
              className="text-[10px] font-mono tracking-widest text-[#B8B0A0]/35 hover:text-[#C9A45C] transition-colors"
            >
              QV
            </Link>
          </p>
          <div className="flex flex-wrap items-center gap-5 text-[#B8B0A0]">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#C9A45C] transition-colors"
            >
              Instagram
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#C9A45C] transition-colors"
            >
              X / Twitter
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#C9A45C] transition-colors"
            >
              YouTube
            </a>
            <span aria-hidden="true">·</span>
            <Link to="/support" className="hover:text-[#C9A45C] transition-colors">
              CUSTOMER SUPPORT
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
