# friendlymail documentation

Requirements for friendlymail, split by area. Each document contains the prose requirements, example messages, Given-When-Then scenarios (Gherkin) for use as test cases, and, in some documents, "Decisions", "Known gaps vs. implementation" and "Open questions" sections.

| Document | Summary |
|---|---|
| [message-basics.md](message-basics.md) | Definitions (host, user, friendlymail message), message types, the visibility model (who sees posts, likes and comments), removal of signatures and quoted text, the mailbox as the only storage, and the rule that every message has text/plain and text/html parts. |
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

## Conventions for scenarios
- Standard Background: `the host is "phil@test.com" with display name "Phil L"`; the footer text is `friendlymail, an open-source, email-based, alternative social network`.
- Common steps are reused across files: `"X" sends a message with subject "Fm" and body "..." to "Y"`, `a friendlymail user exists for "..."`, `"X" is a follower of "Y"`, `the reply body contains "..."`, `the reply has an HTML part`.
- Existing Jest scenarios live in `tests/scenarios/`.
