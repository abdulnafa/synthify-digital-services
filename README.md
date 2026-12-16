# Synthify Digital

A single-page website presenting web development services by Syntifyy. The six services and featured project previews draw on the linked portfolio. Synthify’s Dubai team handles project inquiries. The dark navy and logo-blue identity uses the Synthify mark and an original metallic ribbon illustration.

[Open the website](https://abdulnafa.github.io/synthify-digital-services/) · [Browse the full portfolio](https://abdulnafaportfolio.online/portfolio)

## Development

Use Node.js 22. Install packages with `npm ci`, start the development server with `npm run dev`, or build the production site with `npm run build`. GitHub Actions publishes the production build to GitHub Pages when main changes.

The site uses React, Vite, Motion and Lucide. Service descriptions, project links and inquiry details live in `src/content.js`. The contact action opens [Synthify’s UAE contact page](https://synthify.ae/contact-us/). The contact section also provides direct email and phone links.

## Design references

Ten service studios informed the design. The site uses its own copy, identity and project material.

| Reference | Idea applied |
| --- | --- |
| [Clay](https://clay.global/) | Describe a service through what the client receives. |
| [Instrument](https://www.instrument.com/) | Put services, work and contact within immediate reach. |
| [Huge](https://www.hugeinc.com/) | Give visitors distinct paths to services and projects. |
| [Work & Co](https://www.work.co/) | Lead with a specific proposition and show named work. |
| [Metalab](https://www.metalab.com/) | Keep the headline concise and interaction optional. |
| [Locomotive](https://locomotive.ca/en) | Use a brief, coordinated type entrance. |
| [ustwo](https://ustwo.com/) | Explain the context of each project. |
| [Ramotion](https://www.ramotion.com/) | Group capabilities by deliverable. |
| [AKQA](https://www.akqa.com/) | Link individual projects as well as the complete portfolio. |
| [DEPT](https://www.dept.global/) | Give project inquiries a clear destination. |

## Browser checks

Run `npm run build` and `npm run preview`, then `node testing/browser-qa.mjs` in a second terminal. Set `BASE_URL` to check a different deployment and `SAVE_SCREENSHOTS=0` for a smoke-only run. The script uses Playwright with an installed Chrome or Edge, or Playwright Chromium.

It checks five screen widths, six service panels, the mobile menu, keyboard controls, reduced motion, images, links, and browser errors. Representative screenshots are kept in `testing/`.
