import { ArtworkRecord } from '../types';
import { PART2_ASSETS } from './initialStoreData';

// Strictly verified real photographs only — zero AI-generated paintings, zero repeated plate thumbnails,
// and unphotographed works intentionally omitted until genuine imagery is supplied.
export const ART_COLLECTION_CATALOGUE: ArtworkRecord[] = [
  // =========================================================================
  // 1. THE BUNNYMAN SCULPTURE (SIGG ART FOUNDATION / PANTHEON ART / MILAN)
  // =========================================================================
  {
    id: 'art-cat-bunnyman-sculpture',
    accessionNumber: 'PNT-BS-2026',
    title: 'The Bunnyman — Monumental White-Bronze Sculpture',
    year: '2026',
    collectionGroup: 'bunnyman-sculpture',
    collectionLabel: 'The Bunnyman Sculpture',
    subject: 'Johnny Depp’s First Monumental Sculpture',
    medium: 'White bronze cast via traditional lost-wax technique at Fonderia Artistica Battaglia, Milan',
    dimensions: 'Height: 2.0 meters (approx. 6.5 ft) on dressed stone plinth',
    framingInfo: 'Freestanding museum architectural plinth installation',
    editionInfo: 'Exhibition Sculpture Monograph · Private Acquisition Enquiry Only',
    provenance:
      'Realized through partnership between Sigg Art Foundation, Pantheon Art, and Fonderia Artistica Battaglia; debuted at Contemporary Istanbul (Tersane Istanbul).',
    status: 'Exhibition / Enquiry Only',
    image: PART2_ASSETS.bunnymanSculptureCourtyard,
    galleryImages: [
      {
        src: PART2_ASSETS.bunnymanSculptureCourtyard,
        caption: 'Courtyard Installation — 2-Meter White Bronze & Artist Wall Monograph',
      },
      {
        src: PART2_ASSETS.bunnymanSculptureRoseRoom,
        caption: 'Exhibition Salon Plinth Elevation (Rose Gallery)',
      },
      {
        src: PART2_ASSETS.bunnymanSculptureHeroesRoom,
        caption: 'Heroes & Idols Gallery Perspective',
      },
    ],
    description:
      'Translating Johnny Depp’s recurring half-human, half-rabbit guardian from canvas into a towering two-meter white-bronze sculpture cast via centuries-old lost-wax foundry craft in Milan.',
    featured: true,
    recentlyAdded: true,
  },

  // =========================================================================
  // 2. THE BUNNYMAN GENESIS — VERIFIED SILKSCREENS
  // =========================================================================
  {
    id: 'art-cat-bunnyman-cosmic',
    accessionNumber: 'CFA-BG-01',
    title: 'The Bunnyman Genesis — Cosmic Teal & Amber Orb',
    year: '2024',
    collectionGroup: 'bunnyman-genesis',
    collectionLabel: 'The Bunnyman Genesis',
    subject: 'Bunnyman Guardian Motif · Cosmic Nebula Plate',
    medium: 'Mixed-media silkscreen on archival deckle-edge paper',
    dimensions: '45.7 × 32.2 in (image) · 50 × 36.7 in (framed)',
    framingInfo: 'Custom satin-black box gallery frame',
    editionInfo: 'Hand-Signed Limited Edition · Embossed Bunnyman Chop Mark',
    provenance: 'Published via Castle Fine Art; Certificate of Authenticity included.',
    status: 'Available Allocation',
    verifiedPrice: 5750,
    linkedStoreProductId: 'art-bunnyman-cosmos-edition',
    image: PART2_ASSETS.bunnymanCosmicSilkscreen,
    galleryImages: [
      {
        src: PART2_ASSETS.bunnymanCosmicSilkscreen,
        caption: 'Full Framed Silkscreen Edition — Lower Signature Margin',
      },
      {
        src: PART2_ASSETS.bunnymanCosmicClose,
        caption: 'Close Unframed Composition Detail',
      },
    ],
    description:
      'The gilded silhouette of The Bunnyman stands serene amid swirling teal washes, crimson studio drips, and a blazing ochre-amber solar disc.',
    featured: true,
    recentlyAdded: true,
  },
  {
    id: 'art-cat-bunnyman-cobalt-brick',
    accessionNumber: 'CFA-BG-02',
    title: 'The Bunnyman Genesis — Cobalt & Chartreuse Brickwork',
    year: '2024',
    collectionGroup: 'bunnyman-genesis',
    collectionLabel: 'The Bunnyman Genesis',
    subject: 'Bunnyman Guardian Motif · Urban & Cosmic Contrast',
    medium: 'Mixed-media silkscreen on archival deckle-edge paper',
    dimensions: '45.7 × 32.2 in (image) · 50 × 36.7 in (framed)',
    framingInfo: 'Custom satin-black double box gallery frame',
    editionInfo: 'Hand-Signed Limited Edition · Embossed Bunnyman Chop Mark',
    provenance: 'Published via Castle Fine Art; Certificate of Authenticity included.',
    status: 'Available Allocation',
    verifiedPrice: 5750,
    linkedStoreProductId: 'bunnyman-exhibition-plate-cobalt',
    image: PART2_ASSETS.bunnymanCobaltBrick,
    galleryImages: [
      {
        src: PART2_ASSETS.bunnymanCobaltBrick,
        caption: 'Cobalt Galaxy, Crimson Splatter & Chartreuse Brickwork Edition',
      },
    ],
    description:
      'Contrasting deep sapphire cosmos with vibrant streetwise brickwork and electric crimson splatters beneath the gold guardian figure.',
    featured: true,
  },

  // =========================================================================
  // 3. LET THE LIGHT IN (2025)
  // =========================================================================
  {
    id: 'art-cat-ltli-add-the-light',
    accessionNumber: 'CFA-LI-01',
    title: 'Add the Light (Self-Portrait, 2025)',
    year: '2025',
    collectionGroup: 'let-the-light-in',
    collectionLabel: 'Let the Light In',
    subject: 'Introspective Self-Portrait',
    medium: 'Watercolor, ink and mixed media exhibition release on deckle-edge rag paper',
    dimensions: 'Framed Castle Fine Art Exhibition Format',
    framingInfo: 'Shadowbox charcoal frame with conservation mount',
    editionInfo: '2025 Castle Fine Art Numbered Release · Hand-Signed',
    provenance: 'Inscribed "ADD THE LIGHT, THE LIGHT IS ONLY A SHAPE." · Let the Light In Series.',
    status: 'Available Allocation',
    verifiedPrice: 4250,
    linkedStoreProductId: 'art-let-the-light-in-diptych',
    image: PART2_ASSETS.artAddTheLight,
    galleryImages: [
      {
        src: PART2_ASSETS.artAddTheLight,
        caption: 'Add the Light — Framed Self-Portrait Plate',
      },
      {
        src: PART2_ASSETS.artLetTheLightDiptych,
        caption: 'Complete Let the Light In Framed Diptych Presentation',
      },
    ],
    description:
      'Intimate watercolor and ink self-portrait in beret and spectacles, inscribed below the hand-drawn frame line with numbered edition signature.',
    featured: true,
    recentlyAdded: true,
  },
  {
    id: 'art-cat-ltli-rose',
    accessionNumber: 'CFA-LI-02',
    title: 'A Rose Is a Rose Is a Rose (2025)',
    year: '2025',
    collectionGroup: 'let-the-light-in',
    collectionLabel: 'Let the Light In',
    subject: 'Tribute Botanical Study (Lily-Rose)',
    medium: 'Watercolor and ink on textured deckle-edge cotton sheet',
    dimensions: 'Framed Castle Fine Art Exhibition Format',
    framingInfo: 'Shadowbox charcoal frame with conservation mount',
    editionInfo: '2025 Castle Fine Art Numbered Release · Hand-Signed',
    provenance: 'Inscribed "A ROSE IS A ROSE, IS A ROSE..." · Let the Light In Series.',
    status: 'Exhibition / Enquiry Only',
    image: PART2_ASSETS.artRoseIsARosePrint,
    galleryImages: [
      {
        src: PART2_ASSETS.artRoseIsARosePrint,
        caption: 'A Rose Is a Rose Is a Rose — Framed Exhibition Print',
      },
      {
        src: PART2_ASSETS.artRoseWallInstall,
        caption: 'Exhibition Wall Installation on Dark Espresso Ground',
      },
    ],
    description:
      'Singular velvet-crimson rose suspended along a slender green stem inside hand-sketched borders—dedicated to his daughter Lily-Rose.',
    recentlyAdded: true,
  },

  // =========================================================================
  // 4. YESTERDAY'S FLOWERS / FLORAL STUDIES
  // =========================================================================
  {
    id: 'art-cat-floral-study-ii',
    accessionNumber: 'CFA-YF-01',
    title: "Study II — Yesterday's Flowers (Ochre Blooms)",
    year: '2024',
    collectionGroup: 'floral-series',
    collectionLabel: 'Floral Artwork',
    subject: "Yesterday's Flowers Botanical Series",
    medium: 'Oil and silkscreen pigment study on canvas',
    dimensions: '26 × 34 in (framed studio presentation)',
    framingInfo: 'Gallery white moulding with charcoal inner lip',
    editionInfo: 'Castle Fine Art Floral Allocation · Hand-Signed',
    provenance: "Documented Study II from Johnny Depp's Yesterday's Flowers exhibition.",
    status: 'Available Allocation',
    verifiedPrice: 3975,
    linkedStoreProductId: 'art-study-ii-yesterdays-flowers',
    image: PART2_ASSETS.artStudyIIOchre,
    galleryImages: [
      {
        src: PART2_ASSETS.artStudyIIOchre,
        caption: "Study II — Yesterday's Flowers (Full Framed Work)",
      },
      {
        src: PART2_ASSETS.artGalleryRoseHall,
        caption: 'Yesterday’s Flowers Gallery Exhibition Room',
      },
    ],
    description:
      'Textured golden-ochre roses and wild foliage erupting across rich charcoal and crimson impasto grounds, meditatively framed.',
    featured: true,
  },
  {
    id: 'art-cat-floral-cerulean-roses',
    accessionNumber: 'CFA-YF-02',
    title: "Yesterday's Flowers — Cerulean Blue & Crimson Roses",
    year: '2024',
    collectionGroup: 'floral-series',
    collectionLabel: 'Floral Artwork',
    subject: 'Expressive Floral Bouquet on Cobalt Sky',
    medium: 'Impasto acrylic and oil on canvas (framed)',
    dimensions: 'Exhibition Study Format',
    framingInfo: 'Gallery cream step frame',
    editionInfo: 'Exhibition Edition · Signed Bottom Margin',
    provenance: "Castle Fine Art Yesterday's Flowers Exhibition.",
    status: 'Available Allocation',
    verifiedPrice: 3975,
    linkedStoreProductId: 'art-crimson-roses-cerulean',
    image: PART2_ASSETS.artCeruleanCrimsonRoses,
    galleryImages: [
      {
        src: PART2_ASSETS.artCeruleanCrimsonRoses,
        caption: 'Cerulean Sky & Scarlet Rose Bouquet',
      },
    ],
    description:
      'Luminous crimson blossoms painted with expressive knife impasto rising against brisk turquoise and cerulean blue skies.',
  },
  {
    id: 'art-cat-floral-burgundy-roses',
    accessionNumber: 'CFA-YF-03',
    title: "Yesterday's Flowers — Deep Crimson on Burgundy",
    year: '2024',
    collectionGroup: 'floral-series',
    collectionLabel: 'Floral Artwork',
    subject: 'Nocturnal Rose Cluster',
    medium: 'Oil on canvas (framed)',
    dimensions: 'Studio Exhibition Scale',
    framingInfo: 'Ivory gallery moulding with gold fillet liner',
    editionInfo: 'Exhibition Work · Enquiry Open',
    provenance: "Yesterday's Flowers gallery presentation.",
    status: 'Exhibition / Enquiry Only',
    image: PART2_ASSETS.artBurgundyDeepRoses,
    galleryImages: [
      {
        src: PART2_ASSETS.artBurgundyDeepRoses,
        caption: 'Deep Crimson Roses on Velvet Burgundy Ground',
      },
    ],
    description:
      'Dense bouquet of wine-red and vermilion roses set into a dark claret ground and finished inside an ivory and gilt exhibition frame.',
  },
  {
    id: 'art-cat-floral-triptych',
    accessionNumber: 'CFA-YF-04',
    title: 'Pink Rose Botanical Triptych (Atelier Easel Study)',
    year: '2024',
    collectionGroup: 'floral-series',
    collectionLabel: 'Floral Artwork',
    subject: 'Panoramic Three-Panel Floral Composition',
    medium: 'Mixed media across three joined panels on studio easel',
    dimensions: 'Panoramic Triptych Format',
    framingInfo: 'Custom wide matte-black triple gallery frame',
    editionInfo: 'Original Studio Triptych Documentation',
    provenance: 'Photographed in open-air garden atelier.',
    status: 'Exhibition / Enquiry Only',
    image: PART2_ASSETS.artFloralTriptych,
    galleryImages: [
      {
        src: PART2_ASSETS.artFloralTriptych,
        caption: 'Three-Panel Pink Floral Triptych on Wooden Easel',
      },
    ],
    description:
      'A three-part luminous study of soft pink poppies and garden roses stretching harmoniously across warm parchment cream grounds.',
  },
  {
    id: 'art-cat-floral-yellow-mantel',
    accessionNumber: 'CFA-YF-05',
    title: 'Yellow Blooms — Framed Atelier Canvas',
    year: '2024',
    collectionGroup: 'floral-series',
    collectionLabel: 'Floral Artwork',
    subject: 'Indigo Field & Sunlit Yellow Blossoms',
    medium: 'Oil on canvas in multi-step architectural ivory frame',
    dimensions: 'Studio Mantel Scale',
    framingInfo: 'Wide layered gallery ivory moulding',
    editionInfo: 'Private Studio Work',
    provenance: 'Photographed inside the artist’s timbered studio interior.',
    status: 'Private Archive / Not For Sale',
    image: PART2_ASSETS.artFloralYellowMantel,
    galleryImages: [
      {
        src: PART2_ASSETS.artFloralYellowMantel,
        caption: 'Sunlit Yellow Blooms in Wide Architectural Frame',
      },
    ],
    description:
      'Sunlit golden wildflowers scattered across a deep twilight indigo canvas resting above the atelier hearth.',
  },
  {
    id: 'art-cat-floral-crimson-atelier',
    accessionNumber: 'CFA-YF-06',
    title: 'Crimson Rose Impulse — Studio Canvas Close-Up',
    year: '2024',
    collectionGroup: 'floral-series',
    collectionLabel: 'Floral Artwork',
    subject: 'Macro Gesture Study in Rose & Vermilion',
    medium: 'Heavy acrylic & spray pigment on canvas',
    dimensions: 'Atelier Canvas Detail',
    framingInfo: 'Unframed stretched studio canvas',
    editionInfo: 'Private Studio Archive Plate',
    provenance: 'Documented directly from the artist’s outdoor coastal worktable.',
    status: 'Private Archive / Not For Sale',
    image: PART2_ASSETS.artFloralCrimsonAtelier,
    galleryImages: [
      {
        src: PART2_ASSETS.artFloralCrimsonAtelier,
        caption: 'Tactile Impasto & Aerosol Layering Detail',
      },
    ],
    description:
      'Raw studio documentation capturing energetic crimson, blush pink, and charcoal line gestures layered in fresh paint.',
  },

  // =========================================================================
  // 5. ATELIER & PORTRAIT STUDIES
  // =========================================================================
  {
    id: 'art-cat-atelier-beret-portrait',
    accessionNumber: 'AT-SP-01',
    title: 'Self-Portrait in Beret (Turquoise Studio Study)',
    year: '2023',
    collectionGroup: 'earlier-portraits',
    collectionLabel: 'Atelier & Portrait Studies',
    subject: 'Self-Portrait in Black Newsboy Cap',
    medium: 'Thick impasto oil and brushwork on canvas',
    dimensions: 'Square Atelier Canvas',
    framingInfo: 'Gallery canvas exhibition presentation',
    editionInfo: 'Exhibition Highlights Archive',
    provenance: 'Featured in major retrospective gallery announcements.',
    status: 'Exhibition / Enquiry Only',
    image: PART2_ASSETS.artBeretPortrait,
    galleryImages: [
      {
        src: PART2_ASSETS.artBeretPortrait,
        caption: 'Self-Portrait Against Brushed Turquoise-Emerald Halo',
      },
    ],
    description:
      'Expressive palette-knife self-portrait rendered in earthy ochres and bone ivory framed by a bold turquoise aura over charcoal darkness.',
    featured: true,
  },
  {
    id: 'art-cat-atelier-noir-pair',
    accessionNumber: 'AT-NR-02',
    title: 'Noir Reflections — Framed Gothic & Timber Self-Portraits',
    year: '2024',
    collectionGroup: 'documented-prints',
    collectionLabel: 'Atelier & Portrait Studies',
    subject: 'Dual Noir Contour Portraits',
    medium: 'White line & vermilion pigment on matte black panel',
    dimensions: 'Gothic Arch & Reclaimed Timber Framed Pair',
    framingInfo: 'Bespoke architectural cathedral window & salvaged wood frames',
    editionInfo: 'Exhibition Installation · Signed',
    provenance: 'Photographed in situ at the dark walnut exhibition salon.',
    status: 'Available Allocation',
    verifiedPrice: 4500,
    linkedStoreProductId: 'art-noir-atelier-self-portraits',
    image: PART2_ASSETS.artNoirSelfPortraits,
    galleryImages: [
      {
        src: PART2_ASSETS.artNoirSelfPortraits,
        caption: 'Gothic Lancet & Reclaimed Wood Exhibition Pair',
      },
      {
        src: PART2_ASSETS.artCeruleanBrushwork,
        caption: 'Companion Studio Surface Texture Study',
      },
    ],
    description:
      'Twin minimalist portraits drawn in razor-sharp white chalk and stark flame-orange accents over velvet-black substrates, mounted inside found architectural frames.',
    recentlyAdded: true,
  },
  {
    id: 'art-cat-atelier-halftone-7iii',
    accessionNumber: 'AT-HF-03',
    title: 'Self-Study Halftone Edition (7III Signed Margin)',
    year: '2024',
    collectionGroup: 'documented-prints',
    collectionLabel: 'Atelier & Portrait Studies',
    subject: '7III Typographic Self-Study',
    medium: 'Halftone screenprint & warm sepia washes on cream rag sheet',
    dimensions: 'Archival Exhibition Plate',
    framingInfo: 'Unframed deckle-edge studio proof',
    editionInfo: 'Lower Margin Edition Markings & Artist Stamp',
    provenance: 'Signed plate documentation with "7III" studio cipher.',
    status: 'Exhibition / Enquiry Only',
    image: PART2_ASSETS.artHalftone7III,
    galleryImages: [
      {
        src: PART2_ASSETS.artHalftone7III,
        caption: 'Halftone Studio Print Showing 7III Cipher & Lower Signature Margin',
      },
    ],
    description:
      'Screenprinted tonal portrait pairing vintage dot-matrix contrast with hand-applied sepia wash and the "7III" cipher.',
  },
  {
    id: 'art-cat-atelier-candlelight',
    accessionNumber: 'AT-CD-04',
    title: 'Seated Candlelight Studio Portrait',
    year: '2023',
    collectionGroup: 'earlier-portraits',
    collectionLabel: 'Atelier & Portrait Studies',
    subject: 'Contemplative Study at Chessboard & Candles',
    medium: 'Oil & painterly glaze study on canvas',
    dimensions: 'Vertical Studio Portrait Format',
    framingInfo: 'Atelier presentation',
    editionInfo: 'Archive Study Record',
    provenance: 'Studio portrait composition set beside melting candelabra and chess pieces.',
    status: 'Exhibition / Enquiry Only',
    image: PART2_ASSETS.artCandlelightStudy,
    galleryImages: [
      {
        src: PART2_ASSETS.artCandlelightStudy,
        caption: 'Seated Portrait Beside Lit Taper Candles and Chessboard',
      },
    ],
    description:
      'Warm nocturnal study capturing quiet concentration in rolled denim sleeves beside glowing taper candles and carved chessmen.',
  },
];
