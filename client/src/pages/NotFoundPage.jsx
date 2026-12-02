
import Container from "../components/ui/Container.jsx";
import Button from "../components/ui/Button.jsx";
import { usePageMeta } from "../hooks/usePageMeta.js";

export default function NotFoundPage() {
  usePageMeta({ title: "Page not found", description: "The page you're looking for doesn't exist." });

  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <p className="font-display text-6xl font-medium text-brass-dark">404</p>
      <h1 className="mt-4 text-3xl font-medium">We couldn't find that page</h1>
      <p className="mt-3 max-w-md text-body">
        The page you're looking for may have been moved or no longer exists. Let's get you back on track.
      </p>
      <div className="mt-8 flex gap-4">
        <Button to="/" variant="primary">
          Back to home
        </Button>
        <Button to="/contact" variant="outline" className="border-heading text-heading">
          Contact us
        </Button>
      </div>
    </Container>
  );
}
