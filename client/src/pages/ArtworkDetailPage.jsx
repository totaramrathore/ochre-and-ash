import { useState } from "react";
import { useParams, Link, useNavigate, useLocation } from "react-router-dom";
import Container from "../components/ui/Container.jsx";
import LoadingState from "../components/ui/LoadingState.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import Button from "../components/ui/Button.jsx";
import ArtworkCard from "../components/artworks/ArtworkCard.jsx";
import ResponsiveImage from "../components/ui/ResponsiveImage.jsx";
import { useArtwork } from "../hooks/useArtworks.js";
import { formatPrice, formatAvailability } from "../utils/formatters.js";
import NotFoundPage from "./NotFoundPage.jsx";
import { usePageMeta } from "../hooks/usePageMeta.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useAddToCart, useCart } from "../hooks/useCart.js";

export default function ArtworkDetailPage() {
  const { slug } = useParams();
  const { data: artwork, isLoading, isError, error, refetch } = useArtwork(slug);
  const [selection, setSelection] = useState({ slug: null, image: null });
  const [quantity, setQuantity] = useState(1);
  const { user } = useAuth();
  const { cart } = useCart();
  const addToCart = useAddToCart();
  const navigate = useNavigate();
  const location = useLocation();

  usePageMeta({
    title: artwork && `${artwork.title} by ${artwork.artistName}`,
    description: artwork && `${artwork.title} (${artwork.year}), ${artwork.medium}${artwork.dimensions ? `, ${artwork.dimensions}` : ""}. ${artwork.summary}`,
    image: artwork?.coverImage,
    jsonLd: artwork && {
      "@context": "https://schema.org",
      "@type": "VisualArtwork",
      name: artwork.title,
      creator: { "@type": "Person", name: artwork.artistName },
      artMedium: artwork.medium,
      dateCreated: String(artwork.year),
      description: artwork.summary,
      ...(artwork.price != null && artwork.availability === "AVAILABLE"
        ? { offers: { "@type": "Offer", price: artwork.price, priceCurrency: "USD", availability: "https://schema.org/InStock" } }
        : {}),
    },
  });


  if (isLoading) return <Container className="py-24"><LoadingState rows={1} /></Container>;
  if (isError && error?.status === 404) return <NotFoundPage />;
  if (isError) return <Container className="py-24"><ErrorState onRetry={refetch} /></Container>;

  const gallery = [{ id: "cover", url: artwork.coverImage, altText: artwork.title }, ...artwork.images];
  const selectedImage = selection.slug === artwork.slug ? selection.image : null;
  const activeImage = selectedImage || gallery[0];
  const canEnquire = artwork.availability !== "SOLD";
  const stock = artwork.stock ?? 1;
  const canBuy = artwork.availability === "AVAILABLE" && artwork.price != null && stock > 0;
  const inCart = cart.items.find((i) => i.artworkId === artwork.id);
  const maxQty = Math.max(1, stock - (inCart?.quantity ?? 0));

  function handleAddToCart() {
    if (!user) {
      navigate("/login", { state: { from: location.pathname } });
      return;
    }
    addToCart.mutate({ artworkId: artwork.id, quantity: Math.min(quantity, maxQty) });
  }
  const enquiryParams = new URLSearchParams({
    type: "Purchase enquiry",
    artwork: artwork.title,
  }).toString();

  return (
    <>
      <section className="py-12">
        <Container>
          <Link to="/gallery" className="text-sm text-brass-dark hover:underline">
            ← Back to gallery
          </Link>

          <div className="mt-8 grid gap-12 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <div className="overflow-hidden rounded-3xl bg-surface">
                <ResponsiveImage
                  src={activeImage.url}
                  alt={activeImage.altText}
                  priority
                  sizes="(min-width: 1024px) 60vw, 100vw"
                  className="h-full w-full object-cover"
                />
              </div>

              {gallery.length > 1 && (
                <ul className="mt-4 grid grid-cols-4 gap-3">
                  {gallery.map((img) => (
                    <li key={img.id}>
                      <button
                        type="button"
                        onClick={() => setSelection({ slug: artwork.slug, image: img })}
                        aria-label={`View image: ${img.altText}`}
                        aria-pressed={activeImage.id === img.id}
                        className={`block aspect-square w-full overflow-hidden rounded-xl border-2 ${
                          activeImage.id === img.id ? "border-brass" : "border-transparent"
                        }`}
                      >
                        <ResponsiveImage src={img.url} alt="" sizes="160px" className="h-full w-full object-cover" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="lg:col-span-2">
              {artwork.categoryName && (
                <p className="text-xs font-medium uppercase tracking-wide text-brass-dark">{artwork.categoryName}</p>
              )}
              <h1 className="mt-2 text-3xl font-medium leading-tight sm:text-4xl">{artwork.title}</h1>
              <p className="mt-2 text-base text-body">
                by{" "}
                <Link to={`/artists/${artwork.artistSlug}`} className="font-medium text-heading underline underline-offset-4 hover:text-brass-dark">
                  {artwork.artistName}
                </Link>
              </p>

              <p className="mt-6 text-2xl font-medium text-heading">
                {artwork.availability === "NOT_FOR_SALE" ? "Not for sale" : formatPrice(artwork.price)}
              </p>
              <p className="mt-1 text-sm text-muted">{formatAvailability(artwork.availability)}</p>

              <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-border py-6 text-sm">
                <Fact label="Medium" value={artwork.medium} />
                {artwork.style && <Fact label="Style" value={artwork.style} />}
                {artwork.dimensions && <Fact label="Dimensions" value={artwork.dimensions} />}
                <Fact label="Year" value={artwork.year} />
                {artwork.collectionTitle && (
                  <div className="col-span-2">
                    <dt className="text-xs uppercase tracking-wide text-muted">Collection</dt>
                    <dd className="mt-1 font-medium text-heading">
                      <Link to={`/collections/${artwork.collectionSlug}`} className="underline underline-offset-4 hover:text-brass-dark">
                        {artwork.collectionTitle}
                      </Link>
                    </dd>
                  </div>
                )}
              </dl>

              <p className="mt-6 leading-relaxed text-body">{artwork.description}</p>

              <div className="mt-8 space-y-3">
                {canBuy && (
                  <>
                    {stock > 1 && (
                      <label className="flex items-center gap-3 text-sm text-heading">
                        Quantity
                        <select
                          value={Math.min(quantity, maxQty)}
                          onChange={(e) => setQuantity(Number(e.target.value))}
                          className="rounded-lg border border-border px-3 py-2"
                          disabled={maxQty < 1 || (inCart && maxQty === 0)}
                        >
                          {Array.from({ length: Math.min(maxQty, 10) }, (_, i) => i + 1).map((n) => (
                            <option key={n} value={n}>{n}</option>
                          ))}
                        </select>
                        <span className="text-xs text-muted">{stock} in stock</span>
                      </label>
                    )}
                    <div className="flex flex-wrap items-center gap-3">
                      <Button
                        type="button"
                        variant="primary"
                        onClick={handleAddToCart}
                        disabled={addToCart.isPending || (inCart && inCart.quantity >= stock)}
                        className="w-full sm:w-auto"
                      >
                        {addToCart.isPending ? "Adding…" : inCart && inCart.quantity >= stock ? "In your cart" : "Add to cart"}
                      </Button>
                      {inCart && (
                        <Link to="/cart" className="text-sm font-medium text-brass-dark underline underline-offset-4">
                          View cart ({inCart.quantity})
                        </Link>
                      )}
                    </div>
                    {addToCart.isSuccess && !addToCart.isPending && (
                      <p role="status" className="text-sm text-success">Added to your cart.</p>
                    )}
                    {addToCart.isError && (
                      <p role="alert" className="text-sm text-error">{addToCart.error.message}</p>
                    )}
                  </>
                )}
                {canEnquire ? (
                  <Button to={`/contact?${enquiryParams}`} variant={canBuy ? "outline" : "primary"} className="w-full sm:w-auto">
                    Enquire about this piece
                  </Button>
                ) : (
                  <p className="rounded-xl bg-surface px-4 py-3 text-sm text-body">
                    This piece has sold. <Link to="/contact" className="font-medium text-brass-dark underline">Ask about similar work.</Link>
                  </p>
                )}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {artwork.relatedArtworks?.length > 0 && (
        <section className="border-t border-border bg-surface py-16">
          <Container>
            <h2 className="text-2xl font-medium">More by {artwork.artistName}</h2>
            <div className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {artwork.relatedArtworks.map((related) => (
                <ArtworkCard key={related.id} artwork={{ ...related, artistName: artwork.artistName }} />
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}

function Fact({ label, value }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-muted">{label}</dt>
      <dd className="mt-1 font-medium text-heading">{value}</dd>
    </div>
  );
}
