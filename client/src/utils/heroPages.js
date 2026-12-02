// Mirrors server/src/validators/heroMediaValidators.js HERO_PAGE_KEYS — keep
// both lists in sync if a page is added or removed. Kept separate (rather
// than fetched from the API) since it's a fixed set of routes, not content.
export const HERO_PAGES = [
  { key: "home", label: "Home" },
  { key: "home_intro", label: "Home — Philosophy images", note: "Only the first two slides (by order) are shown, side by side. Not a rotation." },
  { key: "about", label: "About" },
  { key: "gallery", label: "Gallery" },
  { key: "artists", label: "Artists" },
  { key: "collections", label: "Collections" },
  { key: "commissions", label: "Commissions & services" },
  { key: "blog", label: "Journal" },
  { key: "contact", label: "Contact" },
];
