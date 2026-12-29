# friendlymail documentation

#### What if Facebook was invented by Linus Torvalds in 1993?

friendlymail is an open-source, email-based, alternative social network. It supports the core features of social networking, such as posting, following, commenting, and liking, all implemented via email. The app is written in Typescript, and can be integrated with an email client to send and receive messages.

Requirements for friendlymail, split by area. Each document contains the prose requirements, example messages, Given-When-Then scenarios (Gherkin) for use as test cases, and, in some documents, "Decisions", "Known gaps vs. implementation" and "Open questions" sections.

| Document | Summary |
|---|---|
| [message-basics.md](message-basics.md) | Definitions (host, user, friendlymail message), message types, the visibility model (who sees posts, likes and comments), removal of signatures and quoted text, replying to friendlymail messages (recognition, tagged reply addresses, comments and commands by reply, quoted text, automatic replies), the mailbox as the only storage, and the rule that every message has text/plain and text/html parts. |
| [welcome-message.md](welcome-message.md) | The one-time welcome message sent to the host. |
| [commands/README.md](commands/README.md) | The `$` command format and rules shared by all commands; index of per-command documents. |
| [commands/help.md](commands/help.md) | `$ help` and `$ help <command>`. |
| [commands/adduser.md](commands/adduser.md) | `$ adduser`. |
| [commands/usermod.md](commands/usermod.md) | `$ usermod --profile-pic`. |
| [commands/command-not-found.md](commands/command-not-found.md) | The command not found reply. |
| [followers-and-invites.md](followers-and-invites.md) | invite, invite --addfollower, follow, follow --show, unfollow, following individual posts (follow --post, follow --posts, unfollow --post) and follower controls (block, unblock, remove follower, pending requests, invite revocation). |
| [create-messages.md](create-messages.md) | Creating posts and photo posts. |
| [notification-messages.md](notification-messages.md) | New post, like, comment (to the host and to post followers) and follower notifications. |
| [data-types.md](data-types.md) | Internal data types: MessageStore, MessageProcessor, SocialNetwork, Daemon, etc. |
| [simulator-and-tools.md](simulator-and-tools.md) | Interactive, live and local simulators, config, message and sim script formats, daemon, purge tool and utilities. |

## Sample sims
[`sim_scripts/`](sim_scripts/) holds the sample sim scripts and [`sim_messages/`](sim_messages/) the message files they load. The formats are described in [simulator-and-tools.md](simulator-and-tools.md#sim-scripts). Run them from the project root of the code: the scripts name their message files as `friendlymail-docs/sim_messages/<file>`, so this folder must have that name there. Their output goes to `sim_output/` in the project root, not into this folder.

## Message templates
[`templates/`](templates/README.md) holds the HTML and plain-text message templates (`html/`, `text/` and their partials), shared values (`defaults.json`) and the template engine (`render.js`). See [templates/README.md](templates/README.md) for details, including which templates the application uses.

The templates are designed to be shared:
- The application, friendlymail-js, renders the messages it sends from them.
- [tools/render-examples.js](tools/render-examples.js) renders the example text blocks and HTML files in these docs from them, with data from [tools/example-data.js](tools/example-data.js). The images are snapshots of that HTML.

One source keeps layout and wording the same in both. The examples can still be ahead of the application: some show messages or features it does not send yet (such as the reply marker). The welcome message has a text example but no HTML example or image.

Current status: only the friendlymail-js `update_reqs` branch (not yet merged) renders from these templates; `main` still uses its own `src/templates/`.

A template change therefore alters both the docs and the emails of an application built from these templates. Regenerate the examples after editing (see [tools/README.md](tools/README.md)). The application picks up the change when its `docs` submodule is updated.

## Conventions for scenarios
- Standard Background: `the host is "phil@test.com" with display name "Phil L"`; the footer text is `friendlymail, an open-source, email-based, alternative social network`.
- Common steps are reused across files: `"X" sends a message with subject "Fm" and body "..." to "Y"`, `a friendlymail user exists for "..."`, `"X" is a follower of "Y"`, `the reply body contains "..."`, `the reply has an HTML part`.
- Existing Jest scenarios live in `tests/scenarios/`.
