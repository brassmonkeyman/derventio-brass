# Derventio Brass website

A static, dependency-free site for Derventio Brass (Derby brass ensemble, formed 1993).
Plain HTML, CSS and JavaScript: no WordPress, database or build step.

## Pages

`index.html` (Home), `about.html`, `players.html`, `conductor.html`, `concerts.html`, `repertoire.html`,
`photos.html`, `links.html`, `contact.html`, the player pages (`player-*.html`), and `event.html`, which shows one
event in full (`event.html?id=2027-03-14-spring-concert`). The events admin is at `admin/`.

All wording comes from the existing derventiobrass.co.uk site. The logo (`images/logo.png`), header photo
(`images/header.jpg`) and gallery photos were copied from it, and the cream, charcoal and slate colours follow it.
The accent colour is antique brass (`--accent` at the top of `css/styles.css`).

## Files

| Path | What it is |
| --- | --- |
| `css/styles.css` | All styling. Colours and fonts are CSS variables at the top |
| `js/main.js` | Event lists and event pages, repertoire filter, photo lightbox, mobile menu |
| `data/events.json` | **The concert diary.** Edited through the events admin (`/admin/`) |
| `admin/` | The events admin (Sveltia CMS): `index.html` loads it, `config.yml` defines the event form |
| `images/events/` | Pictures uploaded through the events admin |
| `data/photos.json` | **The photo gallery.** Add photos here |
| `images/` | Logo, header photo and gallery photos |

## Adding a concert or event

Use the events admin: open `/admin/` on the site (for example
`https://brassmonkeyman.github.io/derventio-brass/admin/`), sign in, open **Concerts and events**, click
**Add event**, fill in the form and click **Save**. The site updates within a couple of minutes.

Each event has a title, date and start time, an optional picture (with a short description of it), an optional
one-line summary, a description, the venue and its address, the ticket price, and any combination of a phone number,
email address and website for tickets, plus a note such as "Also available on the door".

- The home page shows the next three events; the Concert Dates page lists them all, in date order.
- Each event has its own page with the picture, the full description, a map link, an "Add to calendar" button,
  the ticket details and event data for Google.
- **Events disappear automatically** once their day is over, from the lists and from their page. Old events stay
  in `data/events.json` until someone deletes them in the admin, which does no harm.
- With no events, the site shows the old site's wording: "No events" and "No concert dates in the diary".

### Signing in to the events admin

The admin saves straight to this GitHub repository, so it needs a GitHub access token with permission to change it.
One-time setup:

1. On GitHub: your picture, **Settings**, **Developer settings**, **Personal access tokens**, **Fine-grained tokens**,
   **Generate new token**.
2. Name it "Derventio Brass events admin", set an expiry (for example one year), choose **Only select repositories**
   and pick `brassmonkeyman/derventio-brass`.
3. Under **Repository permissions**, set **Contents** to **Read and write**. Leave everything else as it is.
4. Generate the token and copy it.
5. Open `/admin/`, click **Sign In Using Access Token** and paste the token. The browser remembers it, so you only do
   this once per browser.

Anyone else who should add events needs their own GitHub account with write access to the repository and their own
token. If several non-technical people need to sign in, a "Sign in with GitHub" button can be added later with a small
free Cloudflare Worker (Sveltia CMS Authenticator).

### Editing the file by hand

`data/events.json` is a plain list, so it can also be edited directly:

```json
[
  {
    "title": "Spring Concert",
    "start": "2027-03-14T19:30",
    "image": "/images/events/spring-concert.webp",
    "image_alt": "Derventio Brass playing in Derby Cathedral",
    "summary": "Our annual spring concert.",
    "description": "First paragraph.\n\nSecond paragraph.",
    "venue": "Derby Cathedral",
    "address": "18-19 Iron Gate\nDerby\nDE1 3GP",
    "price": "£12, concessions £10, under-16s free",
    "tickets": {
      "phone": "01332 000000",
      "email": "tickets@example.com",
      "url": "https://example.com/tickets",
      "url_label": "Buy tickets online",
      "notes": "Also available on the door"
    }
  }
]
```

Only `title`, `start` and `venue` are needed; everything else is optional. `start` is `YYYY-MM-DDTHH:MM`
(24-hour, UK time).

