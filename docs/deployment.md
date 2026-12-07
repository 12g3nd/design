# Publish on GitHub Pages

Target repository: `12g3nd/design`.

Target public URL: `https://design.jarabana.com/`.

This guide describes setup. It is not evidence that the repository, deployment, or DNS records already exist.

## Repository and workflow

1. Create the public `design` repository in the `12g3nd` account, or open that repository if it already exists. Keep this project separate from the existing personal-site repository.
2. Commit this project's source files and push the `main` branch. Include `data/`, `src/`, `public/`, `scripts/`, `package.json`, and `.github/workflows/pages.yml`. Keep generated `dist/`, local preview state, and credentials out of the commit.
3. Open **Settings → Pages → Build and deployment** and select **GitHub Actions**.
4. Run **Check and publish directory** from the Actions tab, or push another commit to `main`.

The workflow uses Node 24, validates the catalogue, builds static output, uploads `dist/`, and deploys it in a separate job. Pull requests only run checks and build. It needs no repository secrets or package installation. Review the final workflow result and the URL GitHub returns before reporting a successful deployment.

The workflow follows GitHub's [custom Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) and the official [upload](https://github.com/actions/upload-pages-artifact) and [deployment](https://github.com/actions/deploy-pages) actions.

## Custom subdomain

In the new repository's **Settings → Pages**, set the custom domain to `design.jarabana.com`. Configure this in GitHub before changing DNS. If GitHub offers domain verification, follow its [domain verification guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages).

At the DNS provider for `jarabana.com`, add the following record for this subdomain:

| Type | Name / host | Target |
| --- | --- | --- |
| CNAME | `design` | `12g3nd.github.io` |

The CNAME target contains no protocol, path, or repository name. Leave the apex and other existing subdomain records unchanged. If `design` already has a record, inspect its purpose before replacing it.

`public/CNAME` records the intended host in the build output, but a custom Actions deployment still requires the domain in repository settings. GitHub ignores that file for configuring domains with custom workflows. See [GitHub's custom-domain documentation](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).

After DNS resolves and GitHub has issued the certificate, enable **Enforce HTTPS**. In Windows PowerShell, DNS can be checked with:

```powershell
Resolve-DnsName design.jarabana.com -Type CNAME
```

Verify the final HTTPS page, one preview image, search, a resource detail, and a copied reference pack. Check a narrow viewport as well.

## Later updates

Change source files, run `npm run check` and `npm run build`, then push to `main`. The same workflow publishes the new version. To reverse a bad content or code update, revert its commit and let the workflow rebuild.

The current architecture can also be hosted elsewhere by publishing `dist/`; it has no server-side runtime.
