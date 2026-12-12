/**
 * Chris's path to design, for the About page. Years are only filled in where they're known;
 * a step without one shows just its dot. Add a year here and it appears.
 */
export interface TimelineStep {
  year?: string;
  title: string;
  place?: string;
  caption: string;
  href?: string;
}

export const timeline: TimelineStep[] = [
  { year: "2014", title: "Staff cartoonist", place: "The Brahmans’ Journal, UB Lipa", caption: "Drawing for the campus paper." },
  { year: "2015", title: "Chief artist", place: "The Brahmans’ Journal", caption: "Ran the art for the whole paper.", href: "/projects/the-brahmans-journal" },
  { title: "Graphic designer", caption: "My first paid design work." },
  { title: "Military", caption: "Joined for steady income, and saved up to go back to design." },
  { title: "Call center, ESL and virtual assistant work", caption: "The pandemic hit, so I took the work that was there." },
  { title: "Developer bootcamp", place: "MERN stack", caption: "Pulled me back in. I learned to build, then chose design." },
  { year: "2023", title: "UX designer", place: "True Blue Call Center", caption: "My first design job: CIShifts, for Care Indeed.", href: "/projects/cishifts" },
  { year: "2024", title: "Freelance", caption: "SailSwipe, my first solo client.", href: "/projects/sailswipe" },
  { year: "Now", title: "Product and experience designer", caption: "Solo projects across healthcare, fitness, voice and more." },
];
