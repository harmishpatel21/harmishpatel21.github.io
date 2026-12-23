# harmishpatel21.github.io

Personal site of Harmish Patel. One page, built with Vite, React and TypeScript.

## Run it

```bash
npm install
npm run dev
```

## Change the content

- Experience, projects, skills, education and posts: `src/data/*.json`
- Intro, links and page structure: `src/App.tsx`
- Illustrations: `Conveyor.tsx` (top of page), `StepArt.tsx` and `ProjectArt.tsx` in `src/components`
- Colours and layout: `src/styles/index.css`

Posts come from Medium when `VITE_MEDIUM_USERNAME` (and, if needed, `VITE_MEDIUM_PROXY`) is set, and from `src/data/blogs.json` otherwise.

## Publish

Pushing to `main` builds and deploys the site through GitHub Actions. Anything named `VITE_` is public in the built site, so never put a token in one.
