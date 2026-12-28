# Running the shop on the server

One Hetzner VPS runs two copies of the shop: **production** and **staging** (Stripe test mode, behind a password). Each copy is a Docker Compose project with Postgres, Redis, the Medusa server, the Medusa worker and the storefront. One Caddy in front serves both:

| Address | Goes to | Who can reach it |
| --- | --- | --- |
| `https://thehuntersgrill.co.uk` | production shop | everyone, through Cloudflare |
| `https://staging.thehuntersgrill.co.uk` | staging shop | through Cloudflare, with the staging password |
| `https://hunters-grill.<tailnet>.ts.net/app` | production admin | only devices on the tailnet |
| `https://hunters-grill.<tailnet>.ts.net:8443/app` | staging admin | only devices on the tailnet |

On the public addresses Caddy sends `/store`, `/auth/customer`, `/hooks`, `/health` and `/static` to Medusa and everything else to the storefront. `/app`, `/admin` and the staff login answer 404 there.

Every push to `main` builds the images and deploys them to staging. Production is a manual run of the **Deploy** workflow with "Deploy to production" ticked, and it waits for approval.

| File | What it is |
| --- | --- |
| `compose.yml` | One copy of the shop |
| `stack.sh` | `docker compose` for one copy: `deploy/stack.sh staging ps` |
| `deploy.sh` | Deploys an image tag: backup, pull, migrate, restart |
| `scripts/backup.sh`, `scripts/restore.sh` | Encrypted database backups to R2, and restoring them |
| `caddy/` | Caddy's config and compose file |
| `*.template` | Copy without `.template` on the server and fill in. The filled-in files are git-ignored |

## Setting up the server (once)

### 1. Server and firewall

1. In Hetzner Cloud, create a **CX32** with Ubuntu 24.04 in Falkenstein or Nuremberg, named `hunters-grill`. Add your SSH key for the first login, and switch on **Backups** (daily copies of the whole server).
2. Create a Hetzner **firewall** for it: allow inbound TCP 80 and 443 and UDP 41641 (Tailscale). Allow TCP 22 only until step 3 is done, then remove it.

### 2. Software

Logged in as root:

```bash
apt update && apt full-upgrade -y
apt install -y unattended-upgrades age rclone
curl -fsSL https://get.docker.com | sh
curl -fsSL https://tailscale.com/install.sh | sh
adduser --disabled-password --gecos "" deploy
usermod -aG docker deploy
mkdir -p /opt/hunters-grill/deploy && chown -R deploy:deploy /opt/hunters-grill
```

### 3. Tailscale

1. In the Tailscale admin console: under **DNS**, switch on MagicDNS and **HTTPS certificates**. Under **Access controls**, add the tags and the SSH rules:
   ```json
   "tagOwners": { "tag:server": ["autogroup:admin"], "tag:ci": ["autogroup:admin"] },
   "ssh": [
     { "action": "accept", "src": ["autogroup:admin"], "dst": ["tag:server"], "users": ["root", "deploy"] },
     { "action": "accept", "src": ["tag:ci"], "dst": ["tag:server"], "users": ["deploy"] }
   ]
   ```
   Keep your existing access rules too (the default lets your own devices reach everything). Make sure `tag:ci` can reach `tag:server` on port 22.
2. On the server: `tailscale up --ssh --advertise-tags=tag:server`. Check you can log in over Tailscale (`ssh deploy@hunters-grill`), then remove port 22 from the Hetzner firewall and turn off password and root logins in `/etc/ssh/sshd_config`.
3. Note the server's Tailscale name and address (`tailscale status`). They go into `caddy.env`.

### 4. Cloudflare

1. Point `thehuntersgrill.co.uk`, `www` and `staging` at the server's public IPv4 (A records) and IPv6 (AAAA), all **proxied** (orange cloud).
2. **SSL/TLS → Overview**: Full (strict).
3. **SSL/TLS → Origin Server → Create certificate** for `thehuntersgrill.co.uk` and `*.thehuntersgrill.co.uk`. Save the certificate as `deploy/caddy/certs/origin.pem` and the key as `deploy/caddy/certs/origin-key.pem` on the server.
4. **SSL/TLS → Origin Server → Authenticated Origin Pulls**: on. Save Cloudflare's origin pull CA (linked from that page) as `deploy/caddy/certs/cloudflare-origin-pull-ca.pem`. With this, the server only answers Cloudflare.

### 5. Files on the server

Copy the `deploy` folder to `/opt/hunters-grill/deploy` (the Deploy workflow keeps `compose.yml` and the scripts up to date after this). Then, as `deploy`:

