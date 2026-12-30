# Publish ReBrand House and connect the GoDaddy domain

The repository stores your website code. A hosting service runs the website. GoDaddy keeps the domain registration and DNS. You do not transfer the domain to GitHub.

This project includes a Node.js server for contact/signup delivery and automatic YouTube updates. Use a Node web service rather than GitHub Pages or static-only hosting if you want these features to work.

## 1. Upload to GitHub

Use the GitHub account that should own the church website and create a private repository named `rebrandhouse-website`. Include the HTML pages, `public`, `src`, `server`, `content`, `package.json`, `package-lock.json`, `vite.config.js`, `.env.example`, and project documentation.

Do not upload `.env`, `node_modules`, `dist`, or mail-server passwords. The included `.gitignore` excludes them. A private repository can still power a public website.

## 2. Deploy the Node web service

Render is one supported option. These instructions do not create a service or authorize any hosting charge.

1. Sign in to Render and connect the GitHub account that owns the repository.
2. Choose **New → Web Service**, then select the website repository.
3. Choose **Node** as the runtime and `main` as the branch.
4. Set the build command to `npm ci && npm run build`.
5. Set the start command to `npm start`.
6. Use Node.js 22.12 or newer. Pin a supported version in Render's `NODE_VERSION` setting if needed.
7. Review the compute plan before creating the service. **Render's free web services block SMTP ports 465 and 587**, so the current email delivery requires an appropriate paid service or a separate change to an HTTPS email provider. Free services also sleep after inactivity and are intended for previews.
8. Add `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM` as private environment variables using the church email provider's settings. Do not put them in GitHub. Form requests go to `life@rebrandhouse.org`.
9. Deploy and test the temporary `onrender.com` address first. Verify the homepage, ministry pages, kids' game, newest YouTube upload, giving links, and live calendar. Verify actual form delivery in the church inbox after email is configured.

Do not change GoDaddy DNS until the hosted version is ready.

## 3. Connect rebrandhouse.org

1. In the hosting service, open **Settings → Custom Domains** and add `rebrandhouse.org`. Render also adds the corresponding `www` address and redirects it to the root domain.
2. Open GoDaddy's domain list, select `rebrandhouse.org`, and open its DNS records.
3. Save a copy of the existing records before changing the website destination.
4. Follow the exact records displayed by the hosting service. For Render, the typical website records are:

| Type | Name | Value |
| --- | --- | --- |
| A | @ | `216.24.57.1` — verify against the hosting dashboard at setup time |
| CNAME | www | The service's assigned hostname, such as `your-service.onrender.com` |

5. Replace conflicting website records for `@` and `www`; do not add a second competing record. If these website names have old AAAA records, remove those conflicting website IPv6 records when pointing them to Render. Do not remove unrelated email records or change nameservers.
6. Keep existing email MX records, SPF/DKIM/DMARC TXT records, and email-related CNAME records intact.
7. Return to the hosting dashboard and verify the domain. Wait for DNS propagation and the managed HTTPS certificate, then check both `https://rebrandhouse.org` and `https://www.rebrandhouse.org`.
8. Test contact and signup delivery again and confirm normal church email still works. Keep the former site available for rollback until the new site has been verified.

Future pushes to the linked deployment branch can trigger automatic redeployment. A repository upload by itself does not change the live domain.

## Official references

- [Deploy a Node service](https://render.com/docs/deploy-node-express-app)
- [Custom domains and HTTPS](https://render.com/docs/custom-domains)
- [DNS records for other providers, including GoDaddy](https://render.com/docs/configure-other-dns)
- [Free-service limitations, including SMTP](https://render.com/docs/free)
- [Set the Node.js version](https://render.com/docs/node-version)
