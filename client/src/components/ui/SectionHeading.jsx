export default function SectionHeading({ eyebrow, title, description, align = "left", className = "" }) {
  return (
    <div className={`${align === "center" ? "text-center mx-auto" : ""} max-w-2xl ${className}`}>
      {eyebrow && <p className="mb-3 text-sm font-medium text-brass-dark">{eyebrow}</p>}
      <h2 className="text-3xl sm:text-4xl font-medium leading-tight">{title}</h2>
      {description && <p className="mt-4 text-base leading-relaxed text-body">{description}</p>}
    </div>
  );
}
