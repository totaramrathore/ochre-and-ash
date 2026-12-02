import { Link } from "react-router-dom";

const VARIANTS = {
  primary: "bg-brass text-charcoal hover:bg-brass-dark hover:text-white",
  outline: "border border-current text-current hover:bg-black/5",
  outlineLight: "border border-white/70 text-white hover:bg-white/10",
  ghost: "text-heading hover:bg-black/5",
};

export default function Button({
  to,
  href,
  variant = "primary",
  className = "",
  children,
  disabled,
  ...rest
}) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTS[variant]} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <button className={classes} disabled={disabled} {...rest}>
      {children}
    </button>
  );
}
