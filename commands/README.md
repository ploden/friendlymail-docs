# Command messages (general requirements)

Covers the README section "Command Messages". This file holds the requirements shared by all commands; each command type has its own file (listed below). The invite, follow, follow --show, unfollow, post-follow commands (follow --post, follow --posts, unfollow --post) and follower-control commands (block, unblock, follow --pending, follow --remove, invite --revoke, invite --show) are in [followers-and-invites.md](../followers-and-invites.md).

## General requirements
friendlymail supports commands, similar to a CLI. A command must be preceded by "$". Some commands are only supported when the sender is the host. Others are supported for any sender. For example, the "help" command may be used by any sender. The "adduser" command may only be used by the host. The following commands are supported.

friendly-mail supports the following types of command messages:
- help
- adduser
- invite
- invite --addfollower
- invite --revoke and invite --show (host only)
- follow
- follow --show
- follow --post, follow --posts and unfollow --post (followers; follow individual posts, see [followers-and-invites.md](../followers-and-invites.md#following-a-post))
- follow --pending, follow --approve, follow --decline and follow --remove (host only)
- block, block --show and unblock (host only)
- follow <address> and unfollow <address> (host only; described in [followers-and-invites.md](../followers-and-invites.md))
- unfollow
- usermod --profile-pic

Rules that apply to all commands:
- `follow --post`, `follow --posts` and `unfollow --post` are follower commands, not host-only commands: a sender who is not a follower gets "<command>: Permission denied", and the host gets a fatal because the host already receives every comment on their own posts.
- Signatures and quoted text are removed from the body before the command is read; see [Incoming message bodies](../message-basics.md#incoming-message-bodies).
- A command is sent with a friendlymail subject, or as a [reply](../message-basics.md#replies) to any friendlymail message, including a post or comment notification.
- Command matching is case-sensitive and the body must begin with "$" (a leading "$ " followed by the command name).
- A host-only command (adduser, invite, invite --addfollower, invite --revoke, invite --show, usermod, follow --pending, follow --approve, follow --decline, follow --remove, block, block --show, unblock, and the address forms of follow and unfollow) sent by a non-host gets a "<command>: Permission denied" reply and is not executed. The permission check happens before any other check (an existing account, a missing attachment, and so on).
- Every reply is sent From `friendlymail <host address>` To the sender of the command, echoes the command on its first line, and ends with the footer.
- A host command that needs a friendlymail user account (invite and its flags, usermod, and the follower controls) gets "<command>: Fatal: a friendlymail user account is required for this command." when no account exists.
- The HTML part of each example reply is stored under [html/](html/) and rendered with WebKit (desktop 900px, iPhone 390pt) under [images/](images/); regenerate both with the steps in [../tools/README.md](../tools/README.md). The docs link to these files and do not embed raw HTML.
- The reply carries an X-friendlymail header with the messageType for that command (see [message-basics.md](../message-basics.md)).

## Per-command documents
| Document | Summary |
|---|---|
| [help.md](help.md) | `$ help` (list of all commands) and `$ help <command>` (per-command help topics). |
| [adduser.md](adduser.md) | `$ adduser`: create the host's friendlymail user account (host only, once). |
| [usermod.md](usermod.md) | `$ usermod --profile-pic`: set the host's profile pic from an attached photo. |
| [command-not-found.md](command-not-found.md) | The reply to unrecognized commands and to host free text before an account exists. |
| [../followers-and-invites.md](../followers-and-invites.md) | invite, invite --addfollower, follow, follow --show, unfollow, post following (follow --post, follow --posts, unfollow --post), and the follower controls (block, unblock, follow --pending, follow --remove, invite --revoke, invite --show). |

## Scenarios

```gherkin
Feature: Command messages
  Background:
    Given the host is "phil@test.com" with display name "Phil L"
    And the footer text is "friendlymail, an open-source, email-based, alternative social network"

  Scenario: Commands must be preceded by "$"
    Given no friendlymail user exists
    When "phil@test.com" sends a message with subject "Fm" and body "help"
    Then friendlymail replies with a command not found message
    And the reply body contains "friendlymail: command not found: help"

  Scenario: Matching is case-sensitive
    When "phil@test.com" sends a message with subject "Fm" and body "$ HELP" to "phil@test.com"
    Then friendlymail replies with a command not found message
    And the reply body contains "friendlymail: command not found: $ HELP"

  Scenario: Every reply carries X-friendlymail metadata
    When "phil@test.com" sends a message with subject "Fm" and body "$ help" to "phil@test.com"
    Then the reply has X-friendlymail messageType "help"
    And the reply is From "friendlymail <phil@test.com>"

  Scenario Outline: Host-only commands are denied to non-hosts
    Given a friendlymail user exists for "phil@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "<command>" to "phil@test.com"
    Then friendlymail replies From "friendlymail <phil@test.com>" To "kath@test.com"
    And the reply body contains "<command>"
    And the reply body contains "<result>"
    And the command is not executed

    Examples:
      | command                              | result                  |
      | $ adduser                            | adduser: Permission denied |
      | $ invite dave@test.com               | invite: Permission denied  |
      | $ invite --addfollower dave@test.com | invite: Permission denied  |
      | $ usermod --profile-pic              | usermod: Permission denied |
      | $ block dave@test.com                | block: Permission denied   |
      | $ unblock dave@test.com              | unblock: Permission denied |
      | $ follow --remove dave@test.com      | follow: Permission denied  |
      | $ invite --revoke dave@test.com      | invite: Permission denied  |

  Scenario: help may be used by any sender
    Given "kath@test.com" is not the host
    When "kath@test.com" sends a message with subject "Fm" and body "$ help" to "phil@test.com"
    Then friendlymail replies with a help message

  Scenario: help does not require a friendlymail user
    Given no friendlymail user exists
    When "phil@test.com" sends a message with subject "Fm" and body "$ help" to "phil@test.com"
    Then friendlymail replies with a help message
```

## Decisions
- **Command list**: all the commands in the list at the top of this document (including invite --addfollower, follow --show, follow --approve, follow --decline, and the address forms of follow and unfollow) are supported commands; the short README list was incomplete. Why: all are defined in README sections and handled/tested.
- **Host unknown `$` commands, usermod edge cases, invite missing/invalid address fatal, follow/unfollow with no host account stays silent**: confirmed as above under the user's "use your best judgement".
- **Permission precedence**: the host-only check comes first, so a non-host always gets Permission denied even if a user already exists. Why: matches the code path in src/MessageProcessor.impl.ts and the permissions test.

Command-specific decisions are in the per-command documents.

## Known gaps vs. implementation
- The `$ help` reply of the implementation (text and HTML parts) lists only the commands it implements (`help`, `adduser`, `invite`, `follow` and their help links); the example in [help.md](help.md) lists every command in this specification. Both parts are rendered from the same data, so they agree with each other.
- Other gaps are in the per-command documents.

## Open questions — needs user decision
None for this document.
