# dStore self-hosted & custom domain

How to run your own app store front, or point a domain at the public dStore edge.

There are two approaches:

1. **DNS redirection** — you already have a domain and do **not** want to run the store on your own server.
2. **Self-hosted Docker instance** — you run a full copy of the store edge (TLS + SPA shell) on your server. Requires a server and a domain.

Related: [fork.page guide](https://fork.page/0oxuo?lang) · live store [dstore.one](https://dstore.one)

---

## DNS redirection

Point your domain (or subdomain) at the public dStore edge. Visitors open *your* hostname; the edge serves the storefront and obtains TLS when possible.

### 1. Open DNS settings

Use the DNS panel of your registrar (GoDaddy, Namecheap, etc.) or Cloudflare if DNS is managed there.

### 2. Create a DNS record

**Option A — CNAME (recommended)**


| Type    | Name (example)                  | Target       |
| ------- | ------------------------------- | ------------ |
| `CNAME` | `store` (→ `store.example.com`) | `dstore.one` |


CNAME follows IP changes of the edge automatically.

**Option B — A record**

Read in fork.page guide


Use an A record if you want a fixed IP.

Examples of hostnames people use: `store.example.com`, `apps.example.com`, apex `example.com`.

### 3. TLS / SSL

You can point any subdomain or even the apex at dStore. SSL certificates are issued for:

- apex domains aimed at the instance, and  
- a limited set of managed subdomain prefixes by default: `store.*`, `s.*`, `apps.*`, `dstore.*`

Other arbitrary subdomains may **not** get a certificate unless the instance is configured for them.

After DNS propagates, HTTPS usually works within a few minutes.

### 4. Optional: curate the storefront via DNS TXT

See [DNS TXT storefront config](#dns-txt-storefront-config) below.

---



## Self-hosted Docker instance

Run the edge container on your own server (Let’s Encrypt, multi-domain, SPA shell). Catalog/API still talk to the public dStore backend unless you change that yourself.

### 1. Install Docker

Install Docker on the host that will serve the store.

### 2. Choose a public IP

Attach an extra IP or use the server’s main public IP (from your hosting panel).

### 3. Point DNS at that IP

Create an **A** record for your domain / subdomain to the server IP **before** or right when you start the container, so ACME can issue certificates.

### 4. Run the container

Replace placeholders with your values:

```bash
docker run \
  -p YOUR_PUBLIC_IP:80:80 \
  -p YOUR_PUBLIC_IP:443:443 \
  --name=dStore \
  -e DOMAIN=example.com \
  -v /var/www/dstore:/dstore \
  --restart unless-stopped \
  dstorex/web
```


| Parameter                    | Meaning                                                                  |
| ---------------------------- | ------------------------------------------------------------------------ |
| `YOUR_PUBLIC_IP`             | Public IP that should accept HTTP/HTTPS (keep host ports `80` and `443`) |
| `DOMAIN=example.com`         | Your domain (A record must already point here)                           |
| `-v /var/www/dstore:/dstore` | Persist certs / `domains.txt` / static files on the host                 |


Create `/var/www/dstore` (or another path) before the first run if needed. After start, that directory will contain files used by the instance; editing them is optional for a basic setup.

The domain usually becomes usable within about **5 minutes**.

### Useful commands

```bash
docker stop dStore    # stop
docker start dStore   # start again
docker rm dStore      # remove a stopped container
```

Developer's Telegram chat: [https://dstore.one/dev_chat](https://dstore.one/dev_chat)

---



## DNS TXT storefront config

When a visitor opens **your** custom domain on the dStore edge, the storefront can read a **TXT** record on that hostname, decode it, and customize categories / UI.

This works for DNS-redirected domains and for self-hosted edges that serve the same storefront logic.

### How it works

1. The browser resolves TXT for `window.location.hostname` (via DNS-over-HTTPS: Cloudflare, then Google).
2. The first TXT value that parses as JSON (plain or **Base64-encoded UTF-8 JSON**) is used.
3. Result is cached in `localStorage` under `domain.txt` for **one calendar day** (per hostname). Clear that key (or wait until tomorrow) after you change DNS.
4. URL query parameters override DNS when both are set (`?style=`, `?nav=`, `?s=`).

Backend SEO (sitemap on custom domains) also reads the same style of TXT payload to collect app IDs when present.

### Encoding the TXT value

1. Build a JSON object (examples below).
2. Encode as Base64 (UTF-8). Example in a shell:

```bash
# macOS / Linux
echo -n '{"style":"block","nav":false,"selection":[{"id":"mine","name":"My apps","apps":[123,456]}]}' | base64

# PowerShell
[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes('{"style":"block","nav":false,"selection":[{"id":"mine","name":"My apps","apps":[123,456]}]}'))
```

1. Create a **TXT** record on the **same hostname** users open in the browser (e.g. `store.example.com`), value = that Base64 string (no need for extra quotes in most panels).

DNS providers often split long TXT strings into 255-byte chunks (`"part1" "part2"`). That is normal — the storefront and backend join chunks before Base64/JSON decode. Keep the JSON reasonably small when possible.

Plain JSON in TXT (not Base64) is also accepted. Prefer Base64 for long payloads.

---



### Payload shapes



#### Single collection

```json
{
  "id": "wallets",
  "name": "Wallets",
  "apps": [123, 456, 789]
}
```


| Field  | Required | Meaning                                                                                                          |
| ------ | -------- | ---------------------------------------------------------------------------------------------------------------- |
| `id`   | yes      | Stable category id (string). If it matches an existing catalog section id, that section’s apps are **replaced**. |
| `name` | yes      | Title shown on the storefront                                                                                    |
| `apps` | yes      | Array of dStore app ids (`_sid` / card numbers)                                                                  |




#### Several collections

Root **array**:

```json
[
  { "id": "wallets", "name": "Wallets", "apps": [123, 456] },
  { "id": "tools", "name": "Tools", "apps": [789] }
]
```

Or wrapped (needed when you also set `style` / `nav`):

```json
{
  "style": "block",
  "nav": false,
  "selection": [
    { "id": "wallets", "name": "Wallets", "apps": [123, 456] },
    { "id": "tools", "name": "Tools", "apps": [789] }
  ]
}
```

`selection` may be one object or an array of objects (same fields as a single collection).

You can also put `style` / `nav` on the same object as a single collection:

```json
{
  "style": "block",
  "nav": false,
  "id": "wallets",
  "name": "Wallets",
  "apps": [123, 456]
}
```

---



### UI flags

These are read only from a **JSON object** (not from a bare root array). Put them next to `selection` or next to a single `{ id, name, apps }` object.


| Field   | Type    | Default   | Effect                                                                                                                                                                                                                                     |
| ------- | ------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `style` | string  | *(empty)* | `"block"` — show **only** your custom collections (`is_custom`). Hides the usual home extras (public collections, top categories, quick links, promo, etc.). Other catalog sections from the server are filtered out of the category list. |
| `nav`   | boolean | `true`    | `false` — hide the bottom tab bar (**Apps** / **Search** / **Profile**). Independent of `style`.                                                                                                                                           |


Accepted `nav` values: `false` / `true`, `0` / `1`, `"false"` / `"true"`, `"off"` / `"on"`, `"no"` / `"yes"`.

**Recommended white-label setup** (only your shelves, no bottom nav):

```json
{
  "style": "block",
  "nav": false,
  "selection": [
    { "id": "featured", "name": "Featured", "apps": [111, 222] },
    { "id": "more", "name": "More apps", "apps": [333] }
  ]
}
```

---



### URL overrides (optional)

Useful for testing without waiting for DNS / cache:


| Query                    | Effect                                                                                 |
| ------------------------ | -------------------------------------------------------------------------------------- |
| `?style=block`           | Same as DNS `style: "block"`. If `nav` is omitted, also hides the bottom bar (legacy). |
| `?nav=false` / `?nav=0`  | Hide bottom bar                                                                        |
| `?nav=true`              | Force bottom bar on                                                                    |
| `?s={...}` or `?s=[...]` | Inline selection JSON (same shapes as DNS collections)                                 |


Query wins over DNS for `style` and `nav`.

---



### Finding app ids

Open a card on [dstore.one](https://dstore.one) — the numeric id in the URL / page (store id) is what you put in `apps`. Public JSON for a card is also available as `/{sid}.json` on the API host.

---



### Checklist

1. Domain resolves to the dStore edge (or your Docker instance).
2. HTTPS works for that hostname.
3. TXT on that hostname holds Base64(JSON).
4. After edits: clear site `localStorage` key `domain.txt` or wait until the next day.
5. For a minimal branded shelf: `"style":"block"` + `"nav":false` + your `selection`.

