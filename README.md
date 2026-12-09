# mkdevforge website

The site for mkdevforge.com. It lists the mkdevforge tools and links to each one.

It is plain HTML, CSS and JavaScript in `public/`, with no build step.

## Run it locally

```sh
npx wrangler dev
```

## Add a tool

1. Add a button to `.picker` in `public/index.html`. `data-command` is the install command. `data-about` is the one-line description. `data-width` is the font width of the name on the anvil, from 50 to 150. Choose a width that fits the anvil's face.
2. Add a `<section>` inside `.tools` whose `id` matches the button's `data-tool`.

## Deploy

`npx wrangler deploy` uploads `public/` to Cloudflare Workers static assets.

`public/_redirects` sends old `mkdevforge.com/blog/` and `/tags/` links to the blog.
