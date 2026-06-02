# 08 — Testing Your Node Locally

You have three ways to load your node into a running n8n. Use whichever fits your
setup; the `npm run dev` path is the smoothest if your project uses `@n8n/node-cli`.

## Method A — `npm run dev` (modern starter / `@n8n/node-cli`)

If your `package.json` has a `dev` script backed by `@n8n/node-cli`
(`n8n-node dev`), one command builds in watch mode **and** launches n8n with hot
reload:

```bash
npm run dev
```

Open **http://localhost:5678**. Edit a `.ts` file and n8n reloads your node
automatically. This is the recommended day-to-day loop.

> The example package in this repo uses the classic `tsc + gulp` toolchain, where
> `npm run dev` only runs `tsc --watch`. For a fully launched n8n, either switch to
> `@n8n/node-cli` or use Method B below.

## Method B — the `~/.n8n/custom` folder + `npm link`

n8n automatically loads any package found in `~/.n8n/custom`. Link your built
package there:

```bash
# 1. Build your package
cd /path/to/n8n-nodes-weather
npm run build

# 2. Register it globally as a linkable package
npm link

# 3. Create the custom folder (first time only) and link your package into it
mkdir -p ~/.n8n/custom
cd ~/.n8n/custom
npm init -y            # first time only
npm link n8n-nodes-weather

# 4. Start n8n
n8n start
# (or: npx n8n)
```

Open **http://localhost:5678**, search for your node, and test it. After code
changes, re-run `npm run build`; restart n8n to pick them up.

> Don't have n8n installed globally? `npm install -g n8n` (needs Node 20.15+/22).

## Method C — Docker

Build a custom image that bakes your compiled node into `~/.n8n/custom`:

```dockerfile
# Dockerfile
FROM n8nio/n8n:latest

USER root
# copy the compiled package into n8n's custom extensions folder
COPY ./dist /home/node/.n8n/custom/n8n-nodes-weather/dist
COPY ./package.json /home/node/.n8n/custom/n8n-nodes-weather/package.json
USER node
```

```bash
npm run build
docker build -t n8n-with-weather .
docker run -it --rm -p 5678:5678 n8n-with-weather
```

Alternatively, mount the folder at runtime instead of baking it:

```bash
docker run -it --rm -p 5678:5678 \
  -v "$(pwd)":/home/node/.n8n/custom/n8n-nodes-weather \
  n8nio/n8n:latest
```

## A test checklist

1. **Build is clean:** `npm run build` produces `dist/` with no TS errors.
2. **Lint is clean:** `npm run lint` passes (the community plugin enforces the rules
   the verification process checks).
3. **Node appears:** it shows up in the node search panel with its icon.
4. **Credential works:** create the credential and click **Save** — the `test`
   request should succeed.
5. **Happy path:** run the node with valid input; inspect the output JSON.
6. **Multiple items:** feed it 2–3 items from a previous node; confirm it processes
   each (programmatic nodes especially).
7. **Error path:** enable "Continue On Fail", feed a bad value; confirm you get an
   `{ error }` item instead of a crash.
8. **Expressions:** set a parameter to an expression like `={{$json.city}}` and
   confirm it resolves per item.

## Debugging tips

- **`Could not find node type`** → check the `n8n` key paths in `package.json` point
  at the compiled `dist/...js` files, and that you rebuilt.
- **Icon missing** → the SVG wasn't copied to `dist/`. Confirm `gulp build:icons`
  ran (classic toolchain) and the `icon: 'file:...'` filename matches.
- **Credential not applied** → in programmatic nodes use
  `httpRequestWithAuthentication` (not plain `httpRequest`), and the credential
  `name` must match.
- **Changes not showing** → rebuild and restart n8n (Methods B/C don't hot-reload).
- **Enable verbose logs:** `export N8N_LOG_LEVEL=debug` before `n8n start`.

Next: publish it for everyone →
[09 — Publishing a community node](09-publishing-community-node.md).
