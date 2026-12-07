# It’s a Complex World: website

The landing page for the unconference. It is a static site built with [Astro](https://astro.build).

## Editing the text

**Contributors: start with [EDITING.md](EDITING.md).** It maps every piece of text on the page to the file and field that holds it, and walks through common edits.

All wording on the page lives in seven files in `src/content/`. You do not need to touch any code.

| File | What it controls |
| --- | --- |
| `event.yaml` | Title, subtitle, dates, venue, partnering institutes, the main button |
| `idea.yaml` | The shared question, the three pillars, the goals |
| `cycle.yaml` | The cycle diagram in the opening section: its caption and the six arrows |
| `format.yaml` | How the unconference works and the activity clusters |
| `schedule.yaml` | The evening hangout and the two days |
| `outcomes.yaml` | Who it is for, and what comes out of it |
| `committee.yaml` | The organizing committee, and its link in the top ribbon |

Each file starts with a short comment explaining its fields. Change the text after a colon and keep the indentation as it is.

To switch on the main button, paste the registration form link into `interestForm.url` in `event.yaml`. The button then reads "Register". While that field is empty, the page shows "Registration opens soon" instead of a button.

If an edit breaks a file's structure, the build stops and names the file and field, so a broken edit does not reach the published site.

## Publishing

The site is published with GitHub Pages. Every change that lands on the `main` branch is built and published automatically, usually within two minutes. Progress shows in the repository's **Actions** tab, where a red cross means the change was not published and the live site is unchanged.

To edit a file on GitHub: open it, click the pencil icon, make the change, and choose **Commit changes**.

## Running it locally

```bash
npm install
```

```bash
npm run dev
```

The site is then at http://localhost:4321. `npm run build` writes the finished site to `dist/`.

## Where things are

- `src/pages/index.astro`: the page layout
- `src/components/`: the cycle diagram, theme switch, and main button
- `src/styles/global.css`: colors (light and dark), fonts, and layout
- `src/content.config.ts`: the expected shape of each content file
- `src/pages/admin.astro`: the admin log-in page
- `src/data/admins.json` and `scripts/admin.mjs`: the registered admins and the tool that manages them

## Admin log-in

The "Admin log-in" button in the footer opens `/admin/`. A registered email and password there opens the `src/content/` folder on GitHub.

Manage admins from this folder in a terminal. Each command asks its questions one at a time, and the password is not shown as you type it:

```bash
npm run admin -- add
```

```bash
npm run admin -- list
```

```bash
npm run admin -- remove
```

Then commit and push `src/data/admins.json`. The file holds only a name and a salted hash for each admin, never the email or password. To change a password, remove the admin and add them again.

This is a convenience gate, not real security: the site is static and the repository is public, so anyone can still open the GitHub page directly. Editing still needs a GitHub account invited to the repository. Use passwords of 10 or more characters that are not used anywhere else.

## Light and dark mode

The page follows the visitor's device setting. The switch in the header lets a visitor choose light or dark instead, and the choice is remembered in their browser. Every color is defined once in `src/styles/global.css` as a light and dark pair.
