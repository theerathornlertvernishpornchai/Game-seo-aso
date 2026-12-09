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

1. Install Node.js 22 under `/opt/playroom/node-v22` so the other applications on this shared server keep using the existing system Node.js. Nginx and `rsync` are already installed on the current host.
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
7. Enable the service and timer, run the first game sync, and confirm the app responds on `127.0.0.1:3101`. Port `3000` is already used by another application on the host.

## Analytics

Install `systemd/playroom-analytics.conf` as `/etc/systemd/system/playroom.service.d/analytics.conf`. Create `/etc/playroom/analytics.env` with mode `0600`, owned by root. Set `ANALYTICS_DB_PATH=/var/lib/playroom-analytics/analytics.sqlite`, `ANALYTICS_EVENT_KEY` to a random secret, and `ANALYTICS_ADMIN_PASSWORD_SHA256` to the lowercase SHA-256 digest of a separate randomly generated password. Reload systemd and restart the service. Visit `/admin` over HTTPS using the username `admin` and the original password.

The SQLite database lives outside the releases and the public game directory. It stores daily counts using Bangkok time. Include it in server backups using SQLite-aware backup tooling. The dashboard counts page opens and clicks, including repeats. It does not identify individual visitors.

## Domain

Cloudflare reports `galaxsys.asia` as `Active`. DNS-only records are configured: `A` records for `@` and `games` point to the server, and `CNAME www` points to `galaxsys.asia`. After Nginx is ready, issue TLS certificates for `galaxsys.asia`, `www.galaxsys.asia`, and `games.galaxsys.asia`; then Cloudflare proxying can be enabled with strict TLS.

## Release contents

The workflow deploys only the standalone app, Next static assets, and game sync script. Game ZIP bundles are downloaded and SHA-256 verified on the server, so API keys and game archives are not committed to GitHub. Releases are stored under `/var/www/playroom/releases/<commit>` and activated through `/var/www/playroom/current`.
