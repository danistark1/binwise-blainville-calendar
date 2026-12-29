# GitHub Pages

BinWise is prepared for GitHub Pages as a project site at `https://danistark1.github.io/binwise-blainville-calendar/`. The normal Manus Preview continues to use the site root; only the Pages build uses the repository subpath.

## Publish from `main` / `docs`

1. Run `pnpm build:pages`. This builds the static application with the correct Pages base path, copies the result into `docs/`, and writes `.nojekyll`.
2. Commit and push the updated `docs/` directory to `main` along with source changes.
3. In the GitHub repository, open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select branch **main** and folder **/docs**, then click **Save**.
4. After GitHub finishes its Pages build, open the project-site URL above.

The Pages output is generated, not edited by hand. Re-run `pnpm build:pages` after changing the app and before pushing so that `docs/` stays in sync.

The application has no server-side schedule storage. Schedules entered in the in-app editor stay in that browser unless exported, shared and included in a new site build. The GitHub repository being private does not make a published Pages site private; GitHub notes that Pages sites are public, where the account plan permits Pages for private repositories. Keep secrets and private data out of the published files.

See GitHub's [publishing source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) for the branch-and-folder settings.
