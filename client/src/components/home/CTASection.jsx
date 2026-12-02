import Container from "../ui/Container.jsx";
import Button from "../ui/Button.jsx";

export default function CTASection() {
  return (
    <section className="bg-brass/10 py-20">
      <Container className="flex flex-col items-center gap-6 text-center">
        <h2 className="max-w-xl text-3xl font-medium leading-tight sm:text-4xl">
          Looking for a specific piece, or a commission?
        </h2>
        <p className="max-w-md text-body">
          Tell us what you have in mind and we'll point you to the right artist or work — no
          obligation, just a clear next step.
        </p>
        <Button to="/contact" variant="primary">
          Get in touch
        </Button>
      </Container>
    </section>
  );
}
