import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Headphones, Menu, ShoppingBag, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogo } from './BrandLogo';

const ALL_DIRECTORY_GROUPS = [
  {
    heading: 'Society & Membership',
    links: [
      { label: 'Home', to: '/' },
      { label: 'About', to: '/about' },
      { label: 'Fan Club', to: '/fan-club' },
      { label: 'Membership', to: '/membership' },
      { label: 'Fan Registration', to: '/fan-registration' },
    ],
  },
  {
    heading: 'Hospitality & Appearances',
    links: [
      { label: 'Meet & Greet', to: '/meet-and-greet' },
      { label: 'Special Events', to: '/special-events' },
      { label: 'Upcoming Events', to: '/upcoming-events' },
    ],
  },
  {
    heading: 'Curated Store & Galleries',
    links: [
      { label: 'Merchandise Store', to: '/store' },
      { label: 'Three Hearts Rum', to: '/three-hearts-rum' },
      { label: 'Hollywood Vampires', to: '/hollywood-vampires' },
      { label: 'Jewellery', to: '/jewellery' },
      { label: 'The Bunnyman & Collectibles', to: '/bunnyman' },
      { label: 'Art Collection', to: '/art-collection' },
    ],
  },
  {
    heading: 'Cinema, Archive & Patron Services',
    links: [
      { label: 'Movies & Projects', to: '/movies-and-projects' },
      { label: 'News & Updates', to: '/news' },
      { label: 'Gallery', to: '/gallery' },
      { label: 'CUSTOMER SUPPORT', to: '/support' },
      { label: 'Shopping Cart', to: '/cart' },
      { label: 'My Orders', to: '/my-orders' },
      { label: 'Contact', to: '/contact' },
    ],
  },
];

export function Navbar() {
  const { cartCount } = useApp();
  const location = useLocation();
  const [directoryOpen, setDirectoryOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#09090B]/95 backdrop-blur-md border-b border-[#C9A45C]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            onClick={() => setDirectoryOpen(false)}
            className="focus-visible:outline-2 focus-visible:outline-[#C9A45C] whitespace-nowrap shrink-0"
          >
            <BrandLogo />
          </Link>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#B8B0A0]"
          >
            <Link
              to="/fan-club"
              className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                isActive('/fan-club') || isActive('/membership') || isActive('/fan-registration')
                  ? 'text-[#F4EFE6] border-[#C9A45C]'
                  : 'border-transparent hover:text-[#F4EFE6] hover:border-[#C9A45C]/50'
              }`}
            >
              Fan Club
            </Link>
            <Link
              to="/meet-and-greet"
              className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                isActive('/meet-and-greet') || isActive('/special-events')
                  ? 'text-[#F4EFE6] border-[#C9A45C]'
                  : 'border-transparent hover:text-[#F4EFE6] hover:border-[#C9A45C]/50'
              }`}
            >
              Meet & Greet
            </Link>
            <Link
              to="/store"
              className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                isActive('/store') ||
                isActive('/three-hearts-rum') ||
                isActive('/hollywood-vampires') ||
                isActive('/jewellery') ||
                isActive('/bunnyman') ||
                isActive('/art-collection')
                  ? 'text-[#F4EFE6] border-[#C9A45C]'
                  : 'border-transparent hover:text-[#F4EFE6] hover:border-[#C9A45C]/50'
              }`}
            >
              Store
            </Link>
            <Link
              to="/movies-and-projects"
              className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                isActive('/movies-and-projects') || isActive('/news') || isActive('/gallery')
                  ? 'text-[#F4EFE6] border-[#C9A45C]'
                  : 'border-transparent hover:text-[#F4EFE6] hover:border-[#C9A45C]/50'
              }`}
            >
              Projects
            </Link>
            <button
              type="button"
              onClick={() => setDirectoryOpen((v) => !v)}
              className="whitespace-nowrap shrink-0 py-1 text-[#B8B0A0] hover:text-[#F4EFE6] transition-colors inline-flex items-center gap-1.5"
            >
              <Menu className="w-4 h-4 text-[#C9A45C]" />
              <span>All Pages</span>
            </button>
          </nav>

          {/* Zone 3: Natural CUSTOMER SUPPORT & Bag controls */}
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/support"
              onClick={() => setDirectoryOpen(false)}
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-2 border text-[11px] font-semibold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 ${
                isActive('/support')
                  ? 'bg-[#5E1B24] border-[#8A2A37] text-[#F4EFE6]'
                  : 'border-[#C9A45C]/40 text-[#F4EFE6] hover:border-[#C9A45C] hover:text-[#C9A45C]'
              }`}
            >
              <Headphones className="w-3.5 h-3.5 text-[#C9A45C]" />
              <span>CUSTOMER SUPPORT</span>
            </Link>

            <button
              type="button"
              onClick={() => setDirectoryOpen((v) => !v)}
              aria-label="Open full site navigation"
              className="lg:hidden p-2.5 text-[#F4EFE6] border border-[#C9A45C]/30 hover:border-[#C9A45C]"
            >
              {directoryOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            <Link
              to="/cart"
              onClick={() => setDirectoryOpen(false)}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#C9A45C] text-[#09090B] text-xs font-semibold tracking-wider uppercase hover:bg-[#DFBE7B] transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="tabular-nums">Bag ({cartCount})</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Full Public Directory Drawer (Strictly zero QV/admin links) */}
      {directoryOpen && (
        <div
          role="dialog"
          aria-label="Site Directory"
          className="fixed inset-0 z-50 bg-[#09090B]/98 overflow-y-auto"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex items-center justify-between pb-6 border-b border-[#C9A45C]/25">
              <BrandLogo showTagline />
              <button
                type="button"
                onClick={() => setDirectoryOpen(false)}
                className="inline-flex items-center gap-2 px-4 py-2 border border-[#C9A45C]/40 text-[#F4EFE6] text-xs uppercase tracking-widest hover:border-[#C9A45C]"
              >
                <X className="w-4 h-4" />
                <span>Close</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 py-10">
              {ALL_DIRECTORY_GROUPS.map((group) => (
                <div key={group.heading} className="space-y-4">
                  <h2 className="font-serif text-xl text-[#C9A45C] border-b border-[#C9A45C]/20 pb-2">
                    {group.heading}
                  </h2>
                  <ul className="space-y-2.5">
                    {group.links.map((item) => (
                      <li key={item.to}>
                        <Link
                          to={item.to}
                          onClick={() => setDirectoryOpen(false)}
                          className={`block py-1 text-sm transition-colors ${
                            item.label === 'CUSTOMER SUPPORT'
                              ? 'text-[#C9A45C] font-semibold tracking-wide'
                              : isActive(item.to)
                                ? 'text-[#C9A45C] font-medium'
                                : 'text-[#F4EFE6]/85 hover:text-[#C9A45C]'
                          }`}
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
