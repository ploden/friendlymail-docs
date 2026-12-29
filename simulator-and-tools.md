# Simulator and Tools

Covers the README sections "Simulator" (Interactive, Live, Local, Sim Scripts) and "Purge". Usage details remain here; the [friendlymail-js README](https://github.com/ploden/friendlymail-js#readme) links to this document.

## Interactive Simulator
friendlymail also includes a simulator for processing simulated messages and showing the resulting output.

```
npm run process -- --host-email ploden@gmail.com --host-name "Peter L" --base-dir sim_messages
```

After starting the simulator with an empty MessageStore, a Welcome Message should be added to drafts. The simulator user can send the draft using the send command:

```
> send $1
```

This will send the first available draft, which will move the message from Drafts to Sent. Drafts should then be empty, and Sent should contain one message.

## Live Simulator
`run-live-sim.ts` runs a `.sim` script against real email accounts (one instance per participant, each with its own `--host-config`):

```
npx tsx run-live-sim.ts --host-config <file> <sim-file> [options]
```

See the header comment of `run-live-sim.ts` for the full flag and host-config reference, and the Purge section below for clearing account state first.

## Local Simulator
Add `--local` to run entirely on disk — no IMAP/SMTP. Mailboxes are written to `--data-dir` as `<data-dir>/<email>/{Inbox,Sent}/NNNN.txt|html`:

```
npx tsx run-live-sim.ts --local --host-config local_sim_config_host.txt \
  --role host --data-dir sim_output/<name> <sim-file>
```

Multi-participant sims run one instance per role (`host` plus each `non-host-user-N` named in an `if-role` line), all sharing one `--data-dir`; start `host` first.

For Claude Code, the `run-live-sim` skill automates resolving a sim by name, output-dir setup, and multi-role launches — see `.claude/skills/run-live-sim/SKILL.md`.

## Sim Scripts
Sim scripts live at `sim_scripts/<name>/<name>.sim`. List them with `find sim_scripts -name '*.sim'`. Example workflow: run the `adduser_send_invite_create_post.sim` sim file, then analyze the output for bugs.

## Purge
```
npx tsx purge-friendlymail.ts <config-file> [--dry-run] [--verbose]
```

Purge deletes all friendlymail-related messages from every folder (inbox, sent, archive, trash, etc.) of the IMAP account in `<config-file>`. A message is friendlymail-related if it has an X-friendlymail header, or its subject is "Fm", "fm", "📻", or begins with "Fm Like" or "Fm Comment". Only messages dated on or after 2026-04-01 (FRIENDLYMAIL_EPOCH) are fetched, processed or purged. `--dry-run` reports what would be deleted without deleting; `--verbose` prints each matching message as it is found. Gmail moves deleted messages to Trash, so a second run (or emptying Trash) is needed to expunge them.

## Scenarios
```gherkin
Feature: Interactive simulator
  Scenario: A Welcome Message is drafted at startup
    Given the simulator is started with host email "ploden@gmail.com" and host name "Peter L"
    And the MessageStore is empty
    Then Drafts contains 1 message
    And that message is a Welcome Message
    And Sent is empty

  Scenario: send $1 sends the first draft
    Given the simulator is started with an empty MessageStore
    And Drafts contains the Welcome Message
    When the simulator user enters "send $1"
    Then the Welcome Message moves from Drafts to Sent
    And Drafts is empty
    And Sent contains 1 message

Feature: Local simulator
  Scenario: Local mode writes mailboxes to disk without IMAP/SMTP
    Given a sim script and the flags "--local --role host --data-dir sim_output/demo"
    When the sim is run
    Then no IMAP or SMTP connection is made
    And messages are written to "sim_output/demo/<email>/Inbox/NNNN.txt" and "sim_output/demo/<email>/Sent/NNNN.txt"
    And HTML parts are written alongside as ".html" files

  Scenario: Multi-participant sims share one data dir
    Given a sim that names "non-host-user-1" in an if-role line
    When the "host" role is started first
    And the "non-host-user-1" role is started with the same --data-dir
    Then both roles read and write mailboxes under the same data dir

Feature: Purge
  Scenario: Dry run changes nothing
    When "npx tsx purge-friendlymail.ts <config-file> --dry-run" is run
    Then the messages that would be purged are reported
    And no messages are deleted

  Scenario Outline: Purge matches friendlymail messages
    Given an account with a message with <match>
    When "npx tsx purge-friendlymail.ts <config-file>" is run
    Then the message is deleted

    Examples:
      | match                       |
      | an X-friendlymail header    |
      | subject "Fm"                |
      | subject "fm"                |
      | subject "📻"                |
      | subject "Fm Like ❤️:261"    |
      | subject "Fm Comment 💬:261" |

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
- **Purge scope**: only friendlymail messages (X-friendlymail header or Fm/fm/📻/"Fm Like"/"Fm Comment" subjects), in all folders, dated on or after 2026-04-01. `--verbose` prints each match. Why: the header comment of purge-friendlymail.ts and FRIENDLYMAIL_EPOCH in src/constants.ts.
- **Live simulator flags**: the header comment of `run-live-sim.ts` is the authoritative flag reference; not duplicated here.
- **Welcome after send**: sending the Welcome draft does not conflict with the welcome-once rule; Sent holds 1 message. See [welcome-message.md](welcome-message.md).
- **Local simulator .html files**: written only for messages that have an HTML part. Why: LocalSimMailProvider.impl.ts ("The .html file is written only when html is present").
