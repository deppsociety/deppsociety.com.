import React from 'react';
import { Link, useParams } from 'react-router-dom';

const POLICIES: Record<
  string,
  { title: string; subtitle: string; sections: { heading: string; body: string }[] }
> = {
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'Patron Confidentiality & Private Applicant Photography',
    sections: [
      {
        heading: 'Private Data & Passport Photographs',
        body: 'Applicant information, private Customer Support chat messages/attachments, and 2x2 passport photographs are stored in access-restricted partitions accessible solely to the conversation participant and authorized QV administrators.',
      },
      {
        heading: 'Financial Credential Boundary',
        body: 'Depp Society never collects or stores banking passwords, card PINs, or third-party payment login credentials.',
      },
    ],
  },
  terms: {
    title: 'Terms and Conditions',
    subtitle: 'Platform Governance & Non-Affiliation Disclosure',
    sections: [
      {
        heading: 'Independent Operation Disclosure',
        body: 'Depp Society provides fan community curation, merchandise fulfillment, and private booking facilitation. It does not falsely represent direct personal ownership by Johnny Depp without explicit written authorization.',
      },
      {
        heading: 'Pricing & Availability',
        body: 'All merchandise prices reflect verified pricing benchmarks. Hospitality and Meet & Greet dates remain subject to availability and written management approval.',
      },
    ],
  },
  refund: {
    title: 'Refund Policy',
    subtitle: 'Merchandise, Membership & Booking Review Standards',
    sections: [
      {
        heading: 'Merchandise Orders',
        body: 'Unopened physical apparel and collectibles may be returned within 14 days of delivery in original condition. Custom-framed fine art editions are insured against transit damage.',
      },
      {
        heading: 'Membership & Booking Requests',
        body: 'Declined Fan Club applications or unconfirmed Meet & Greet requests are eligible for full refund review upon written request to CUSTOMER SUPPORT.',
      },
    ],
  },
  shipping: {
    title: 'Shipping Policy',
    subtitle: 'Insured Dispatch & White-Glove Art Freight',
    sections: [
      {
        heading: 'Dispatch Windows',
        body: 'Physical orders dispatch only after manual payment verification is confirmed by management. Standard insured courier takes 5–8 business days; express courier takes 2–3 business days.',
      },
      {
        heading: 'Three Hearts Rum Age Compliance',
        body: 'Three Hearts Rum bottle and bundle orders submitted inside DEPP SOCIETY require verified 21+ purchaser eligibility and adult signature upon delivery.',
      },
    ],
  },
  membership: {
    title: 'Membership Terms',
    subtitle: 'Official Fan Club Agreement & Automatic Renewal Terms',
    sections: [
      {
        heading: 'Five Core Membership Conditions',
        body: '1. MEMBERSHIP FEE: Applicants pay a one-time application fee of $3,750. 2. RENEWAL TERMS: Membership renews automatically each month at $200 per month unless cancelled. 3. CANCELLATION POLICY: Clear self-service and concierge cancellation is available anytime. 4. EXCLUSIVE BENEFITS: Members enjoy special perks and exclusive access where authorized. 5. CHARITY FEE: VIP members specify an additional monthly charity pledge separate from the application and monthly fees.',
      },
    ],
  },
  'event-booking': {
    title: 'Event Booking Terms',
    subtitle: 'Meet & Greet ($346/hr) & Special Event Appearance Rules',
    sections: [
      {
        heading: 'Accommodation, Transportation & Confirmation',
        body: 'Customers must arrange and cover management-approved accommodation and transportation separately from the $346/hr Meet & Greet or fixed Special Event fee. Do not book travel prior to written management instructions. Payment alone does not guarantee an appearance.',
      },
    ],
  },
};

export function PolicyPage() {
  const { slug } = useParams();
  const policy = POLICIES[slug || 'terms'] || POLICIES.terms;

  return (
    <div className="bg-[#09090B] text-[#F4EFE6] py-14 lg:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-3 border-b border-[#C9A45C]/20 pb-8">
          <p className="text-xs tracking-[0.22em] uppercase text-[#C9A45C]">
            Depp Society Legal &amp; Governance
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#F4EFE6]">
            {policy.title}
          </h1>
          <p className="text-sm text-[#B8B0A0]">{policy.subtitle}</p>
        </div>

        <div className="space-y-8">
          {policy.sections.map((sec) => (
            <section
              key={sec.heading}
              className="bg-[#141418] border border-[#C9A45C]/20 p-6 sm:p-8 space-y-3"
            >
              <h2 className="font-serif text-2xl text-[#F4EFE6]">{sec.heading}</h2>
              <p className="text-sm text-[#B8B0A0] leading-relaxed">{sec.body}</p>
            </section>
          ))}
        </div>

        <div className="pt-4">
          <Link
            to="/support"
            className="text-xs font-semibold uppercase tracking-wider text-[#C9A45C] hover:underline"
          >
            CUSTOMER SUPPORT
          </Link>
        </div>
      </div>
    </div>
  );
}
