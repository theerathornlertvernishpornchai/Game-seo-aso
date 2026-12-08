# Production deployment

The app runs as a standalone Next.js server behind Nginx. Nginx serves game bundles from a separate origin (`games.galaxsys.asia`), while a systemd timer syncs published bundles from News Intake every 10 minutes.

## GitHub Actions

The workflow at `.github/workflows/playroom.yml` builds and lints on pushes to `main` and `feature/game-portal`, checks pull requests to `main`, and deploys after a push or manual workflow run. Add these repository settings before enabling deployment:

| Kind | Name | Value |
| --- | --- | --- |
| Actions secret | `DEPLOY_SSH_KEY` | Private key for a restricted `playroom-deploy` SSH account |
| Actions variable | `DEPLOY_HOST` | Server IP or hostname |
| Actions variable | `DEPLOY_PORT` | SSH port, currently `2299` |
| Actions variable | `DEPLOY_USER` | `playroom-deploy` |
| Actions variable | `DEPLOY_KNOWN_HOSTS` | Pinned SSH host-key line for this server |

The deploy account should only be able to write under `/var/www/playroom/releases` and run `sudo /usr/bin/systemctl restart playroom.service`. Do not use the root password as a GitHub secret.

## Server setup

1. Install Node.js 22, Nginx, and `rsync` on the Ubuntu server.
2. Create system users `playroom` (service) and `playroom-deploy` (deployment). Add `playroom-deploy` to the `playroom` group, then create `/var/www/playroom/releases` and `/var/www/playroom/shared/games`. The service user must be able to write the game directory; Nginx must be able to read it. The release directory must be writable by `playroom-deploy` and group-readable/writable by `playroom`.
3. Install `systemd/playroom.service`, `systemd/playroom-sync.service`, and `systemd/playroom-sync.timer` under `/etc/systemd/system/`.
4. Create `/etc/playroom/portal.env` owned by root and readable by the `playroom` group:

   ```dotenv
   NEWS_INTAKE_BASE_URL=https://bluedragon-th.xyz
   NEWS_INTAKE_API_KEY=<consumer key>
   GAMES_ORIGIN=https://games.galaxsys.asia
   ```

5. Install `nginx/playroom.conf` under `/etc/nginx/sites-available/`, enable it, then run `nginx -t` and reload Nginx.
6. Add a sudoers rule for `playroom-deploy` that permits only restarting `playroom.service`.
7. Enable the service and timer, run the first game sync, and confirm the app responds on `127.0.0.1:3000`.

## Domain

Cloudflare currently reports `galaxsys.asia` as `Pending` and has no DNS records for it. Once Nginx is ready, add `A` records for `@` and `games` pointing to the server, plus `CNAME www` pointing to `galaxsys.asia`. The registrar must then delegate the domain to the two nameservers assigned by Cloudflare. Until delegation changes, Cloudflare DNS records will not be public. After DNS resolves, issue TLS certificates for `galaxsys.asia`, `www.galaxsys.asia`, and `games.galaxsys.asia`, then enable Cloudflare proxying and strict TLS.

## Release contents

The workflow deploys only the standalone app, Next static assets, and game sync script. Game ZIP bundles are downloaded and SHA-256 verified on the server, so API keys and game archives are not committed to GitHub. Releases are stored under `/var/www/playroom/releases/<commit>` and activated through `/var/www/playroom/current`.
