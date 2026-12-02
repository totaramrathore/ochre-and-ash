import "dotenv/config";
import { db, client } from "./client.js";
import {
  users,
  categories,
  artists,
  collections,
  offerings,
  artworks,
  artworkImages,
  blogPosts,
  testimonials,
  siteSettings,
  cartItems,
  orders,
  orderItems,
} from "./schema.js";
import { hashPassword } from "../utils/auth.js";
import { newId, toSlug } from "../utils/helpers.js";

// Deterministic soft-gradient placeholder images generated locally as data
// URIs — used instead of real artwork photography or the stock photos
// bundled with the original visual-reference theme (a set of interior/
// furniture photos with undocumented redistribution licensing, and not a
// coherent fit for "artwork" content in any case). See README "Design
// Reference" for details. In a real deployment, replace these with actual
// photographs of the artist's work via the admin upload feature.
function placeholder(seed, w = 1200, h = 900, tone = "warm") {
  const palettes = {
    warm: ["#3e3226", "#7a5a3a", "#c9a15c"],
    dark: ["#1c1e22", "#2c343d", "#5c6f7a"],
    light: ["#f2ece0", "#e3d3b8", "#c9a15c"],
    clay: ["#4a2f27", "#8a4a35", "#d98554"],
    slate: ["#2a3138", "#4d5b66", "#8ea3ad"],
  };
  const [a, b, c] = palettes[tone] || palettes.warm;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs><linearGradient id="g${seed}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${a}"/><stop offset="55%" stop-color="${b}"/><stop offset="100%" stop-color="${c}"/>
    </linearGradient></defs>
    <rect width="100%" height="100%" fill="url(#g${seed})"/>
  </svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

function requireSeedPassword(name) {
  const password = process.env[name];
  if (!password || password.length < 12) {
    throw new Error(`${name} must be set to a password of at least 12 characters.`);
  }
  return password;
}

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Refusing to run the destructive seed script in production.");
  }

  const adminPassword = requireSeedPassword("SEED_ADMIN_PASSWORD");
  const editorPassword = requireSeedPassword("SEED_EDITOR_PASSWORD");
  const customerPassword = requireSeedPassword("SEED_CUSTOMER_PASSWORD");

  console.log("Seeding database...");

  // Idempotent by design: safe to run `npm run seed` multiple times against
  // the same database without hitting unique-constraint errors. Clears in
  // FK-safe order (children before parents).
  console.log("Clearing existing demo data...");
  await db.delete(cartItems);
  await db.delete(orderItems);
  await db.delete(orders);
  await db.delete(artworkImages);
  await db.delete(artworks);
  await db.delete(blogPosts);
  await db.delete(testimonials);
  await db.delete(collections);
  await db.delete(offerings);
  await db.delete(categories);
  await db.delete(siteSettings);
  await db.delete(artists);
  await db.delete(users);

  // --- Users -------------------------------------------------------------
  const adminId = newId();
  const editorId = newId();
  await db.insert(users).values([
    {
      id: adminId,
      name: "Renata Abioye",
      email: "admin@ochreandash.gallery",
      passwordHash: await hashPassword(adminPassword),
      role: "ADMIN",
    },
    {
      id: editorId,
      name: "Marcus Deane",
      email: "editor@ochreandash.gallery",
      passwordHash: await hashPassword(editorPassword),
      role: "EDITOR",
    },
    {
      id: newId(),
      name: "Demo Customer",
      email: "customer@ochreandash.gallery",
      passwordHash: await hashPassword(customerPassword),
      role: "CUSTOMER",
    },
  ]);

  // --- Categories ----------------------------------------------------------
  const artworkCategoryDefs = ["Painting", "Photography", "Sculpture", "Illustration", "Mixed Media"];
  const blogCategoryDefs = ["Artist Stories", "Technique", "Exhibitions"];

  const artworkCategories = artworkCategoryDefs.map((name) => ({ id: newId(), name, slug: toSlug(name), type: "ARTWORK" }));
  const blogCategories = blogCategoryDefs.map((name) => ({ id: newId(), name, slug: toSlug(name), type: "BLOG" }));
  await db.insert(categories).values([...artworkCategories, ...blogCategories]);

  // --- Artists -------------------------------------------------------------
  const artistDefs = [
    {
      name: "Naomi Kessler",
      bio: "Naomi Kessler is an oil painter based in Providence, Rhode Island, known for quiet, light-filled interior still lifes. She trained at RISD and has spent the last decade painting domestic spaces as a way of studying attention itself — what we notice, and what we let go unseen.",
      statement: "I paint rooms the way other people keep a diary: as a record of ordinary attention. A bowl of fruit on a windowsill isn't a subject to me, it's a stand-in for a whole afternoon.",
      specialties: "Oil, Still Life",
      tone: "warm",
    },
    {
      name: "Idris Faulkner",
      bio: "Idris Faulkner is a Chicago-based abstract painter working primarily in acrylic and mixed media. His large-format canvases explore rhythm and repetition, often built up over months through dozens of thin, overlapping layers.",
      statement: "Abstraction isn't an absence of subject — it's a refusal to settle on just one. I want a canvas that reads differently depending on how long you're willing to stand in front of it.",
      specialties: "Acrylic, Abstract",
      tone: "slate",
    },
    {
      name: "Sana Okafor",
      bio: "Sana Okafor is a fine-art photographer whose work focuses on coastal towns in transition — fishing communities, tidal architecture, and the quiet erosion of both land and livelihood. Her prints have shown in group exhibitions across the Pacific Northwest.",
      statement: "I'm drawn to places that are disappearing slowly enough that no one notices until it's nearly done. The camera is how I keep asking people to look.",
      specialties: "Photography, Documentary",
      tone: "dark",
    },
    {
      name: "Théo Marchetti",
      bio: "Théo Marchetti is a sculptor working in bronze, clay, and salvaged steel. Trained in Florence and now based in Vermont, his work sits at the intersection of classical figurative technique and contemporary industrial material.",
      statement: "Bronze remembers every decision you made in the clay. I like a material that holds you accountable to your own process.",
      specialties: "Bronze, Sculpture",
      tone: "clay",
    },
    {
      name: "Priya Anand",
      bio: "Priya Anand is an illustrator and mixed-media artist whose work blends traditional ink drawing with digital color. Originally from Chennai and now working out of a studio in Austin, her practice moves fluidly between editorial illustration and gallery-scale pieces.",
      statement: "I don't think illustration is a lesser form of fine art — it's just fine art that agreed to also do a job. I like work that can hold up on a wall and on a page.",
      specialties: "Ink, Illustration",
      tone: "light",
    },
  ];

  const artistRecords = artistDefs.map((a, i) => ({
    id: newId(),
    slug: toSlug(a.name),
    name: a.name,
    bio: a.bio,
    statement: a.statement,
    specialties: a.specialties,
    profileImage: placeholder(`artist${i}`, 800, 800, a.tone),
    order: i,
    isPublished: true,
  }));
  await db.insert(artists).values(artistRecords);

  function artistByName(name) {
    return artistRecords.find((a) => a.name === name);
  }

  // --- Collections -----------------------------------------------------
  const collectionDefs = [
    {
      title: "Quiet Interiors",
      description: "A series of oil still lifes by Naomi Kessler exploring domestic light and the objects we stop noticing. Painted over eighteen months in a single Providence studio.",
      tone: "warm",
      featured: true,
    },
    {
      title: "Coastal Fragments",
      description: "Sana Okafor's ongoing documentary photography series tracing tidal erosion and change along three fishing towns on the Pacific Northwest coast.",
      tone: "dark",
      featured: true,
    },
    {
      title: "Forms in Bronze",
      description: "A collection of figurative bronze sculpture by Théo Marchetti, cast in a small Vermont foundry using traditional lost-wax methods.",
      tone: "clay",
      featured: false,
    },
  ];

  const collectionRecords = collectionDefs.map((c, i) => ({
    id: newId(),
    slug: toSlug(c.title),
    title: c.title,
    description: c.description,
    coverImage: placeholder(`collection${i}`, 1400, 900, c.tone),
    isFeatured: c.featured,
    isPublished: true,
    order: i,
  }));
  await db.insert(collections).values(collectionRecords);

  function collectionByTitle(title) {
    return collectionRecords.find((c) => c.title === title);
  }

  // --- Offerings (commissions / studio services) ------------------------
  const offeringDefs = [
    {
      title: "Custom Portrait Commission",
      summary: "A painted or illustrated portrait made to order, worked closely with you through sketches and revisions.",
      description: "Our portrait commission process starts with a consultation on scale, medium, and reference material, followed by a preliminary sketch for approval before the final piece begins. Typical turnaround is 6 to 10 weeks depending on medium and size.",
      icon: "brush",
    },
    {
      title: "Illustration Commission",
      summary: "Editorial, personal, or brand illustration work in ink, digital color, or mixed media.",
      description: "Commissioned illustration for books, editorial features, album art, or personal projects. We scope the brief, timeline, and usage rights up front so there are no surprises on either side.",
      icon: "palette",
    },
    {
      title: "Art Consultation",
      summary: "A working session to help you select, place, and light artwork in a home or commercial space.",
      description: "A 90-minute session, in person or virtual, reviewing your space and existing collection to recommend pieces, framing, and placement that actually work with your light and layout.",
      icon: "compass",
    },
    {
      title: "Exhibition Collaboration",
      summary: "Partnering with galleries, cafés, and public spaces to curate and install a themed show.",
      description: "We work with venues to select a cohesive body of work from our represented artists, handle framing and installation logistics, and coordinate an opening event where appropriate.",
      icon: "gallery",
    },
    {
      title: "Art Licensing",
      summary: "Licensing existing work for print, packaging, or editorial use.",
      description: "Non-exclusive and exclusive licensing arrangements for use of an artist's existing catalogue in print runs, packaging design, or editorial features, with terms scoped per project.",
      icon: "scroll",
    },
    {
      title: "Framing & Installation",
      summary: "Archival framing and professional installation for purchased or commissioned work.",
      description: "Museum-grade, UV-protective framing matched to the piece and your space, plus professional installation for larger or heavier works.",
      icon: "frame",
    },
  ];

  const offeringRecords = offeringDefs.map((o, i) => ({
    id: newId(),
    slug: toSlug(o.title),
    title: o.title,
    summary: o.summary,
    description: o.description,
    icon: o.icon,
    order: i,
    isPublished: true,
  }));
  await db.insert(offerings).values(offeringRecords);

  // --- Artworks ------------------------------------------------------------
  const artworkDefs = [
    {
      title: "Morning Light, Kitchen Window",
      artist: "Naomi Kessler",
      category: "Painting",
      collection: "Quiet Interiors",
      medium: "Oil on linen",
      style: "Realism",
      dimensions: "24 x 30 in",
      year: 2024,
      price: 3200,
      availability: "AVAILABLE",
      summary: "A study of early light across a kitchen counter, painted over three sittings in a single week of clear weather.",
      description: "Part of the Quiet Interiors series, this painting captures a narrow window of morning light that Kessler returned to for three consecutive mornings, working directly from observation rather than photographic reference. The palette is deliberately restrained — mostly ochre, grey, and a single cool blue in the shadow — to keep the focus on the quality of light rather than the objects themselves.",
      tone: "warm",
    },
    {
      title: "Still Life with Blue Bowl",
      artist: "Naomi Kessler",
      category: "Painting",
      collection: "Quiet Interiors",
      medium: "Oil on canvas",
      style: "Realism",
      dimensions: "18 x 24 in",
      year: 2023,
      price: 2400,
      availability: "SOLD",
      summary: "A closely observed arrangement of fruit and ceramics, built up in thin, patient layers over several weeks.",
      description: "This piece began as a study in cool-versus-warm color temperature and became one of the most requested prints from the Quiet Interiors series. The blue bowl belonged to Kessler's grandmother and appears in several works from this period.",
      tone: "warm",
    },
    {
      title: "Untitled (Fold VII)",
      artist: "Idris Faulkner",
      category: "Mixed Media",
      collection: null,
      medium: "Acrylic and paper on panel",
      style: "Abstract",
      dimensions: "48 x 60 in",
      year: 2024,
      price: 6800,
      availability: "AVAILABLE",
      summary: "The seventh in an ongoing series exploring folded, layered planes of color built up over months of overpainting.",
      description: "Untitled (Fold VII) is built from more than forty individual layers of acrylic, each allowed to partially dry before the next was applied, with sections of collaged paper embedded roughly a third of the way through the process. The result rewards both close and distant viewing — the surface reads as flat color from across a room and as dense topography up close.",
      tone: "slate",
    },
    {
      title: "Rhythm Study No. 3",
      artist: "Idris Faulkner",
      category: "Painting",
      collection: null,
      medium: "Acrylic on canvas",
      style: "Abstract",
      dimensions: "36 x 36 in",
      year: 2023,
      price: 4200,
      availability: "AVAILABLE",
      summary: "A square-format study in repeated vertical bands, part of a smaller series exploring musical rhythm through paint.",
      description: "Faulkner developed this series while listening almost exclusively to minimalist composition, and the repeated, slightly irregular vertical bands are a direct visual analog to phrasing and rest in that music.",
      tone: "slate",
    },
    {
      title: "Low Tide, Nehalem Bay",
      artist: "Sana Okafor",
      category: "Photography",
      collection: "Coastal Fragments",
      medium: "Archival pigment print",
      style: "Documentary",
      dimensions: "20 x 30 in",
      year: 2024,
      price: 950,
      availability: "AVAILABLE",
      summary: "A wide tidal flat photographed at the lowest tide of the year, showing the skeletal remains of a decommissioned pier.",
      description: "Shot as part of the Coastal Fragments series documenting infrastructure loss along the Oregon coast, this image was taken during a single-day window when tide charts allowed access to the exposed flat. Printed in a limited edition of 25.",
      tone: "dark",
    },
    {
      title: "Net Repair, Early Season",
      artist: "Sana Okafor",
      category: "Photography",
      collection: "Coastal Fragments",
      medium: "Archival pigment print",
      style: "Documentary",
      dimensions: "16 x 24 in",
      year: 2023,
      price: 750,
      availability: "AVAILABLE",
      summary: "A fisherman repairing nets at the start of the season, photographed in a fishing town Okafor has returned to for four years.",
      description: "This portrait-adjacent documentary image is part of a longer relationship Okafor has built with a single fishing community, returning each season to photograph the same handful of families as the industry contracts around them.",
      tone: "dark",
    },
    {
      title: "Reclining Figure, Study II",
      artist: "Théo Marchetti",
      category: "Sculpture",
      collection: "Forms in Bronze",
      medium: "Cast bronze",
      style: "Figurative",
      dimensions: "14 x 22 x 9 in",
      year: 2022,
      price: 8500,
      availability: "AVAILABLE",
      summary: "A small-scale bronze study in the classical figurative tradition, cast using lost-wax method in a Vermont foundry.",
      description: "This piece is the second of three studies Marchetti made toward a larger commissioned work, and stands on its own as a complete piece. The patina was developed over several weeks using a traditional liver-of-sulfur process.",
      tone: "clay",
    },
    {
      title: "Salvage Torso",
      artist: "Théo Marchetti",
      category: "Sculpture",
      collection: "Forms in Bronze",
      medium: "Welded salvaged steel",
      style: "Contemporary",
      dimensions: "30 x 18 x 16 in",
      year: 2024,
      price: null,
      availability: "NOT_FOR_SALE",
      summary: "A figurative torso welded entirely from salvaged agricultural steel sourced from a decommissioned Vermont farm.",
      description: "Commissioned as a standing piece for a private collection and currently on loan for exhibition, this work is not available for purchase but is regularly shown as part of gallery exhibitions of Marchetti's material-driven practice.",
      tone: "clay",
    },
    {
      title: "Marigold, After the Rain",
      artist: "Priya Anand",
      category: "Illustration",
      collection: null,
      medium: "Ink and digital color",
      style: "Illustration",
      dimensions: "16 x 20 in (print)",
      year: 2024,
      price: 380,
      availability: "AVAILABLE",
      summary: "A hand-inked illustration with digital color, part of a personal series exploring monsoon imagery from Anand's childhood in Chennai.",
      description: "Originally drawn in ink on hot-press paper and colored digitally, this piece is available as a signed, limited archival print. The original ink drawing is held in the artist's personal collection and is not for sale.",
      tone: "light",
    },
    {
      title: "Study for a Book Cover",
      artist: "Priya Anand",
      category: "Illustration",
      collection: null,
      medium: "Ink on paper",
      style: "Illustration",
      dimensions: "11 x 14 in",
      year: 2023,
      price: 620,
      availability: "AVAILABLE",
      summary: "An unused cover study originally commissioned for a short-story collection, later released as a standalone piece.",
      description: "This piece began as one of three cover directions for a small-press short-story collection. Though a different direction was ultimately chosen for print, Anand felt the piece stood on its own and released the original ink drawing for sale.",
      tone: "light",
    },
  ];

  for (const [i, a] of artworkDefs.entries()) {
    const artist = artistByName(a.artist);
    const category = artworkCategories.find((c) => c.name === a.category);
    const collection = a.collection ? collectionByTitle(a.collection) : null;
    const artworkId = newId();

    await db.insert(artworks).values({
      id: artworkId,
      slug: toSlug(a.title),
      title: a.title,
      medium: a.medium,
      style: a.style,
      dimensions: a.dimensions,
      year: a.year,
      price: a.price,
      availability: a.availability,
      stock: a.availability === "AVAILABLE" ? 1 : 0,
      summary: a.summary,
      description: a.description,
      coverImage: placeholder(`art${i}`, 1200, 1500, a.tone),
      isFeatured: i < 4,
      isPublished: true,
      order: i,
      artistId: artist.id,
      categoryId: category?.id ?? null,
      collectionId: collection?.id ?? null,
    });

    await db.insert(artworkImages).values(
      Array.from({ length: 2 }).map((_, imgIndex) => ({
        id: newId(),
        artworkId,
        url: placeholder(`art${i}-${imgIndex}`, 1400, 1400, a.tone),
        altText: `${a.title} — detail view ${imgIndex + 1}`,
        order: imgIndex,
      }))
    );
  }

  // --- Blog posts (Art Journal) --------------------------------------------
  const blogDefs = [
    {
      title: "Inside Naomi Kessler's Providence Studio",
      excerpt: "A visit to the light-filled studio where the Quiet Interiors series took shape over eighteen months.",
      category: "Artist Stories",
      content:
        "Naomi Kessler's studio occupies the second floor of a converted mill building, with north-facing windows she credits for the consistent, diffuse light in her recent still lifes. She works most mornings between 7 and 11, a window she describes as non-negotiable regardless of deadline pressure, because the quality of light before noon is simply different from anything later in the day. Most paintings in the Quiet Interiors series took between two and four weeks, built up in thin layers with long drying periods between sessions rather than worked wet-into-wet.",
    },
    {
      title: "What Lost-Wax Casting Actually Involves",
      excerpt: "A plain-language walkthrough of how a bronze sculpture gets from clay to finished metal.",
      category: "Technique",
      content:
        "Lost-wax casting starts with a sculpture built in clay or wax, from which a mold is made. A wax replica is cast inside that mold, then coated in a ceramic shell and heated until the wax melts and drains away, leaving a hollow cavity in the exact shape of the original piece. Molten bronze is poured into that cavity, and once cooled, the ceramic shell is broken away to reveal the raw cast, which is then cleaned, welded if made in sections, and finished with a chemical patina. The entire process, from clay to finished patina, typically takes four to six weeks for a piece the size of Théo Marchetti's studio work.",
    },
    {
      title: "Coastal Fragments: Four Years in One Fishing Town",
      excerpt: "How a single photography series turned into a long-term documentary relationship.",
      category: "Exhibitions",
      content:
        "When Sana Okafor first visited the fishing town that would become the subject of Coastal Fragments, she expected to shoot for a single afternoon. Four years later, she has returned each season, building relationships with three families whose work she has documented through visible industry decline. The series will show as a solo exhibition this spring, its first full public showing after years of smaller group inclusions.",
    },
    {
      title: "Why We Still Do In-Person Consultations",
      excerpt: "On the limits of photographs when deciding where a painting actually belongs.",
      category: "Technique",
      content:
        "A photograph of a wall can tell you dimensions and rough color, but it can't tell you how the light in that room shifts across a day, or how a piece will read from the doorway versus up close. Most placement mistakes we see come from decisions made entirely from photos. An in-person or video walkthrough consultation takes longer up front but avoids the far more common problem of a piece that looks right in a photo and wrong in the room.",
    },
  ];

  for (const [i, post] of blogDefs.entries()) {
    const category = blogCategories.find((c) => c.name === post.category);
    await db.insert(blogPosts).values({
      id: newId(),
      slug: toSlug(post.title),
      title: post.title,
      excerpt: post.excerpt,
      content: post.content,
      coverImage: placeholder(`blog${i}`, 1200, 800, i % 2 === 0 ? "warm" : "slate"),
      isPublished: true,
      publishedAt: new Date(Date.now() - i * 1000 * 60 * 60 * 24 * 12).toISOString(),
      authorId: i % 2 === 0 ? adminId : editorId,
      categoryId: category?.id ?? null,
    });
  }

  // --- Testimonials --------------------------------------------------------
  const testimonialDefs = [
    { clientName: "Eleanor Whitcombe", clientRole: "Private Collector", quote: "We bought two of Naomi's still lifes for our dining room and the framing consultation alone was worth the trip. Everything arrived exactly as described.", rating: 5 },
    { clientName: "Marcus Chen", clientRole: "Gallery Director, Fieldhouse Arts", quote: "Ochre & Ash curated our spring group show in under six weeks, including installation. The artists they represent are consistently strong.", rating: 5 },
    { clientName: "Dana Osei", clientRole: "Private Collector", quote: "Commissioned a portrait through their custom portrait process — the sketch approval step meant zero surprises at the final reveal.", rating: 5 },
    { clientName: "Julian Petrakis", clientRole: "Restaurant Owner", quote: "Licensed two of Idris Faulkner's pieces for print in our new location. Clear terms, fast turnaround, no issues.", rating: 4 },
  ];
  await db.insert(testimonials).values(
    testimonialDefs.map((t, i) => ({ id: newId(), ...t, isPublished: true, order: i }))
  );

  // --- Site settings ---------------------------------------------------
  await db.insert(siteSettings).values([
    { key: "site_name", value: "Ochre & Ash Fine Art" },
    { key: "contact_email", value: "hello@ochreandash.gallery" },
    { key: "contact_phone", value: "+1 (401) 555-0173" },
    { key: "address", value: "42 Foundry Lane, Providence, RI 02903" },
    {
      key: "social_links",
      value: JSON.stringify({
        instagram: "https://instagram.com/ochreandash",
        pinterest: "https://pinterest.com/ochreandash",
        linkedin: "https://linkedin.com/company/ochreandash",
      }),
    },
  ]);

  console.log("Seed complete.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => client.close());
