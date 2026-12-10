# M. Rafli Mukhsin · Portfolio

Personal portfolio of M. Rafli Mukhsin, an Information Systems student and fullstack developer based in Yogyakarta, Indonesia.

**Live site:** https://raflimukhsin.github.io/

## What's inside

- **Hero:** a planet made of gold particles, rendered with raw WebGL. It places itself in the largest free space so it never covers the text.
- **Selected work:** a deck of project cards that deals out on click. Each card opens a dialog with the project details and its GitHub link.
- **What I can build:** a gold band with a small 3D sculpture, raymarched in a WebGL shader.
- **Behind the screen:** an About section whose words light up as you scroll, next to a profile card that flips from a line drawing to the photo and skills.
- **Let's talk:** email, phone and social links, with a copy-to-clipboard button for the email address.

Motion can be paused from the hero, and the site respects the system's reduced-motion setting.

## Built with

- [React 19](https://react.dev/)
- [Vite](https://vite.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- WebGL (hand-written GLSL shaders, no 3D library)

## Run it locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Then open http://localhost:5173/.

Other scripts:

| Command | What it does |
|---|---|
| `npm run build` | Builds the production site into `dist/` |
| `npm run preview` | Serves the built site locally |
| `npm run lint` | Checks the code with ESLint |

## Editing the content

All personal details, skills, social links and projects live in [`src/data/profile.js`](src/data/profile.js). Images go in [`public/`](public/).

## Deployment

Every push to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which lints, builds and publishes the site to GitHub Pages. In the repository settings, **Pages → Source** must be set to **GitHub Actions**.