## Adding photos

Put image files in `images/`, then add entries to `data/photos.json`:

```json
{ "src": "images/spring-concert-2027.jpg", "caption": "Spring Concert, Derby Cathedral", "alt": "Derventio Brass on stage" }
```

The home page shows the last six entries in the list, newest first, so add new photos at the end.

## Previewing locally

`fetch()` needs the site served over HTTP, so use a local server rather than opening `index.html` directly:

```powershell
npx serve .
```

## Contact and mailing list

- General enquiries: David & Penny Blackwell, info@derventiobrass.co.uk (no phone number is published)
- Mailing list: the sign-up form on the Contact page (`contact.html#subscribe`) posts to the Mailchimp list
  `u=3c7ea6f52993fed75c2980ccf`, `id=9d6a104432`, the same list the old site used. Other "subscribe" links point to that form.
  (The old `eepurl.com/dtOpo5` short link goes to a Mailchimp list that no longer exists, so do not use it.)

## Previews (Cloudflare Pages)

Every branch and pull request gets its own preview link from Cloudflare Pages, so changes can be checked before
they are merged. Merging to `main` publishes the GitHub Pages copy (`.github/workflows/deploy.yml`).

One-time setup, in the Cloudflare dashboard:

1. Workers & Pages, Create, Pages, Connect to Git, and choose `brassmonkeyman/derventio-brass`.
2. Production branch: `main`. Framework preset: None. Build command: `sh scripts/build.sh`. Build output directory: `public`.
   The script copies only the site files into `public/`, so files such as this README and `.github/` are not
   published. To change settings on an existing project: Workers & Pages, `derventio-brass`, Settings, Builds.
3. Save and deploy. Cloudflare then comments on each pull request with its preview link.
4. To make previews private, add a Cloudflare Access policy to the `*.derventio-brass.pages.dev` preview domain
   (Zero Trust, Access, Applications). Without it, preview links are public to anyone who has the address.

## Building the site folder

`sh scripts/build.sh` collects the site files into `public/` (ignored by git). Cloudflare Pages and the GitHub Pages
workflow both run it, so they publish the same files.

## Hosting

Any static host works. Run the build script and upload the contents of `public/`.

### 123Reg (derventiobrass.co.uk)

The deploy workflow (`.github/workflows/deploy.yml`) also uploads the site to the 123Reg hosting over FTPS every time
`main` changes, including saves from the events admin. Several sites share `public_html` on this hosting, so the
upload folder is never guessed: it comes from the `FTP_SERVER_DIR` variable. While the old WordPress site is still
live, the folder name must end in `new-site/`, so WordPress and the other sites are not touched. Either use a folder
inside the domain's folder (for example `public_html/derventiobrass.co.uk/new-site/`, viewable at
`https://derventiobrass.co.uk/new-site/`), or a separate folder such as `public_html/derventiobrass-new-site/`, which
can go live later by pointing the domain's Document Root at it in cPanel, and be switched back just as easily. The
workflow refuses any other folder until the go-live step changes that on purpose.

One-time setup, on GitHub under **Settings**, **Secrets and variables**, **Actions**:

| Name | Kind | Value |
| --- | --- | --- |
| `FTP_SERVER` | Secret | The FTP server from the 123Reg control panel (usually `ftp.derventiobrass.co.uk` or the domain itself) |
| `FTP_USERNAME` | Secret | The FTP username |
| `FTP_PASSWORD` | Secret | The FTP password |
| `FTP_SERVER_DIR` | Variable (required) | A folder whose name ends in `new-site/` (see above). Folders are shown in cPanel under **Domains** (Document Root) |
| `FTP_PROTOCOL` | Variable (optional) | Defaults to `ftps`; set to `ftp` only if the upload fails with an encryption error |

`.htaccess` (copied by `scripts/build.sh`) forces HTTPS and www, and redirects the old WordPress addresses to the new
pages. The go-live steps and rollback are in `BACKLOG.md`.

In 123Reg the details are under **Control Panel**, **Manage** next to the hosting, then **Account** under
**Settings**. Until `FTP_SERVER` and `FTP_SERVER_DIR` are set, the 123Reg upload is skipped and the rest of the deploy carries on.
