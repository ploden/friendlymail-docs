# Simulator and Tools

Covers the README sections "Simulator" (Interactive, Live, Local, Sim Scripts) and "Purge", plus the daemon and the utilities. This document is meant to be enough, on its own together with the product requirements it links to, to rebuild these tools. The [friendlymail-js README](https://github.com/ploden/friendlymail-js#readme) links here.

- [Tools at a glance](#tools-at-a-glance)
- [What must match and what is free](#what-must-match-and-what-is-free)
- [Config files](#config-files)
- [Message files](#message-files)
- [Sim scripts](#sim-scripts)
- [Interactive Simulator](#interactive-simulator)
- [Live Simulator](#live-simulator)
- [Local Simulator](#local-simulator)
- [Daemon](#daemon)
- [Purge](#purge)
- [Utilities](#utilities)
- [Scenarios](#scenarios), [Decisions](#decisions), [Known gaps](#known-gaps-vs-implementation), [Open questions](#open-questions--needs-user-decision)

## Tools at a glance
All commands are run from the friendlymail-js project root.

| Tool | Command | npm script | Mail used | Deletes |
|---|---|---|---|---|
| Daemon | `npx tsx run-daemon.ts` | `npm run daemon --` | real SMTP/IMAP | nothing |
| Interactive simulator | `npx tsx run-process-messages.ts` | `npm run process --` | none | every file in `simulator/sent/` and `simulator/received/` at startup |
| Live simulator | `npx tsx run-live-sim.ts` | `npm run live-sim --` | real SMTP/IMAP | nothing |
| Local simulator | `npx tsx run-live-sim.ts --local` | `npm run live-sim -- --local` | none | **the whole `--data-dir`** (`host` role) |
| Purge | `npx tsx purge-friendlymail.ts` | `npm run purge --` | real IMAP | friendlymail mail in the account |
| Mbox converter | `npx tsx sim-to-mbox.ts` | none | none | **the whole `--output` directory** |
| Log viewer | `node .claude/skills/run-live-sim/build-viewer.mjs` | none | none | overwrites `<data-dir>/index.html` |

The other npm scripts are `test` (runs the Jest tests), `test:watch`, and `daemon:local` (the daemon with settings for a mail server on localhost: SMTP port 587, IMAP port 143, test credentials written in `package.json`).

The friendlymail behaviour that the tools drive (commands, posts, notifications, storage) is specified in the other documents listed in [README.md](README.md).

## What must match and what is free
**Must match**, because people, scripts or other tools depend on it:
- tool commands, flags, defaults and exit statuses;
- config keys, precedence, comment and `$VAR` rules;
- message file headers, placeholders and test users;
- sim script role names and types, commands, role blocks, step numbering and the `X-Sim-Step` header;
- output directory and file layout (the converter and log viewer read it);
- which messages are sent, read and deleted, and the purge confirmation.

**Free**: language internals, class and provider design, libraries, IMAP search strategy, how role processes find each other, poll intervals, and the wording of progress and log lines, except the text this document quotes as required.

## Config files
The daemon (`--config <file>`), live and local simulators (`--host-config <file>`) and purge (first argument) read the same format:
- One `key=value` per line. The key is the text before the first `=`; key and value are trimmed.
- Blank lines and lines starting with `#` are ignored. There are **no end-of-line comments**: a `#` after a value is part of the value.
- `$NAME` or `${NAME}` anywhere in a value is replaced by that environment variable. If it is not set, the tool prints `Config error: environment variable $NAME is not set` and exits 1. Use this for passwords.
- A boolean key is on unless its value is `false` (in any letter case). A key with no `=` is on. A boolean key that is not set is off, except `reply-tags`, whose default [depends on the provider](message-basics.md#when-tags-are-on). So `reply-tags=false` must be kept as an explicit off, not dropped.
- A key `x` means the same as the flag `--x`. A flag on the command line overrides the file.

```
host-email=phil@test.com
host-name=Phil L
imap-host=imap.test.com
imap-port=993
imap-secure=true
imap-user=phil@test.com
imap-pass=$MAIL_PASS
smtp-host=smtp.test.com
smtp-port=465
smtp-secure=true
smtp-user=phil@test.com
smtp-pass=$MAIL_PASS
```

"-" means the tool does not use the key. **The daemon rejects a key it does not know** (`Unknown option: --<key>`, exit 1), including `host-name`; the simulator and purge ignore such keys. So a file shared with the daemon may only use keys in the daemon column.

| Key | Meaning | Daemon | Live and local simulator | Purge |
|---|---|---|---|---|
| `host-email` | the host address | required | required | - |
| `host-name` | host display name | rejected | the part of `host-email` before `@`, first letter capitalised | - |
| `imap-host` | IMAP server | `localhost` | required unless `--local` | required |
| `imap-port` | IMAP port | 1143 | 993 | 993 |
| `imap-secure` (boolean) | TLS from the start of the connection | off | off | off |
| `imap-user` | IMAP user name | `host-email` | `host-email` | required |
| `imap-pass` | IMAP password | empty | empty | empty |
| `smtp-host` | SMTP server | `localhost` | required unless `--local` | - |
| `smtp-port` | SMTP port | 1025 | 465 (587 with `--test-config`) | - |
| `smtp-secure` (boolean) | TLS from the start of the connection | off | off | - |
| `smtp-user` | SMTP user name | empty | `host-email` (empty with `--test-config`) | - |
| `smtp-pass` | SMTP password | empty | empty | - |
| `allow-self-signed` (boolean) | accept an unverifiable TLS certificate | off | off | off |
| `since` | `YYYY-MM-DD`; ignore mail received before it. Never earlier than 2026-04-01 | 2026-04-01 | today | - (always 2026-04-01) |
| `archive-folder` | name of the Archive folder, e.g. `[Gmail]/All Mail` | none | none | - |
| `archive-rule` (boolean) | see [Daemon](#daemon) | off | - | - |
| `interval` | seconds between daemon cycles | 10 | - | - |
| `verbose` (boolean) | log each message | off | off | off |
| `reply-tags` (boolean) | send [tagged reply addresses](message-basics.md#tagged-reply-addresses) | [by provider](message-basics.md#when-tags-are-on) | by provider | - |
| `dry-run` (boolean) | report only | rejected | - | off |
| `delay`, `send-delay`, `sim-send-delay`, `local`, `data-dir`, `fm-host`, `user-email-N`, `user-name-N` | see [Live Simulator](#live-simulator) | rejected | see there | - |

How each tool reads its command line:
- Daemon: `--key value` only; a boolean is the flag alone. `--config` is command line only.
- `--reply-tags` turns tags on and `--no-reply-tags` (command line only) turns them off, for the daemon and all three simulators. Either overrides the config file; if both are given, the last wins.
- Live and local simulator: `--key value` or `--key=value`. `--host-config` and `--role` are command line only. An unknown flag is ignored together with the argument after it.
- Purge: `--key value` for connection settings. Put the config file path first: the first argument that does not start with `--` is taken as the path.

## Message files
A message file is one email, used by the `load` and [`reply`](#the-reply-command) commands:
```
From: [host]
To: [host]
Subject: Fm
Message-ID: [message-id]
Attachment: photo.jpg

Hello, world
```
- Header lines are `Name: value`, names in any letter case. A line starting with a space or tab continues the previous header. Other lines in the header block are ignored.
- The first blank line ends the headers. Blank lines before the body are skipped and the body is trimmed.
- `From`, `To` and `Subject` are required. An address is `a@b` or `Name <a@b>`; `To` may be a comma-separated list. Addresses are compared in lower case.

| Header | Interactive simulator | Live and local simulator |
|---|---|---|
| `From`, `To`, `Subject` | used | used |
| `Message-ID` | used; `[message-id]` becomes a new unique id | ignored; a new id is made |
| `X-friendlymail` | used (one line) | ignored |
| `Attachment` | path to an image, relative to the message file | same |
| `Date` | ignored (the time of loading is used) | ignored |

Attachment types are `.jpg`, `.jpeg`, `.png`, `.gif` and `.webp`. Any other type, or a missing file, is a failed step.

### Placeholders
Replaced everywhere in the file, headers and body, before it is parsed. Other bracketed text is left as it is.

| Placeholder | Becomes |
|---|---|
| `[host]` | `Phil L <phil@test.com>` |
| `[host-name]` | `Phil L` |
| `[host-email]` | `<phil@test.com>` (**with** angle brackets) |
| `[user-N]` | `Alice Johnson <alice@test.com>` |
| `[user-name-N]` | `Alice Johnson` |
| `[user-email-N]` | `alice@test.com` (**without** angle brackets) |

In the live and local simulators, when `fm-host` is set the three host placeholders refer to that address, and the name is the part of it before `@`, unchanged.

N runs from 1 to 20. The built-in test users are, in order, Alice Johnson, Bob Smith, Carol Williams, Dave Brown, Eve Davis, Frank Miller, Grace Wilson, Henry Moore, Iris Taylor, Jack Anderson, Kate Thomas, Liam Jackson, Mia White, Noah Harris, Olivia Martin, Pete Garcia, Quinn Martinez, Rose Robinson, Sam Clark and Tina Lewis. Each has the address `<first name in lower case>@test.com`. The live and local simulators can override them with `user-email-N` and `user-name-N`.

`[user-N]` names a person, not a role type: it is the same person whether a script runs them as `fm-user-N` or `non-fm-user-N` ([Participants and roles](#participants-and-roles)). A user is not the host unless designated as host, so these names do not say "non-host".

The earlier names are not aliases. A message file containing `[non-host-N]`, `[non-host-name-N]` or `[non-host-email-N]` is a [failed step](#failed-steps). A config key or flag `non-host-email-N`, `non-host-name-N` or `non-host-user-N` given to the live or local simulator exits 1 and names the replacement (`user-email-N` or `user-name-N`), so that an old file does not silently fall back to the test users.

## Sim scripts
The sample sim scripts and message files are part of these documents. Sim scripts live at `friendlymail-docs/sim_scripts/<name>/<name>.sim`. List them with `find friendlymail-docs/sim_scripts -name '*.sim'`. Sample message files are in `friendlymail-docs/sim_messages/`. [sim_scripts/README.md](sim_scripts/README.md) describes each sample sim. These paths are from the project root of the code, where the sims are run. Simulator output is not part of these documents: `sim_output/` and the config files stay in the project root, with the code. A script is one command per line. Lines are trimmed; blank lines and lines starting with `#` are ignored. File paths in commands are relative to the current directory.

| Command | Live and local simulator | Interactive simulator |
|---|---|---|
| `start`, `run`, `send` | run one daemon cycle, then wait `delay` | run one daemon cycle and print what was sent |
| `load <file>` | deliver the message file, then run a cycle | before `start`: queue the file. After: queue it and run a cycle |
| `load $N` | not supported | load file number N from the printed list |
| `send "mailto:<to>?subject=<s>&body=<b>"` | deliver that message from this instance's own address, then run a cycle. Quotes are optional; `subject` and `body` are URL-encoded, and `+` means a space | after `start` only; same |
| `reply <file> [type=<messageType>]` | [reply](#the-reply-command) to the latest friendlymail message received, then run a cycle | after `start` only; same |
| `wait-for-inbound step=N` | wait for a message another role delivered at its step N | not supported |
| `wait-for-message type=<messageType>` | local only: wait for a message in this Inbox with that X-friendlymail `messageType` | not supported |
| `show --drafts`, `show --sent` | not supported | after `start` only |
| `if-role <role>` ... `end-role` | run the lines between only when this instance has that role. Blocks do not nest | not supported |
| `q` | stop | stop |

### Participants and roles
Each instance of the live or local simulator plays one participant, named by its role. **A participant is the host only when designated as host (role `host`). Every other participant is a non-host user.**

| Role | Who | Runs friendlymail |
|---|---|---|
| `host` | the host user | yes |
| `fm-user-N` | a non-host user who runs their own friendlymail instance, for their own mailbox | yes |
| `non-fm-user-N` | a non-host user who does **not** run friendlymail: a mailbox and an ordinary mail program | no |

- N is a whole number from 1 to 20 without a leading zero, and is the number of a [test user](#placeholders). `non-fm-user-1` is Alice Johnson (`alice@test.com`). `fm-user-1` is also Alice: the two differ only in whether friendlymail runs for her.
- A script may name several non-host roles of either type, but not both `fm-user-N` and `non-fm-user-N` for the same N.
- The type comes from the role name alone: the `--role` value and the `if-role` lines. No config key sets it. Role names are matched exactly, including letter case.
- These are errors, and the instance exits 1 before it deletes, writes or sends anything: a `--role` value or an `if-role` name that is not one of the three forms (including the earlier `non-host-user-N`); a script naming both types for one N; and a `--role` of one type when the script names the other type for that N.
- The interactive simulator has no roles.

In the product requirements "non-host" still means any sender other than the host, whether or not they run friendlymail.

#### What a non-fm-user does and does not do
No friendlymail runs for a non-fm-user. So they get no Welcome Message, have no friendlymail user account, and nothing on their side generates a reply or notification. A command sent to them, such as the `$ follow` from a host's `$ follow <address>`, stays unanswered in their Inbox. They still receive mail, including what other participants' friendlymail sends them, and can send and reply. They do not run `$ adduser`; a command they send to their own address is only mail, and nothing answers it.

| Command | For a `non-fm-user-N` instance | Counts as a step |
|---|---|---|
| `start`, `run`, `send` | does nothing: no daemon cycle, nothing is read or sent, and no `delay` | yes |
| `load <file>` | deliver the message file; no cycle | yes |
| `send "mailto:..."` | deliver that message from this participant's address; no cycle | yes |
| `reply <file> [type=<messageType>]` | [reply](#the-reply-command) to the latest friendlymail message in their Inbox; no cycle | yes |
| `wait-for-inbound step=N` | as for other roles | no |
| `wait-for-message type=<messageType>` | as for other roles (local mode only) | no |
| `q` | stop | yes |

`start` is allowed and counts, so that a line has the same step number whatever the role type. A non-fm-user block does not need it, and the examples here leave it out. `delay`, `send-delay`, `verbose`, `reply-tags` and `archive-folder` have no effect for this role; `sim-send-delay` still applies before the next line. Waits, [failed steps](#failed-steps) and the exit status work as for other roles.

**Their mail.** A message they `load`, `send` or `reply` with has no X-friendlymail or `Auto-Submitted` header. In local mode it is written to their own `Sent` folder, as a mail program saves sent mail, and to the Inbox of each address in `To`. It is in their own Inbox only if their address is in `To`. In live mode it is sent by SMTP; the simulator saves no copy itself.

#### Example: invite, follow, post and comment with a non-fm-user
`friendlymail-docs/sim_scripts/adduser_send_invite_create_post/adduser_send_invite_create_post.sim`, in which Alice is `non-fm-user-1`:
```
# Set a profile pic, invite, follow, post and comment. Run host and non-fm-user-1 with the same --data-dir.
if-role host
start
load friendlymail-docs/sim_messages/create_command_create_account.txt
load friendlymail-docs/sim_messages/set_profile_pic_linus.txt
load friendlymail-docs/sim_messages/invite.txt
wait-for-inbound step=1
start
load friendlymail-docs/sim_messages/create_post.txt
wait-for-inbound step=2
start
end-role

if-role non-fm-user-1
wait-for-message type=invite
load friendlymail-docs/sim_messages/follow.txt
wait-for-message type=new_post_notification
reply friendlymail-docs/sim_messages/reply_comment.txt type=new_post_notification
end-role
```
Alice's block has two steps: `load` of `$ follow` is step 1 and the `reply` is step 2, so the host waits for `step=1` and `step=2`. (With a `start` line at the top of her block they would be 2 and 3.) She runs no `$ adduser`. Her Inbox gets the invitation, the "You are now following" reply and the new post notification, and no Welcome Message; her `Sent` gets her `$ follow` and her reply.

### Steps and X-Sim-Step
Each instance numbers its own steps from 1. Every command line it executes counts, including `q`, a failing command and a `start` that does nothing for a [non-fm-user](#what-a-non-fm-user-does-and-does-not-do). These do **not** count: blank and comment lines, `if-role`, `end-role`, lines skipped because they belong to another role, `wait-for-inbound` and `wait-for-message`.

A message delivered by `load`, `send` or `reply` carries the header `X-Sim-Step: <step number>`. `wait-for-inbound step=N` waits for a message with that value from another instance, so N is the **other role's** step number. Messages friendlymail itself sends carry no `X-Sim-Step`.

For example, an `fm-user-1` block that runs `start` (step 1), loads its `$ adduser` (step 2), waits for the invitation (no step) and loads `$ follow` (step 3) is waited for with `wait-for-inbound step=3`. A `non-fm-user-1` block that only waits for the invitation and loads `$ follow` is waited for with `step=1` ([example](#example-invite-follow-post-and-comment-with-a-non-fm-user)).

Waits give up after 5 minutes and the run exits 1.

### The reply command
`reply <file> [type=<messageType>]` does what pressing Reply in a mail program does.

**Which message is answered.** Only messages friendlymail sent count: those with an X-friendlymail header, so not script messages or the `$ follow` sent to another host.
- Live and local simulator: the latest one received in this instance's Inbox during this run. Latest is by [message order](message-basics.md#message-order); in local mode, the highest Inbox number. The command does not wait for one to arrive.
- Interactive simulator: the last one sent in this session whose `To` includes the file's `From`.
- With `type=`, only messages with that X-friendlymail `messageType` are considered.

**The file** is a [message file](#message-files). `From` and the body are required. `To` and `Subject` are optional; when present they replace the values below. `Attachment` and placeholders work as for `load`; other headers are ignored.

| Part of the reply | Value |
|---|---|
| `To` | the answered message's `Reply-To`, or its `From` if it has none |
| `Subject` | `Re: ` and its subject; no second `Re: ` if it already starts with one |
| `In-Reply-To` | its Message-ID |
| `References` | its `References`, if any, then its Message-ID, separated by spaces |
| `Message-ID`, `Date` | new |
| `X-Sim-Step` | this step's number |
| Body | the file's body, a blank line, `On <its Date>, <its From> wrote:`, then each line of its plain text prefixed with "> " |

The reply is delivered like a loaded message. It has no X-friendlymail header.

It is a [failed step](#failed-steps) if the file is missing, cannot be parsed, or lacks `From` or a body; if no message qualifies; or, in the interactive simulator, before `start`. Nothing is delivered.

### Failed steps
A step fails when a file is missing or cannot be parsed, an attachment is unusable, a `mailto:` URL is invalid, a wait lacks its argument or is not supported in this mode, or the command is unknown. The tool reports it on standard error and exits with a non-zero status, either at once or after running the remaining lines. *(Assumed; see [Open questions](#open-questions--needs-user-decision).)* This applies to the live and local simulators and to `--script` mode of the interactive simulator; a typed command that fails at the interactive prompt is reported and the session continues.

## Interactive Simulator
friendlymail also includes a simulator for processing simulated messages and showing the resulting output. It uses no network.

```
npm run process -- --host-email phil@test.com --host-name "Phil L" [--reply-tags | --no-reply-tags] [--base-dir <dir>] [--script <file>] [message-file...]
```

| Argument | Meaning |
|---|---|
| `--host-email`, `--host-name` | required. An invalid address exits 1 |
| `--base-dir <dir>` | list every `.txt` file under this directory, including subdirectories, sorted by name. Not a directory: exit 1. Without it, the `.txt` files directly in the tool's own directory are listed |
| `--script <file>` | run the commands in the file, echoing each as `> <command>`, until `q` or the end. Missing file: exit 1 |
| `message-file...` | batch mode: load these files (a missing one gets a warning), run one cycle, print what was sent, exit. Takes precedence over `--script` |

`--reply-tags` and `--no-reply-tags` are described under [Config files](#config-files). Any other `--` argument exits 1.

**Workflow.** Nothing is processed at launch. The prompt is `> ` and the files are listed as "Available .txt files:" with numbers, again after each command. Until `start`, only `load`, `start` and `q` are accepted. `start` runs a daemon cycle, which processes the queued messages and **sends every draft at once**; on an empty store it sends the Welcome Message. There is no command that sends a chosen draft, and `show --drafts` normally prints `Drafts: (none)`.

After a cycle the tool prints `Sent (<count>):` and, for each new message, `--- Sent <n> ---`, `From:`, `To:`, `Subject:`, the decoded X-friendlymail JSON, `Body:` and the body, or `Sent: (none)`. `show --sent` prints all of them.

**Files.** `simulator/sent/` receives each sent message and `simulator/received/` each loaded one, as `1.txt`, `2.txt`, ... (not padded), with `1.html` when there is an HTML part. A `.txt` file holds `From`, `To`, `Subject`, `Date`, `X-friendlymail`, `Reply-To`, `In-Reply-To`, `References` and `Auto-Submitted` (each if present), a blank line and the body. Both directories are emptied at startup. Photos are embedded in the HTML as base64 data.

Exit status is 0 after `q`, end of input or the end of a script, unless a step [failed](#failed-steps).

## Live Simulator
`run-live-sim.ts` runs a sim script against real email accounts, one instance per participant, each with its own config file. A `host` or `fm-user-N` instance runs its own friendlymail daemon for its own account. A `non-fm-user-N` instance runs no daemon: it only sends script messages and reads its Inbox for waits and replies.

```
npm run live-sim -- --host-config <file> <sim-file> [options]
npm run live-sim -- --test-config <file>
```

| Flag | Default | Meaning |
|---|---|---|
| `--host-config <file>` | required | [config file](#config-files) for this instance |
| `<sim-file>` | required | the script |
| `--role <role>` | `host` | `host`, `fm-user-N` or `non-fm-user-N` ([Participants and roles](#participants-and-roles)). Anything else exits 1 |
| `--verbose` | off | summarise sent messages after each cycle |
| `--reply-tags`, `--no-reply-tags` | [by provider](message-basics.md#when-tags-are-on) | turn [tagged reply addresses](message-basics.md#tagged-reply-addresses) on or off |
| `--delay <ms>` | 10000 | **milliseconds** to wait after each cycle |
| `--send-delay <s>` | 0 | **seconds** between the drafts sent in one cycle |
| `--sim-send-delay <s>` | 0 | **seconds** between delivering a script message and the cycle |
| `--fm-host <address>` | none | the friendlymail host that `[host]` refers to, for an `fm-user-N` or `non-fm-user-N` instance. Required for `non-fm-user-N` |
| `--user-email-N`, `--user-name-N` | test users | override [test user](#placeholders) N |
| `--local` | off | [local mode](#local-simulator) |
| `--data-dir <dir>` | `./sim_data` | local mode output |
| `--test-config <file>` | - | log in to the SMTP and IMAP servers in the file, print `OK` or `FAIL: <reason>` for each, exit 0 if all pass and 1 if not. No sim file needed |

With `--role fm-user-N` or `--role non-fm-user-N`, this instance's `host-email` and `host-name` become test user N, unless overridden. In these two roles' config files `host-email` and `host-name` mean the participant's own address and name; they do not make the participant the host. The `host` instance must be given the same address (`user-email-N`), or its messages go to the default test address. A `non-fm-user-N` instance without `fm-host` exits 1, because `[host]` cannot refer to its own address.

At start the tool prints the host, servers (or data directory), since date, script and role. It prints `[step <n>] <line>` for each command (`[step -]` for waits) and `Sim complete.` at the end.

**Delivery.** `load`, `send` and `reply` send the message by SMTP, with the sender `smtp-user`, **to the addresses in its `To` header** (see [Known gaps](#known-gaps-vs-implementation)). The message has `From`, `To`, `Subject`, `Date`, a new `Message-ID` and a UTF-8 plain text body, plus the attachment if any, and `X-Sim-Step`. A `reply` also has `In-Reply-To` and `References`. Replies and notifications are sent by the daemon cycle.

**Waiting.** `wait-for-inbound` checks this account's mail every 5 seconds for a message from this run with the given `X-Sim-Step`, including one that arrived before the wait began. `wait-for-message` is not available.

**Running several participants.** Local mode is the working option today. Whether live multi-participant runs are supported is [undecided](#open-questions--needs-user-decision).

Old friendlymail mail in the account changes the result of a run, so clear it first with [purge](#purge).

**Exit status**: 0 when the script finishes with no [failed step](#failed-steps). 1 for a usage error, a missing config or sim file, a missing required key, an unset variable, a bad role, a wait that times out, or an unexpected error.

## Local Simulator
`--local` runs entirely on disk, with no IMAP or SMTP. Only `host-email` is required.

> **WARNING: at startup the `host` role deletes `--data-dir` and everything in it, recursively and without asking.** Point it only at a directory used for sim output, never at a project, home or other directory with files to keep.

```
npm run live-sim -- --local --host-config local_sim_config_host.txt \
  --role host --data-dir sim_output/<name> <sim-file>
```

**Roles.** The roles of a script are `host` plus every role named in an `if-role` line ([Participants and roles](#participants-and-roles)). Run one instance per role, including each `non-fm-user-N`, all with the same `--data-dir`, and start `host` first. Every other instance waits up to 30 seconds for the `host` instance to have cleared and set up the directory. Every instance then waits up to 30 seconds for all the other roles to start, and exits 1 if one does not. A single-role script needs one instance.

A config file for another role typically has `host-email` (that participant's address), `host-name`, `data-dir` and `fm-host` (the address of the `host` instance). The example files are named for their role: `local_sim_config_host.txt`, `local_sim_config_fm-user-1.txt` and `local_sim_config_non-fm-user-1.txt`. For example, `local_sim_config_non-fm-user-1.txt`:
```
host-email=alice@test.com
host-name=Alice Johnson
fm-host=phil@test.com
```

**Delivery.** Every message, whether from `load`, `send`, `reply` or a daemon cycle, is written to the Inbox of each address in `To` (a tagged reply address goes to the mailbox of its untagged address), with its attachments. A message that a `host` or `fm-user-N` instance delivers with `load`, `send` or `reply` is also written to that instance's own Inbox, which its daemon reads. A message friendlymail sends is also written to the sender's Sent. A [non-fm-user's messages](#what-a-non-fm-user-does-and-does-not-do) are written to their Sent, and not to their own Inbox. One message has one `Message-ID` everywhere and is processed once by each instance.

**Output layout.**
```
<data-dir>/<address>/Inbox/0001.txt
<data-dir>/<address>/Inbox/0001.html
<data-dir>/<address>/Inbox/0001.eml
<data-dir>/<address>/Sent/0001.txt
<data-dir>/.sim-present-<role>
```
- Numbers are four digits, counted separately in each folder from 0001.
- `.txt`: the headers `From`, `To`, `Subject`, `Date`, `Message-ID`, then `X-friendlymail` (the Quoted-Printable encoded JSON, on one line), `X-Sim-Step`, `Reply-To`, `In-Reply-To`, `References` and `Auto-Submitted`, each if present, a blank line and the plain text body. `From` includes the display name when there is one.
- `.html`: the HTML part, only when there is one.
- `.eml`: the same message as a MIME file for mail programs: `multipart/alternative` when there is HTML, else `text/plain`. It has the same headers as the `.txt` file.
- `.sim-present-<role>` marks a running role, for example `.sim-present-non-fm-user-1`. Its form is free.
- A non-fm-user's mailbox has the same layout: `Inbox` holds what they received and `Sent` what they sent.

**Waiting** polls every 2 seconds. `wait-for-inbound` matches a message in this Inbox with that `X-Sim-Step` that another instance wrote, including one that arrived before the wait began. `wait-for-message` matches any message in this Inbox with that `messageType`.

Exit status is as for the [live simulator](#live-simulator).

For Claude Code, the `run-live-sim` skill finds a sim by name, sets up `sim_output/<name>/`, starts the roles and builds the log view: see `.claude/skills/run-live-sim/SKILL.md`.

## Daemon
The daemon is what runs friendlymail for a real account.

```
npm run daemon -- --host-email phil@test.com [options]
npm run daemon -- --config <file>
```

Flags are the [config keys](#config-files) of the daemon column: `--host-email` (required), `--smtp-host`, `--smtp-port`, `--smtp-secure`, `--smtp-user`, `--smtp-pass`, `--imap-host`, `--imap-port`, `--imap-secure`, `--imap-user`, `--imap-pass`, `--interval`, `--since`, `--archive-folder`, `--archive-rule`, `--reply-tags`, `--no-reply-tags`, `--allow-self-signed`, `--verbose` and `--config`. The connection defaults suit a test mail server on localhost. A missing or invalid host address, an unknown option, an unreadable config file or an unset variable exits 1.

It runs one cycle immediately, then waits `interval` seconds after each cycle, until stopped (Ctrl+C). A cycle that fails is logged and the next one still runs.

**A cycle**:
1. Read the mail in the folders that count, not older than `since` ([Storage](message-basics.md#storage-the-mailbox-is-the-only-storage) says which folders, and in what order messages are taken). One `Message-ID` is one message.
2. Work out the messages due, from all the mail read.
3. Send them one after another by SMTP, saving a copy of each in the sent folder, marked as read, with the same `From`, `To`, `Subject`, `Message-ID`, `Reply-To`, `Auto-Submitted`, X-friendlymail header and plain text.
4. Read the mail again, so that the copies are known.

**Sent mail.** `From` is as described in [message-basics.md](message-basics.md#definitions), with the X-friendlymail header, [`Auto-Submitted`](message-basics.md#friendlymails-own-messages), a [tagged `Reply-To`](message-basics.md#tagged-reply-addresses) when tags are on, plain text and HTML parts, and photos attached inline and referenced from the HTML (`cid:post_photo`, `cid:profile_pic`).

**Host display name.** The daemon takes it from the display name on mail in the sent folder that the IMAP user wrote (no X-friendlymail header). The live simulator does the same and falls back to `host-name`; the local simulator uses `host-name`.

**Incoming images.** The first image attachment of a message is converted to JPEG (quality 85), cropped to cover a square: 128 by 128 for `$ usermod --profile-pic`, otherwise 1080 by 1080.

**`--archive-rule`** is for accounts that file the host's own mail straight to the archive. After sending a friendlymail message addressed to the IMAP user, the daemon finds it in `archive-folder` by its X-friendlymail header, trying 5 times one second apart, and copies it to the Inbox. It does nothing without `archive-folder`.

**Gmail.** Use `imap.gmail.com` port 993 and `smtp.gmail.com` port 465, both secure, with an app password. The Archive folder is `[Gmail]/All Mail`. Gmail may change the `Message-ID` of a sent message, so the archive rule matches on the header instead.

## Purge
```
npx tsx purge-friendlymail.ts <config-file> [--dry-run] [--verbose]
```

Purge deletes all friendlymail-related messages from every folder (inbox, sent, archive, trash, etc.) of the IMAP account in `<config-file>`. It needs `imap-host` and `imap-user`. Because the mailbox is the only storage, purging also removes the account, followers, blocks and posts (see [Storage](message-basics.md#storage-the-mailbox-is-the-only-storage)).

**What matches.** A message received on or after 2026-04-01 (FRIENDLYMAIL_EPOCH; the server's receipt date, to the day) is friendlymail-related if either:
- it has an X-friendlymail header; or
- its subject is exactly `Fm`, `fm` or `📻`, or begins with `Fm Like` or `Fm Comment`; or
- it is a [reply](message-basics.md#replies): it has In-Reply-To or References and an address in To has the tagged form `+fm-cmd` or `+fm-` with a 16-character token (no sent copy or post is needed), or its In-Reply-To is the Message-ID of a message that has an X-friendlymail header. Replies have other subjects and no header, yet hold comments and commands. Purge finds these matches before it deletes anything.

A subject or sender that merely mentions friendlymail is not enough.

**Folders.** Every folder the server lists is searched, except ones that cannot be selected. A folder that cannot be opened counts as having no matches. `[Gmail]/All Mail` and `[Gmail]/Archive` are tried even if not listed.

**Gmail.** Deleting moves a message to Trash. Gmail does not delete from `[Gmail]/All Mail` (or `[Google Mail]/All Mail`), so matches there are moved to the Trash folder. A second run, or emptying Trash, is needed to remove them for good.

**Confirmation.** Before it deletes anything, purge prints this, and waits for an answer:
```
This will delete <count> friendlymail messages from <account>.
friendlymail stores the network in these messages, so the account, followers, blocks and posts will be lost.
Type "yes" to continue:
```
`<account>` is the `imap-user` value. `<count>` is the number of different messages (by `Message-ID`) that match across all folders *(assumed; see [Open questions](#open-questions--needs-user-decision))*. Only the answer `yes` deletes. Any other answer, or no input (for example when the input is closed), deletes nothing, prints "Nothing was deleted." and exits with a non-zero status. There is one confirmation per run, covering all folders. `--dry-run` deletes nothing, so it does not ask. When nothing matches, purge does not ask.

**Output.** The server and user being connected to, the number of folders, then for each folder `<folder> … <n> message(s)` (`found` with `--dry-run`, `deleted` otherwise) or `<folder> … none`, and the total. These per-folder numbers count copies in each folder. With `--dry-run` or `--verbose`, each match is printed with its action (`[dry-run]`, `[delete]` or `[move-to-trash]`), UID, subject and date. After deleting on any server it reminds the user about the second run for Gmail.

**Exit status**: 0 after a dry run, a completed deletion or no matches. Non-zero after a refused confirmation, a usage or config error, or a connection or server error.

## Utilities

### Mbox converter
Turns local simulator output into mbox files that Thunderbird can import.
```
npx tsx sim-to-mbox.ts [--sim-data <dir>] [--output <dir>]
```
- `--sim-data` defaults to `sim_data` and `--output` to `thunderbird_import`, both beside the tool. Other arguments are ignored.
- A missing input directory exits 1.
- **The output directory is deleted, with everything in it, before writing.**
- For each `<sim-data>/<address>/<folder>/` it writes one mbox file, `<output>/<address>/<folder>`, with no extension. Messages are taken in number order; one without a `.txt` file is skipped.
- Each message starts with `From <sender address> <Ddd Mon DD HH:MM:SS YYYY>` (the `Date` header in UTC, or now if unreadable) and ends with a blank line.
- With a `.html` file, the message keeps its headers (replacing `Content-Type`, `MIME-Version` and `Content-Transfer-Encoding`) and is `multipart/alternative` with both parts. Without one, `MIME-Version` and a UTF-8 `text/plain` `Content-Type` are added if missing.
- Body lines starting with `From ` get a leading `>`.
- It prints each folder's message count and path, then how to import with the Thunderbird add-on "ImportExportTools NG".

### Log viewer
```
node .claude/skills/run-live-sim/build-viewer.mjs <data-dir>
```
Writes `<data-dir>/index.html`, one self-contained page that opens from disk, and prints `Wrote <path>`. No argument, or not a directory, exits 1.
- Left pane: each address, its folders, and each message as its number and the first 20 characters of its subject (`(no subject)` if none). Hidden files and folders are left out; messages are in number order.
- Right pane, for the selected message: the `.txt` content, then the HTML part in a sandboxed frame where scripts do not run. Missing parts are said to be missing.
- The page title is `Sim output: <directory name>`.

Run it after a sim finishes, because the `host` role deletes the data directory at start.

The tools that render the examples and screenshots in these documents are described in [tools/README.md](tools/README.md).

## Scenarios
```gherkin
Feature: Config files
  Scenario: An environment variable is expanded
    Given the environment variable MAIL_PASS is "s3cret"
    And a config file line "imap-pass=$MAIL_PASS"
    When a tool reads the file
    Then the IMAP password is "s3cret"

  Scenario: An unset variable stops the tool
    Given a config file line "imap-pass=$NOT_SET"
    When a tool reads the file
    Then the output contains "environment variable $NOT_SET is not set"
    And the exit status is 1

  Scenario: The command line overrides the file
    Given a daemon config file with "interval=30"
    When the daemon is started with "--config <file> --interval 5"
    Then it polls every 5 seconds

  Scenario: The daemon rejects an unknown key
    Given a daemon config file with "host-name=Phil L"
    When the daemon is started with that file
    Then the exit status is 1

Feature: Message files and sim scripts
  Scenario Outline: Placeholders are expanded
    Given the host is "phil@test.com" with display name "Phil L"
    When a message file containing "<placeholder>" is loaded
    Then it reads "<result>"

    Examples:
      | placeholder        | result                  |
      | [host]             | Phil L <phil@test.com>  |
      | [host-email]       | <phil@test.com>         |
      | [user-email-1]     | alice@test.com          |
      | [user-2]           | Bob Smith <bob@test.com> |

  Scenario: Steps are numbered per role, ignoring waits and other roles
    Given a script with the lines "start", an if-role block for "host" with one load, "wait-for-message type=invite" and "load accept.txt"
    When the "fm-user-1" instance runs it
    Then the message from "accept.txt" carries "X-Sim-Step: 2"

  Scenario: A failed step gives a non-zero exit
    Given a script containing "load missing.txt"
    When the script is run
    Then the missing file is reported
    And the exit status is not 0

Feature: Interactive simulator
  Scenario: Nothing is sent before start
    Given the simulator is started with host email "phil@test.com" and host name "Phil L"
    Then no message has been sent

  Scenario: start sends the Welcome Message
    Given the simulator is started with host email "phil@test.com" and host name "Phil L"
    When the simulator user enters "start"
    Then 1 message is sent, the Welcome Message
    And "simulator/sent/1.txt" exists
    And Drafts is empty

  Scenario: A queued file is processed by start
    Given the simulator user has entered "load friendlymail-docs/sim_messages/create_command_create_account.txt"
    When the simulator user enters "start"
    Then the account is created and the reply is sent

  Scenario: Other commands wait for start
    Given the simulator has not been started
    When the simulator user enters "show --sent"
    Then the user is told to load files or enter "start"

Feature: Live simulator
  Scenario: Testing a config
    When "npm run live-sim -- --test-config <file>" is run with valid credentials
    Then SMTP and IMAP are reported "OK"
    And the exit status is 0

  Scenario: A loaded message goes to its recipient
    Given a message file addressed to "phil@test.com"
    When the instance for "alice@test.com" loads it
    Then it is delivered to "phil@test.com" with an X-Sim-Step header

Feature: Local simulator
  Scenario: Local mode writes mailboxes to disk without IMAP/SMTP
    Given a sim script and the flags "--local --role host --data-dir sim_output/demo"
    When the sim is run
    Then no IMAP or SMTP connection is made
    And messages are written to "sim_output/demo/<email>/Inbox/NNNN.txt" and "sim_output/demo/<email>/Sent/NNNN.txt"
    And each has a ".eml" file, and a ".html" file when it has an HTML part

  Scenario: The host role clears the data directory
    Given "sim_output/demo/old.txt" exists
    When the "host" role is started with "--local --data-dir sim_output/demo"
    Then "sim_output/demo/old.txt" no longer exists

  Scenario: Multi-participant sims share one data dir
    Given a sim that names "fm-user-1" in an if-role line
    When the "host" role is started first
    And the "fm-user-1" role is started with the same --data-dir
    Then both roles read and write mailboxes under the same data dir

  Scenario: A missing role times out
    Given a sim that names "fm-user-1" in an if-role line
    When only the "host" role is started
    Then after 30 seconds it exits with status 1

Feature: Sim roles
  Scenario Outline: Old and unknown role names are rejected
    When the simulator is started with "--local --role <role> --data-dir sim_output/demo"
    Then the exit status is 1
    And nothing in "sim_output/demo" is deleted or written

    Examples:
      | role            |
      | non-host-user-1 |
      | user-1          |
      | fm-user-0       |
      | non-fm-user-21  |

  Scenario: A script with an old role name is rejected
    Given a script with an if-role block for "non-host-user-1"
    When the "host" role runs it
    Then the exit status is 1

  Scenario: One person cannot have both types
    Given a script with if-role blocks for "fm-user-1" and "non-fm-user-1"
    When the "host" role runs it
    Then the exit status is 1

  Scenario: The role type on the command line must match the script
    Given a script with an if-role block for "non-fm-user-1"
    When the "fm-user-1" role runs it
    Then the exit status is 1

  Scenario: An old placeholder fails the step
    Given a message file containing "[non-host-email-1]"
    When a script loads it
    Then nothing is delivered
    And the exit status is not 0

  Scenario: An old config key is rejected
    Given a simulator config file with "non-host-email-1=alice@test.com"
    When a local sim is started with it
    Then the output names "user-email-1"
    And the exit status is 1

  Scenario: A non-fm-user needs fm-host
    Given a "non-fm-user-1" config file without "fm-host"
    When the "non-fm-user-1" role is started
    Then the exit status is 1

Feature: Non-fm-user
  Background:
    Given the local simulator, with host "phil@test.com" and "non-fm-user-1" at "alice@test.com"

  Scenario: No friendlymail runs for a non-fm-user
    Given a script whose "non-fm-user-1" block is "start"
    When the roles are run
    Then "alice@test.com" has no Welcome Message
    And friendlymail sends nothing from "alice@test.com"

  Scenario: start counts as a step
    Given a "non-fm-user-1" block with the lines "start" and "load friendlymail-docs/sim_messages/follow.txt"
    When the role is run
    Then the delivered message carries "X-Sim-Step: 2"

  Scenario: A non-fm-user's mail is saved in their Sent folder
    When "non-fm-user-1" loads a follow message addressed to the host
    Then it is in the "Sent" folder of "alice@test.com" and the "Inbox" of "phil@test.com"
    And it is not in the "Inbox" of "alice@test.com"
    And it has no X-friendlymail header

  Scenario: Invite, follow, post and comment without friendlymail
    Given the script "adduser_send_invite_create_post.sim"
    When the "host" and "non-fm-user-1" roles are run
    Then both exit with status 0
    And "alice@test.com" receives the invitation, the "You are now following" reply and the new post notification
    And "alice@test.com" receives no Welcome Message and no adduser reply
    And her "$ follow" carries "X-Sim-Step: 1" and her reply "X-Sim-Step: 2"
    And "phil@test.com" receives a new follower notification and a new comment notification
    And the "Sent" folder of "alice@test.com" holds her follow message and her reply

  Scenario: A command sent to a non-fm-user gets no answer
    When "phil@test.com" sends "$ follow alice@test.com"
    Then "alice@test.com" receives the message "$ follow"
    And nothing is sent back to "phil@test.com" from "alice@test.com"

Feature: Reply command
  Scenario: A follower replies to the latest notification
    Given the local simulator with "--reply-tags" and an instance that has received a new post notification
    When its script runs "reply nice.txt"
    Then the message delivered to the host has In-Reply-To the notification's Message-ID
    And its To is the notification's Reply-To
    And it carries X-Sim-Step

  Scenario: Choosing by message type
    Given an instance whose latest friendlymail message is a follow_response and that earlier received a new post notification
    When its script runs "reply nice.txt type=new_post_notification"
    Then the new post notification is answered

  Scenario: Nothing to reply to
    Given an instance that has received no friendlymail message
    When its script runs "reply nice.txt"
    Then the step fails and nothing is delivered

Feature: Daemon
  Scenario: A failed cycle does not stop the daemon
    Given the mail server is unreachable for one cycle
    When the daemon is running
    Then the error is logged
    And another cycle runs after the interval

Feature: Purge
  Scenario: Dry run changes nothing
    When "npx tsx purge-friendlymail.ts <config-file> --dry-run" is run
    Then no confirmation is asked
    And the messages that would be purged are reported
    And no messages are deleted

  Scenario Outline: Purge matches friendlymail messages
    Given an account with a message with <match>
    When "npx tsx purge-friendlymail.ts <config-file>" is run
    And the user answers "yes"
    Then the message is deleted

    Examples:
      | match                       |
      | an X-friendlymail header    |
      | subject "Fm"                |
      | subject "fm"                |
      | subject "📻"                |
      | subject "Fm Like ❤️:261"    |
      | subject "Fm Comment 💬:261" |

  Scenario: Purge asks before deleting
    Given an account with 2 friendlymail messages
    When "npx tsx purge-friendlymail.ts <config-file>" is run
    Then the output contains "This will delete 2 friendlymail messages"
    And no messages are deleted before an answer is given

  Scenario: A message in two folders is counted once
    Given one friendlymail message that is in two folders
    When "npx tsx purge-friendlymail.ts <config-file>" is run
    Then the output contains "This will delete 1 friendlymail messages"

  Scenario Outline: Anything but yes deletes nothing
    Given an account with 2 friendlymail messages
    When "npx tsx purge-friendlymail.ts <config-file>" is run
    And the answer is <answer>
    Then no messages are deleted
    And the output contains "Nothing was deleted."
    And the exit status is not 0

    Examples:
      | answer                       |
      | "y"                          |
      | "no"                         |
      | an empty line                |
      | missing because input closed |

  Scenario Outline: Purge matches replies
    Given an account with a reply with subject "Re: hello" recognised by <means>
    When "npx tsx purge-friendlymail.ts <config-file>" is run
    And the user answers "yes"
    Then the reply is deleted

    Examples:
      | means                                             |
      | a tagged To address, with an In-Reply-To header    |
      | In-Reply-To a message with an X-friendlymail header |

  Scenario: Purge leaves other mail alone
    Given an account with a message with subject "Lunch?" and no X-friendlymail header
    When "npx tsx purge-friendlymail.ts <config-file>" is run
    Then the message is not deleted

  Scenario: Purge ignores messages before the epoch
    Given an account with a friendlymail message dated 2026-03-01
    When "npx tsx purge-friendlymail.ts <config-file>" is run
    Then the message is not deleted

  Scenario: Verbose lists each match
    When "npx tsx purge-friendlymail.ts <config-file> --dry-run --verbose" is run
    Then each matching message is printed
    And no messages are deleted
```

## Decisions
- **Sim role names (user decision)**: unless a user is designated as host, they are assumed to be a non-host user. `non-host-user-1` becomes `fm-user-1` or `non-fm-user-1`. A non-fm-user is a user who does not run friendlymail.
- **Alice in the post and comment sim (user decision)**: in `adduser_send_invite_create_post.sim` Alice is `non-fm-user-1` (`alice@test.com`). She does not run friendlymail, so she has no Welcome Message and no `$ adduser`: she receives the invitation, sends `$ follow`, receives the post notification and replies to it.
- **Accept-invite sim (user decision)**: in `accept_invite.sim` Alice is `fm-user-1`. She runs friendlymail and `$ adduser` there, so the samples cover both kinds of non-host user.
- **Sim role rules (confirmed by the user)**: `fm-user-N` and `non-fm-user-N` are the same person, and one script cannot use both for one N; the placeholders and config keys are `[user-N]`, `[user-name-N]`, `[user-email-N]`, `user-email-N` and `user-name-N`, and the old names are errors; `start` does nothing for a non-fm-user but counts as a step; a non-fm-user's sent mail is saved in their `Sent`, while mail a `host` or `fm-user-N` script sends by hand is not; a bad or mismatched role name, or a `non-fm-user-N` without `fm-host`, exits 1 before anything is deleted.
- **Purge confirmation (user decision)**: purge asks before deleting. There is no option to skip the question.
- **Purge scope**: only friendlymail messages (X-friendlymail header, Fm/fm/📻/"Fm Like"/"Fm Comment" subjects, or replies to friendlymail messages), in all folders, received on or after 2026-04-01. Source: purge-friendlymail.ts and FRIENDLYMAIL_EPOCH in src/constants.ts.
- **This document is the reference** for flags, config keys and formats; comments in the code are not. Where the two differ, see the known gaps.
- **Sources**: run-daemon.ts, run-live-sim.ts, run-process-messages.ts, purge-friendlymail.ts, sim-to-mbox.ts, build-viewer.mjs, and src/models/ (EmailMailProvider, LocalSimMailProvider, SimMessageProvider, Daemon).
- **Local simulator .html files**: written only for messages that have an HTML part. Source: LocalSimMailProvider.impl.ts.

## Known gaps vs. implementation
Found by reading the code; none was run.
- The simulators accept only `host` and `non-host-user-N`, and use `[non-host-…]` placeholders and `non-host-…` config keys. There is no `fm-user-N` or `non-fm-user-N`, and every instance runs a friendlymail daemon.
- purge-friendlymail.ts deletes without asking.
- Purge does not find a `📻` message that has no X-friendlymail header: it only searches for subjects containing "Fm".
- Purge has no count of different messages; its total counts the copies in each folder.
- Live mode delivers every `load` and `send` to the instance's own address, whatever `To` says, so a non-host instance does not reach the host.
- Live mode `send` adds no `X-Sim-Step`, so another instance cannot wait for it.
- Live mode `wait-for-inbound` asks the server for mail since today's date (IMAP has no time of day), so it can match the same step from an earlier run that day.
- Local mode `send` writes only to the instance's own Inbox.
- Local mode: a message delivered to another participant loses its attachments; images are not resized; `.eml` and `.html` files do not contain the photos they refer to.
- The interactive simulator shows and saves sender addresses without display names.
- Local mode rejects `.webp` attachments, which live mode and the interactive simulator accept.
- Local mode records a sent message's `Message-ID` with angle brackets in memory and reads it back without, so a self-addressed message can be held twice.
- Role marker files are never removed, so a wait does not notice that the other instances have exited.
- A failed step is logged and the run still exits 0.
- At the interactive prompt or in `--script` mode, a `load` of a file that cannot be parsed ends the program with an error.
- The daemon's usage message suggests `--help`, which it rejects.
- Comments at the top of run-live-sim.ts are out of date (several flags and script commands are missing), and its config example has end-of-line comments that would become part of the values.
- `sim_messages/welcome.txt` uses a `[host-address]` placeholder and a multi-line X-friendlymail header, neither of which is supported.
- Which folders are read and how messages are ordered: see [message-basics.md](message-basics.md#known-gaps-vs-implementation).

## Open questions — needs user decision
The requirements above use the answer marked "assumed" until confirmed or changed.
- **Exit status after a failed sim step**: assumed non-zero, whether the run stops there or finishes first. Recommended.
- **Live multi-participant runs**: should they be supported? The intended delivery is to the `To` address, which is not implemented. Local mode is the working option today. No requirement is assumed either way.
- **What `<count>` counts in the purge confirmation**: assumed different messages, matching the rule that one `Message-ID` in several folders is one message. The alternative is every copy in every folder, which is what the current totals count.
