# Reddit Homepage Clone + Dark Mode

A Reddit-style homepage built with **plain HTML, CSS and JavaScript** (no frameworks, libraries or preprocessors).

## Run it
Keep all files in the same folder and open `index.html` in a browser (the page needs `style.css` and `script.js` next to it). Or serve it: `python3 -m http.server` then visit `http://localhost:8000`.
Live demo (GitHub Pages):`https://kiths-bit.github.io/reddit-clone/`

## Features
- Reddit layout: sticky top bar with search, community sidebar, feed, "Home" info card; responsive (sidebars hide on small screens)
- 6 posts, each with user, community, timestamp, text/image, upvote/downvote, comments, share, save
- Working interactions: voting (toggle), add comments, copy share link, save, create post, search, sort (Best/Hot/New/Top), community filter
- **Dark mode** toggle: persisted in `localStorage`; first visit follows the OS `prefers-color-scheme`
- Votes, saves, comments and new posts persist across reloads (`Reset demo data` clears them)

## Approach
- **Theming:** all colours are CSS variables on `:root`; `[data-theme="dark"]` overrides them. The toggle only changes `data-theme` on `<html>`. A tiny inline script in `<head>` applies the saved theme before first paint to avoid a white flash.
- **State:** a single `posts` array plus a small `state` object; every action updates the data, saves to `localStorage`, then re-renders. Event delegation handles clicks on the feed.
- **Safety:** all user text goes through an `esc()` function to prevent HTML injection.
- **Images:** generated as inline SVG data-URIs, so the project works offline with no external assets.

## Challenges
- Avoiding the flash of the wrong theme on load (solved with the head script).
- Keeping the comment box open after re-rendering (solved by tracking open posts in a `Set`).
- Reproducing Reddit's feel without a framework or library, using CSS grid and variables.

## Limitations
No backend, accounts or real Reddit data. Everything is local to the browser.
