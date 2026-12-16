import "server-only";
import sanitizeHtml from "sanitize-html";

export function sanitizeWordPressContent(html: string) {
  return sanitizeHtml(html, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, "img", "figure", "figcaption", "iframe"],
    allowedAttributes: {
      "*": ["id", "title"],
      a: ["href", "target", "rel"],
      img: ["src", "srcset", "sizes", "alt", "width", "height", "loading"],
      iframe: ["src", "width", "height", "allowfullscreen", "loading", "referrerpolicy", "sandbox"],
      ol: ["start", "reversed"],
      th: ["scope", "colspan", "rowspan"],
      td: ["colspan", "rowspan"],
    },
    allowedClasses: { "*": ["wp-block-*", "align*", "size-*", "language-*"] },
    allowedSchemes: ["http", "https"],
    allowedSchemesByTag: { a: ["http", "https", "mailto", "tel"], iframe: ["https"] },
    allowProtocolRelative: false,
    allowedIframeHostnames: ["www.youtube.com", "www.youtube-nocookie.com", "player.vimeo.com"],
    allowIframeRelativeUrls: false,
    exclusiveFilter: (frame) => (frame.tag === "iframe" || frame.tag === "img") && !frame.attribs.src && !frame.attribs.srcset,
    transformTags: {
      a: (tagName, attributes) => {
        const { target, rel, ...rest } = attributes;
        return { tagName, attribs: target === "_blank" ? { ...rest, target, rel: "noopener noreferrer" } : rest };
      },
      iframe: sanitizeHtml.simpleTransform("iframe", {
        loading: "lazy",
        referrerpolicy: "strict-origin-when-cross-origin",
        sandbox: "allow-scripts allow-same-origin allow-presentation",
      }),
    },
  });
}
