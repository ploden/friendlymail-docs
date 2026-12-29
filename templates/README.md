# Message templates

One set of templates for every message part, used by both the application (`src/MessageProcessor.impl.ts` via `src/utils/templates.ts`, currently on the friendlymail-js `update_reqs` branch only) and the docs tooling (`tools/render-examples.js`). Each message has an HTML template (`html/<name>.html`) and a plain-text template (`text/<name>.txt`) of the same name, rendered from the same data. The examples in the requirements docs (the HTML files in `html/` and `commands/html/` and the plain-text blocks in the markdown files) are therefore the output of the real templates.

## Layout

- `render.js` (+ `render.d.ts`): the template engine, no dependencies. `renderTemplate(name, data)` renders HTML (values escaped), `renderText(name, data)` renders plain text (nothing escaped). Syntax is documented at the top of the file: `{{ x }}`, `{{{ x }}}` (raw), `{{#if}}`, `{{#unless}}`, `{{#each}}`, `{{> partial arg=value}}`, `{{#wrap layout}}`, filter `| enc`. Partials and layouts are looked up in the folder of the mode being rendered. Paths are resolved from the location of `render.js`, so the working directory does not matter.
- `defaults.json`: signature, brand colour and font stacks shared by all templates.
- `html/layouts/`: `terminal.html` (dark terminal window, command replies) and `card.html` (light card, invitations and notifications).
- `html/partials/`: terminal lines and buttons, card rows (header, author, text, photo, date, links, comment thread, actions).
- `html/*.html`: one HTML template per message type.
- `text/*.txt`: one plain-text template per message type (same names and data as `html/`). `text/partials/`: `footer` (blank line and signature), `command_link` (`<label>: mailto:<host>?subject=Fm&body=$ <command>`, with optional `indent` and `prefix`), `post_links` (Like, Comment and, for followers of a post, Unfollow post), `thread` (the quoted post and comments), `photo_attached` (the line `[Photo attached]`), `reply_marker` (the "Reply above this line" marker and notice, including the "$" exception, shown when `accepts_reply` is set; the `Reply-To` and `Auto-Submitted` headers are not part of the templates).
- `unused/`: older templates no longer referenced.

## Templates and who uses them

| Template (`html/` and `text/`) | Message | Application |
|---|---|---|
| `command_reply` | terminal reply: command echo + result line (permission denied, fatal, command results) or heading + entries with action links | yes (result-line form) |
| `help` | help list | yes |
| `help_topic`, `help_unknown_topic` | `help <command>` | docs only |
| `adduser_success` | adduser confirmation | yes |
| `usermod_success` | usermod --profile-pic confirmation | yes |
| `welcome` | welcome message | yes (HTML has no docs example) |
| `invite_message` | invitation to the invitee | yes |
| `follower_added` | message to an address added with `invite --addfollower` | docs only |
| `post_notification` | new post (text and/or photo) | yes |
| `like_notification` | new like | yes |
| `comment_notification` | new comment (host) and comment on a followed post (`unfollow_ref` set) | yes (host form) |
| `new_follower` | new follower | yes |
| `follower_request`, `now_following` | follow request, request accepted | docs only |

Both parts of a message are used by the application unless the row says "docs only". The docs-only templates (`help_topic`, `help_unknown_topic`, `follower_added`, `follower_request`, `now_following`) exist in both `html/` and `text/` for messages the specification requires but the application does not send yet; the same holds for the non-result forms of `command_reply` (entries with action links) and the `unfollow_ref` form of `comment_notification`.

Plain-text examples in the requirements docs are generated: see `tools/README.md`.

Templates are resolved relative to this folder, so the application must run from a checkout (or a deployment) that includes this repository (the friendlymail-js `update_reqs` branch includes it as a git submodule at `docs/`).
