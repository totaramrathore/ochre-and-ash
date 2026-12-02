import { useEffect } from "react";

const SITE_NAME = "Ochre & Ash";

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

// Sets the document title, meta description, Open Graph tags, canonical URL,
// and optional JSON-LD structured data for the current page. Pass a falsy
// `title` while data is still loading to leave the previous values alone.
// (Crawlers that execute JavaScript, including Google's, see these values;
// a pre-rendering step would be needed for crawlers that don't — see README.)
export function usePageMeta({ title, description, image, jsonLd }) {
  const jsonLdText = jsonLd ? JSON.stringify(jsonLd) : null;

  useEffect(() => {
    if (!title) return;

    const fullTitle = title.includes(SITE_NAME) ? title : `${title} — ${SITE_NAME}`;
    document.title = fullTitle;

    if (description) {
      setMeta("name", "description", description);
      setMeta("property", "og:description", description);
    }
    setMeta("property", "og:title", fullTitle);
    if (image && !image.startsWith("data:")) setMeta("property", "og:image", image);
    setCanonical(`${window.location.origin}${window.location.pathname}`);

    let script = null;
    if (jsonLdText) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.text = jsonLdText;
      document.head.appendChild(script);
    }
    return () => {
      if (script) script.remove();
    };
  }, [title, description, image, jsonLdText]);
}
