// Games on the Arcade page. Playable games get their own page at /arcade/<slug>;
// ones marked `soon` show in the list with a "Coming soon" badge and no Play button.
export type Game = {
  slug: string;
  title: string;
  blurb: string;
  image: string;
  /** Cover shown when the site is in Khmer, if it differs. */
  imageKm?: string;
  tags: string[];
  /** Where Play goes when the game lives outside the Arcade page, e.g. a build in public/play/. */
  url?: string;
  soon?: boolean;
};

export const games: Game[] = [
  {
    slug: "trip-quest",
    title: "Trip Quest: Siem Reap",
    blurb: "Take the bus from Phnom Penh, ride tuk-tuks and motos, collect Angkor temple stamps and party on Pub Street in this 3D open-world trip.",
    image: "/arcade/trip-quest.webp",
    imageKm: "/arcade/trip-quest-km.webp",
    tags: ["3D", "Open world"],
    url: "/play/trip-quest/index.html",
  },
  {
    slug: "bug-smash",
    title: "Bug Smash",
    blurb: "Bugs pop out of the code. Smash as many as you can in 30 seconds.",
    image: "/arcade/bug-smash.svg",
    tags: ["Reflex", "30 sec"],
  },
  {
    slug: "pixel-snake",
    title: "Pixel Snake",
    blurb: "Eat the coins and grow. Don't hit the walls or yourself.",
    image: "/arcade/pixel-snake.svg",
    tags: ["Classic", "Keyboard & swipe"],
  },
];

// Games that are played on their own /arcade/<slug> page.
export const playable = games.filter((g) => !g.soon && !g.url);
