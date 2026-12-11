import React from 'react';
import { Link } from 'react-router-dom';
import { ASSETS } from '../data/catalog';
import { SafeImage } from '../components/SafeImage';

export function AboutPage() {
  return (
    <div className="bg-[#09090B] text-[#F4EFE6] py-14 lg:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="space-y-4 border-b border-[#C9A45C]/25 pb-8">
          <p className="text-xs tracking-[0.25em] uppercase text-[#C9A45C]">
            THE ART · THE LEGACY · THE EXPERIENCE
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#F4EFE6]">
            About Depp Society
          </h1>
          <p className="text-base text-[#B8B0A0] leading-relaxed max-w-3xl">
            Depp Society is an independent, luxury-focused fan community, curated retail portal,
            and private hospitality request desk created for genuine admirers of cinema, music,
            and neo-expressionist art.
          </p>
        </div>

        <div className="aspect-[16/9] bg-[#141418] border border-[#C9A45C]/20 overflow-hidden">
          <SafeImage
            src={ASSETS.cinemaReel}
            alt="Depp Society editorial desk with 35mm camera and archival film canisters"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-[#141418] border border-[#C9A45C]/20 p-7 space-y-3">
            <h2 className="font-serif text-2xl text-[#F4EFE6]">Transparency & Authorization</h2>
            <p className="text-sm text-[#B8B0A0] leading-relaxed">
              Depp Society does not falsely represent itself as personally owned or operated by
              Johnny Depp. Every merchandise listing cites verified retailers and authentic retail
              pricing, and all Meet & Greet or Special Event bookings remain pending until
              availability, travel logistics, and written management authorization are confirmed.
            </p>
          </div>

          <div className="bg-[#141418] border border-[#C9A45C]/20 p-7 space-y-3">
            <h2 className="font-serif text-2xl text-[#F4EFE6]">Privacy & Patron Protection</h2>
            <p className="text-sm text-[#B8B0A0] leading-relaxed">
              Applicant identification details, 2x2 passport photographs, electronic signatures,
              and private event itineraries are stored in isolated, access-controlled database
              partitions accessible exclusively to the authenticated patron and authorized
              administrators. Applicant photos are never displayed publicly.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 pt-4">
          <Link
            to="/fan-club"
            className="px-6 py-3 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B]"
          >
            Explore Fan Club
          </Link>
          <Link
            to="/store"
            className="px-6 py-3 border border-[#C9A45C]/40 text-[#F4EFE6] text-xs font-semibold uppercase tracking-wider hover:border-[#C9A45C]"
          >
            Browse Curated Store
          </Link>
          <Link
            to="/support"
            className="px-6 py-3 border border-[#C9A45C]/40 text-[#F4EFE6] text-xs font-semibold uppercase tracking-wider hover:border-[#C9A45C]"
          >
            Contact Patron Support
          </Link>
        </div>
      </div>
    </div>
  );
}
