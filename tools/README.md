# Docs tools

The HTML parts and the plain-text examples shown in the requirements docs are rendered from the same templates the application uses.

- Templates: `templates/html/` and `templates/text/` (see `templates/README.md`).
- Example data: `tools/example-data.js` (one entry per example message: output directory, name, template, message headers, data). The data feeds both the HTML and the text template.
- Renderer: `tools/render-examples.js`.

## Regenerate the examples

```
node tools/render-examples.js
```

One command writes everything:
- the example HTML files: `commands/html/*.html`, `html/followers-and-invites/*.html`, `html/create-messages/*.html` and `html/notification-messages/*.html`;
- the plain-text example blocks in the markdown docs. A block is generated when it is wrapped in the invisible markers `<!-- example:text NAME -->` before the opening fence and `<!-- /example -->` after the closing fence; `NAME` is the entry name in `example-data.js`. The block content (headers, blank line, rendered body) is replaced in place. Do not edit generated blocks by hand. Messages written by users (create post, like and comment messages, command messages) are not generated and have no markers.

An optional argument sets a different output root (the `commands/html`, `html/...` and `*.md` sub-paths are kept), for comparing without touching the repository root.

## Regenerate the screenshots

```
swift tools/snapshot.swift commands/html commands/images
swift tools/snapshot.swift html/followers-and-invites images/followers-and-invites
swift tools/snapshot.swift html/create-messages images/create-messages
swift tools/snapshot.swift html/notification-messages images/notification-messages
```

`snapshot.swift` renders every HTML file with WebKit (the Apple Mail engine) at desktop (900px) and iPhone (390pt) widths into `<name>-desktop.png` and `<name>-mobile.png`. Requires macOS with Xcode command line tools. Re-run it only when the HTML output of an example changed; changes to the plain-text templates do not need new screenshots.

## Adding or changing an example

1. Change or add the templates in `templates/html/` and `templates/text/` (shared pieces are in `layouts/` and `partials/`).
2. Add or update the entry in `example-data.js`, including its headers.
3. For a new plain-text example, wrap its fenced block in the markers above (any content between them is replaced).
4. Run the render command, and the snapshot commands if the HTML changed; check the PNGs.

Changing a template also changes what the application sends, for the templates the application uses.
