/**
 * Markdown to HTML on the server. The browser converter cleans the result with DOMPurify, which needs a DOM,
 * so here nothing unsafe is produced in the first place: raw HTML is shown as text and only web, mail and
 * relative links are kept.
 */
import { Marked } from "marked";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const safeUrl = (href: string) => {
  // Browsers ignore control characters and spaces inside a scheme ("java\tscript:").
  const compact = href.replace(/[\u0000- ]/g, "");
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(compact)?.[1]?.toLowerCase();
  return !scheme || scheme === "http" || scheme === "https" || scheme === "mailto";
};

const marked = new Marked({
  gfm: true,
  breaks: false,
  async: false,
  renderer: {
    html: ({ text }) => esc(text),
    link({ href, title, tokens }) {
      const label = this.parser.parseInline(tokens);
      return safeUrl(href) ? `<a href="${esc(href)}"${title ? ` title="${esc(title)}"` : ""}>${label}</a>` : label;
    },
    image({ href, title, text }) {
      return safeUrl(href) ? `<img src="${esc(href)}" alt="${esc(text)}"${title ? ` title="${esc(title)}"` : ""}>` : esc(text);
    },
  },
});

export const safeMarkdownToHtml = (markdown: string): string => marked.parse(markdown) as string;
