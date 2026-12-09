# mkdevforge website

The site for mkdevforge.com. It lists the mkdevforge tools and links to each one.

It is plain HTML, CSS and JavaScript in `public/`, with no build step.

## Run it locally

```sh
npx wrangler dev
```

## Add a tool

1. Copy a `<section class="tool">` in `public/index.html` and change its `id`, name, one-line description and details.
2. Add a `.tool:nth-child(5) .head` row to the wide-screen rules in `public/styles.css`, and change `repeat(4, auto)` to 5.
3. Every tool name is set to the same width. Add the name to `scripts/measure-slabs.mjs`, run it, and paste its output between the `slabs` markers in `public/styles.css`. The script's header says what it needs.

## Deploy

`npx wrangler deploy` uploads `public/` to Cloudflare Workers static assets. It serves `mkdevforge.com` and `www.mkdevforge.com`.

`public/_redirects` sends old `mkdevforge.com/blog/` and `/tags/` links to the blog.
