# Studio Droptail website

The Studio Droptail website, built with [SvelteKit](https://svelte.dev/docs/kit) and hosted on [Netlify](https://www.netlify.com/).

## Running it locally

You need [Node.js](https://nodejs.org/) installed.

```sh
npm install      # first time only
npm run dev      # start a local dev server
npm run dev -- --open   # same, and open it in your browser
```

Other useful commands:

```sh
npm run check    # type-check the project
npm run build    # create a production build
npm run preview  # preview the production build locally
```

## Making changes

Every change to `main` goes live automatically, so please **don't push directly to `main`**. Use a pull request so the change can be previewed first:

1. **Create a branch** from `main`, for example `update-contact-page`.
2. **Make your changes** and push the branch to GitHub.
3. **Open a pull request** into `main`.
4. **Check the Deploy Preview.** Netlify builds your branch and adds a preview link to the pull request (it looks like `deploy-preview-12--<site>.netlify.app`). Each new push to the branch updates the preview.
5. **Merge** once the preview looks right.
6. **It deploys automatically.** Netlify rebuilds `main`, and the live site updates within a minute or two.

### If the Deploy Preview doesn't appear

- On private repos, Netlify may block or hold a deploy for approval when it comes from someone who isn't a member of the Netlify team. Ask the site owner to approve it in Netlify, or to add you to the team.
- If the build fails, open the preview's deploy log from the pull request to see the error. Running `npm run build` locally usually reproduces it.

## Hosting

- The site deploys from the `main` branch using `@sveltejs/adapter-netlify`.
- Build settings, the domain and environment variables are managed in the Netlify dashboard. Ask the site owner if you need access.
