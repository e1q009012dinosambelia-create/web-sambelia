import sanitizeHtml from "sanitize-html";
import { toHtml } from "@/lib/rich-shared";

// Membersihkan HTML dari editor admin sebelum ditampilkan di website
const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: ["p", "div", "br", "span", "b", "strong", "i", "em", "u", "s", "strike", "h2", "h3", "h4",
    "ul", "ol", "li", "a", "blockquote", "font", "hr"],
  allowedAttributes: { a: ["href", "target", "rel"], font: ["face", "size", "color"], "*": ["style"] },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedStyles: {
    "*": {
      "text-align": [/^(left|right|center|justify|start|end)$/],
      "font-family": [/^[\w\s"',-]+$/],
      "font-size": [/^(xx-small|x-small|small|medium|large|x-large|xx-large|xxx-large|\d+(\.\d+)?(px|em|rem|%))$/],
      "color": [/^#[0-9a-f]{3,8}$/i, /^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(,\s*[\d.]+\s*)?\)$/],
      "font-weight": [/^(bold|normal|bolder|lighter|\d{3})$/],
      "font-style": [/^(italic|normal)$/],
      "text-decoration": [/^[\w\s-]+$/],
      "text-decoration-line": [/^[\w\s-]+$/],
    },
  },
  transformTags: { a: sanitizeHtml.simpleTransform("a", { target: "_blank", rel: "noopener" }) },
};

export const renderRich = (v: string) => sanitizeHtml(toHtml(v || ""), OPTIONS);
