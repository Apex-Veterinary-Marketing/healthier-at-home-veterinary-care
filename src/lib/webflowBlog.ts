// Blog cards and templates in the live Webflow site's markup (src/webflow/blog-*.html).
import type { CollectionEntry } from "astro:content";
import { getImage } from "astro:assets";
import { postHref } from "./data/blog";
import indexTemplate from "../webflow/blog-index.html?raw";
import postTemplate from "../webflow/blog-post.html?raw";

export { indexTemplate, postTemplate };

/** Webflow's "MMMM D, YYYY" date, in UTC (posts are dated T00:00Z). */
export const wfDate = (d: Date) => d.toLocaleDateString("en-US", { timeZone: "UTC", year: "numeric", month: "long", day: "numeric" });

/** The live post template shows the item's last-published date in the site timezone (Webflow: US/Indiana-Starke). */
export const wfPostDate = (post: CollectionEntry<"blog">) => {
  const lp = post.data.webflowLastPublished;
  return lp ? new Date(lp).toLocaleDateString("en-US", { timeZone: "America/Indiana/Knox", year: "numeric", month: "long", day: "numeric" }) : wfDate(post.data.pubDate);
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function thumbUrl(post: CollectionEntry<"blog">, width = 1080) {
  const t = post.data.postThumbnail;
  if (!t) return "";
  return (await getImage({ src: t, width: Math.min(width, t.width) })).src;
}

/** One card, exactly as Webflow renders a Blogs collection item. href "#" = the live "Our Latest Stories"
 *  list on post pages, whose cards are not linked on the live site. */
export async function card(post: CollectionEntry<"blog">, href: string = postHref(post)) {
  const img = await thumbUrl(post, 800);
  const summary = post.data.postSummary ?? "";
  return (
    `<div role="listitem" class="blog-posts-card w-dyn-item"><a href="${href}" class="blog-post-wrapper w-inline-block">` +
    (img ? `<img src="${img}" loading="lazy" alt="" class="blog-post-image">` : `<img src="" loading="lazy" alt="" class="blog-post-image w-dyn-bind-empty">`) +
    `<div class="card-content"><div class="blog-post-date">${wfDate(post.data.pubDate)}</div><h2 class="blog-post-title">${esc(post.data.name)}</h2>` +
    (summary ? `<p>${esc(summary)}</p>` : `<p class="w-dyn-bind-empty"></p>`) +
    `<div class="read-more-wrap"><div class="read-more-link">Read More →</div></div></div></a></div>`
  );
}

/** The live /blog list: the 10 most recent posts (its collection-list limit), 2 per page. */
export const BLOG_LIMIT = 10;
export const BLOG_PER_PAGE = 2;
export const blogPageHref = (n: number) => (n <= 1 ? "/blog" : `/blog/page/${n}`);

/** Webflow's pagination block (Previous / Next buttons) for page n of total. */
export function pager(n: number, total: number) {
  const prev = n > 1
    ? `<a href="${blogPageHref(n - 1)}" aria-label="Previous Page" class="w-pagination-previous button button-color"><svg class="w-pagination-previous-icon" height="12px" width="12px" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" transform="translate(0, 1)"><path fill="none" stroke="currentColor" fill-rule="evenodd" d="M8 10L4 6l4-4"></path></svg><div class="w-inline-block">Previous</div></a>`
    : "";
  const next = n < total
    ? `<a href="${blogPageHref(n + 1)}" aria-label="Next Page" class="w-pagination-next button button-color"><div class="w-inline-block">Next</div><svg class="w-pagination-next-icon" height="12px" width="12px" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" transform="translate(0, 1)"><path fill="none" stroke="currentColor" fill-rule="evenodd" d="M4 2l4 4-4 4"></path></svg></a>`
    : "";
  // Webflow also prerenders the next page from inside the wrapper
  const prerender = n < total ? `<link rel="prerender" href="${blogPageHref(n + 1)}">` : "";
  return `<div role="navigation" aria-label="List" class="w-pagination-wrapper mt-4">${prev}${next}${prerender}</div>`;
}
