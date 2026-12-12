/**
 * The drifting wall on each project's Story view (React Bits DriftWall): full pages and close-ups of
 * components, captured from the live sites in December 2026. Files live in public/projects/<slug>/wall/.
 * A project without an entry here uses its screenshots.
 */
export const projectWalls: Record<string, { src: string; label: string }[]> = {
  // Under NDA: crops of its own screenshots, kept in /private and served by /nda/… only once unlocked
  cishifts: [
    { src: "/nda/cishifts/wall-01.webp", label: "Clinic calendar" },
    { src: "/nda/cishifts/wall-02.webp", label: "Shift popover" },
    { src: "/nda/cishifts/wall-03.webp", label: "Open shift form" },
    { src: "/nda/cishifts/wall-04.webp", label: "Assigning nurses" },
    { src: "/nda/cishifts/wall-05.webp", label: "Clinic sign-up" },
    { src: "/nda/cishifts/wall-06.webp", label: "Holistic Care, Redefined." },
    { src: "/nda/cishifts/wall-07.webp", label: "Nurse app: finding shifts" },
    { src: "/nda/cishifts/wall-08.webp", label: "Open shifts" },
    { src: "/nda/cishifts/wall-09.webp", label: "Nurse app: working a shift" },
    { src: "/nda/cishifts/wall-10.webp", label: "Break timer" },
  ],
  "resonate": [
    { src: "/projects/resonate/wall/01.webp", label: "Homepage hero" },
    { src: "/projects/resonate/wall/02.webp", label: "Name and role chips" },
    { src: "/projects/resonate/wall/03.webp", label: "Meet Erwin" },
    { src: "/projects/resonate/wall/04.webp", label: "Pricing packages" },
    { src: "/projects/resonate/wall/05.webp", label: "Standard package card" },
    { src: "/projects/resonate/wall/06.webp", label: "My Works" },
    { src: "/projects/resonate/wall/07.webp", label: "Project cards" },
    { src: "/projects/resonate/wall/08.webp", label: "Podcast cover" },
    { src: "/projects/resonate/wall/09.webp", label: "Experience in numbers" },
    { src: "/projects/resonate/wall/10.webp", label: "About page" },
  ],
  "oh-yvi": [
    { src: "/projects/oh-yvi/wall/01.webp", label: "Homepage" },
    { src: "/projects/oh-yvi/wall/02.webp", label: "Find your kind of paper" },
    { src: "/projects/oh-yvi/wall/03.webp", label: "Shop by category" },
    { src: "/projects/oh-yvi/wall/04.webp", label: "Planner close-up" },
    { src: "/projects/oh-yvi/wall/05.webp", label: "Product cards" },
    { src: "/projects/oh-yvi/wall/06.webp", label: "Monthly income log" },
    { src: "/projects/oh-yvi/wall/07.webp", label: "Articles" },
    { src: "/projects/oh-yvi/wall/08.webp", label: "Article feature" },
    { src: "/projects/oh-yvi/wall/09.webp", label: "Article card" },
    { src: "/projects/oh-yvi/wall/10.webp", label: "Wishlist" },
  ],
  "hustle-and-muscle": [
    { src: "/projects/hustle-and-muscle/wall/01.webp", label: "Homepage hero" },
    { src: "/projects/hustle-and-muscle/wall/02.webp", label: "Not sure what you need?" },
    { src: "/projects/hustle-and-muscle/wall/03.webp", label: "Annual and semi-annual prices" },
    { src: "/projects/hustle-and-muscle/wall/04.webp", label: "HIIT group training card" },
    { src: "/projects/hustle-and-muscle/wall/05.webp", label: "Membership prices" },
    { src: "/projects/hustle-and-muscle/wall/06.webp", label: "Memberships, programs and classes" },
    { src: "/projects/hustle-and-muscle/wall/07.webp", label: "Most popular program" },
    { src: "/projects/hustle-and-muscle/wall/08.webp", label: "All classes" },
    { src: "/projects/hustle-and-muscle/wall/09.webp", label: "Weekly schedule" },
    { src: "/projects/hustle-and-muscle/wall/10.webp", label: "GX Classes" },
  ],
  "the-brahmans-journal": [
    { src: "/projects/the-brahmans-journal/wall/01.webp", label: "Homepage" },
    { src: "/projects/the-brahmans-journal/wall/02.webp", label: "Transport hub story" },
    { src: "/projects/the-brahmans-journal/wall/03.webp", label: "Campus stories" },
    { src: "/projects/the-brahmans-journal/wall/04.webp", label: "Sports section" },
    { src: "/projects/the-brahmans-journal/wall/05.webp", label: "Championship photo" },
    { src: "/projects/the-brahmans-journal/wall/06.webp", label: "Opinion section" },
    { src: "/projects/the-brahmans-journal/wall/07.webp", label: "Editorial cartoon" },
    { src: "/projects/the-brahmans-journal/wall/08.webp", label: "Features section" },
    { src: "/projects/the-brahmans-journal/wall/09.webp", label: "Heritage streets feature" },
    { src: "/projects/the-brahmans-journal/wall/10.webp", label: "Barako coffee feature" },
  ],
  "boses-filipina": [
    { src: "/projects/boses-filipina/wall/01.webp", label: "Homepage" },
    { src: "/projects/boses-filipina/wall/02.webp", label: "Demo tapes" },
    { src: "/projects/boses-filipina/wall/03.webp", label: "Today's checklist" },
    { src: "/projects/boses-filipina/wall/04.webp", label: "Cassette demos" },
    { src: "/projects/boses-filipina/wall/05.webp", label: "At work in the studio" },
    { src: "/projects/boses-filipina/wall/06.webp", label: "Video reels" },
    { src: "/projects/boses-filipina/wall/07.webp", label: "Reel close-up" },
    { src: "/projects/boses-filipina/wall/08.webp", label: "Rate card" },
    { src: "/projects/boses-filipina/wall/09.webp", label: "Voice rate card" },
    { src: "/projects/boses-filipina/wall/10.webp", label: "I'm Loveline" },
  ],
  "sailswipe": [
    { src: "/projects/sailswipe/wall/01.webp", label: "Marketplace" },
    { src: "/projects/sailswipe/wall/02.webp", label: "Listing detail" },
    { src: "/projects/sailswipe/wall/03.webp", label: "Messages" },
    { src: "/projects/sailswipe/wall/04.webp", label: "Conversation" },
    { src: "/projects/sailswipe/wall/05.webp", label: "Port info" },
    { src: "/projects/sailswipe/wall/06.webp", label: "Clearance requirements" },
    { src: "/projects/sailswipe/wall/07.webp", label: "Create a sailing opportunity" },
    { src: "/projects/sailswipe/wall/08.webp", label: "Swipe a crew profile" },
    { src: "/projects/sailswipe/wall/09.webp", label: "Swipe a voyage" },
    { src: "/projects/sailswipe/wall/10.webp", label: "Sign in" },
  ],
};

/** Each project's logo for the Story stage, from the live sites; Hustle & Muscle's from the Figma file */
export const projectLogos: Record<string, string> = {
  cishifts: "/nda/cishifts/logo.png",
  "oh-yvi": "/projects/oh-yvi/logo.png",
  "the-brahmans-journal": "/projects/the-brahmans-journal/logo.png",
  "hustle-and-muscle": "/projects/hustle-and-muscle/logo.png",
  "resonate": "/projects/resonate/logo.png",
  "sailswipe": "/projects/sailswipe/logo.png",
  "boses-filipina": "/projects/boses-filipina/logo.png",
};

/**
 * The Story stage follows the project's own screens: dark only where they're dark (Hustle & Muscle,
 * black; Boses Filipina, near-black). Everything else sits on the site's white.
 */
export const darkStages = new Set(["hustle-and-muscle", "boses-filipina"]);