```bash
cd /opt/hunters-grill/deploy
cp stack.env.template production.env   # fill in: live Stripe keys, ports 9000/8000
cp stack.env.template staging.env      # fill in: test Stripe keys, ports 9100/8100, staging addresses
cp backup.env.template backup.env
cp caddy/caddy.env.template caddy/caddy.env
chmod 600 *.env caddy/caddy.env caddy/certs/*
```

In `staging.env`, set `STOREFRONT_IMAGE` to `...-storefront-staging`, the ports to 9100 and 8100, and the addresses to `https://staging.thehuntersgrill.co.uk` and `https://hunters-grill.<tailnet>.ts.net:8443`.

Start Caddy: `cd caddy && docker compose up -d`.

### 6. GitHub

In the repo's **Settings**:

- **Environments**: create `staging` and `production`. On `production`, add yourself as a required reviewer and allow only the `main` branch.
- **Secrets → Actions**: `TS_OAUTH_CLIENT_ID` and `TS_OAUTH_SECRET`, from a Tailscale OAuth client (Settings → OAuth clients) with write access to auth keys and the tag `tag:ci`.
- **Variables → Actions**:
  - `DEPLOY_HOST`: `deploy@hunters-grill`
  - `DEPLOY_KNOWN_HOSTS`: the output of `ssh-keyscan hunters-grill`, run from a device on the tailnet
  - `STAGING_URL`: `https://staging.thehuntersgrill.co.uk`, and `PRODUCTION_URL`: `https://thehuntersgrill.co.uk`
  - `STAGING_STRIPE_KEY` and `PRODUCTION_STRIPE_KEY`: the Stripe publishable keys (`pk_test_...`, `pk_live_...`)
  - `STAGING_PUBLISHABLE_KEY` and `PRODUCTION_PUBLISHABLE_KEY`: Medusa publishable keys, from step 7

### 7. First deploy

The storefront can't be built without a Medusa publishable key, and the key only exists once the database does. So the first time:

1. Run the Deploy workflow. The storefront build fails at this point; the backend image is still pushed.
2. On the server, start the backend and run migrations for each copy, with the commit you just built:
   ```bash
   IMAGE_TAG=<commit> deploy/stack.sh staging up -d --wait postgres redis
   IMAGE_TAG=<commit> deploy/stack.sh staging run --rm migrate
   IMAGE_TAG=<commit> deploy/stack.sh staging up -d --wait server
   IMAGE_TAG=<commit> deploy/stack.sh staging exec server medusa user -e you@example.com -p '<a long password>'
   ```
3. Open the staging admin, go to **Settings → Publishable API keys**, copy the key into `STAGING_PUBLISHABLE_KEY`, and run the workflow again. Do the same for production.

### 8. Stripe webhooks

In Stripe (live mode for production, test mode for staging, with `staging.` in the address), add two endpoints for each copy. The events each needs are listed under "Payments" and "Event catering" in the main README.

- `https://thehuntersgrill.co.uk/hooks/payment/stripe_stripe` for payments, signing secret → `STRIPE_WEBHOOK_SECRET`
- `https://thehuntersgrill.co.uk/hooks/catering` for catering deposits, signing secret → `STRIPE_CATERING_WEBHOOK_SECRET`

Then restart that copy: `deploy/stack.sh production up -d --force-recreate server worker`.

### 9. Backups

1. On your own computer: `age-keygen -o hunters-grill-backup.key`. Keep that file safe (a password manager), never on the server. Put the public key it prints (`age1...`) in `backup.env`.
2. In Cloudflare R2, create a bucket `hunters-grill-backups` with a lifecycle rule that deletes objects after 30 days, and an API token with read and write access to that bucket only.
3. On the server, as `deploy`, run `rclone config` and add an S3 remote named `r2` (provider Cloudflare, the token's keys, endpoint `https://<account id>.r2.cloudflarestorage.com`).
4. Test it: `deploy/scripts/backup.sh production`.
5. Every night at 02:00: `crontab -e` as `deploy`, and add
   ```
   0 2 * * * /opt/hunters-grill/deploy/scripts/backup.sh production >> /home/deploy/backup.log 2>&1
   ```

Every deploy also backs up the database before migrating.

## Day to day

```bash
deploy/stack.sh production ps                 # what's running
deploy/stack.sh production logs -f server     # follow the server's log
deploy/deploy.sh production "$(cat deploy/production.previous-tag)"   # roll back
```

**Monthly restore test**: restore last night's production backup into staging, then check the staging admin shows recent orders:

```bash
rclone lsf r2:hunters-grill-backups/production/ | tail -1
deploy/scripts/restore.sh staging production/<that file> ~/hunters-grill-backup.key
```

The key file is needed for this, so copy it to the server for the test and delete it afterwards.
