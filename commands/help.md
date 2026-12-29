# help and help <command>

Part of the [command messages](README.md) requirements. See [general requirements for all commands](README.md) for the rules that apply to every command reply (the `$` prefix, case-sensitivity, permission precedence, reply addressing, footer and X-friendlymail header).

The help command provides information about friendlymail. When a message with subject "Fm" and body "$ help" is sent to the host, a help message should be sent in reply.

Example message containing the help command:
```
From: Phil L <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>

$ help

```

Every recipient of the help reply, host or not, is told that deleting the host's friendlymail email can change the network, in this sentence: "This network is stored in the host's email, so deleting friendlymail messages from the host's mailbox, or moving them to Trash or Spam, can change it."

Example reply (the help reply lists every supported command):
<!-- example:text help -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"help","inReplyTo":"<id of the help command message>"}

$ help
friendlymail: friendlymail, version 0.0.1
These shell commands are defined internally.  Type `$ help' to see this list.

Type `$ adduser' to create an account and start using friendlymail.

Type `$ help adduser' to find out more about the function `adduser'.

This network is stored in the host's email, so deleting friendlymail messages from the host's mailbox, or moving them to Trash or Spam, can change it.

$ help: mailto:phil@test.com?subject=Fm&body=%24%20help
$ adduser: mailto:phil@test.com?subject=Fm&body=%24%20adduser
$ help adduser: mailto:phil@test.com?subject=Fm&body=%24%20help%20adduser
$ invite: mailto:phil@test.com?subject=Fm&body=%24%20invite
$ help invite: mailto:phil@test.com?subject=Fm&body=%24%20help%20invite
$ invite --addfollower: mailto:phil@test.com?subject=Fm&body=%24%20invite%20--addfollower
$ help invite --addfollower: mailto:phil@test.com?subject=Fm&body=%24%20help%20invite%20--addfollower
$ invite --revoke: mailto:phil@test.com?subject=Fm&body=%24%20invite%20--revoke
$ help invite --revoke: mailto:phil@test.com?subject=Fm&body=%24%20help%20invite%20--revoke
$ invite --show: mailto:phil@test.com?subject=Fm&body=%24%20invite%20--show
$ help invite --show: mailto:phil@test.com?subject=Fm&body=%24%20help%20invite%20--show
$ follow: mailto:phil@test.com?subject=Fm&body=%24%20follow
$ help follow: mailto:phil@test.com?subject=Fm&body=%24%20help%20follow
$ follow --show: mailto:phil@test.com?subject=Fm&body=%24%20follow%20--show
$ help follow --show: mailto:phil@test.com?subject=Fm&body=%24%20help%20follow%20--show
$ follow --pending: mailto:phil@test.com?subject=Fm&body=%24%20follow%20--pending
$ help follow --pending: mailto:phil@test.com?subject=Fm&body=%24%20help%20follow%20--pending
$ follow --approve: mailto:phil@test.com?subject=Fm&body=%24%20follow%20--approve
$ help follow --approve: mailto:phil@test.com?subject=Fm&body=%24%20help%20follow%20--approve
$ follow --decline: mailto:phil@test.com?subject=Fm&body=%24%20follow%20--decline
$ help follow --decline: mailto:phil@test.com?subject=Fm&body=%24%20help%20follow%20--decline
$ follow --remove: mailto:phil@test.com?subject=Fm&body=%24%20follow%20--remove
$ help follow --remove: mailto:phil@test.com?subject=Fm&body=%24%20help%20follow%20--remove
$ follow --post: mailto:phil@test.com?subject=Fm&body=%24%20follow%20--post
$ help follow --post: mailto:phil@test.com?subject=Fm&body=%24%20help%20follow%20--post
$ follow --posts: mailto:phil@test.com?subject=Fm&body=%24%20follow%20--posts
$ help follow --posts: mailto:phil@test.com?subject=Fm&body=%24%20help%20follow%20--posts
$ unfollow: mailto:phil@test.com?subject=Fm&body=%24%20unfollow
$ help unfollow: mailto:phil@test.com?subject=Fm&body=%24%20help%20unfollow
$ unfollow --post: mailto:phil@test.com?subject=Fm&body=%24%20unfollow%20--post
$ help unfollow --post: mailto:phil@test.com?subject=Fm&body=%24%20help%20unfollow%20--post
$ block: mailto:phil@test.com?subject=Fm&body=%24%20block
$ help block: mailto:phil@test.com?subject=Fm&body=%24%20help%20block
$ block --show: mailto:phil@test.com?subject=Fm&body=%24%20block%20--show
$ help block --show: mailto:phil@test.com?subject=Fm&body=%24%20help%20block%20--show
$ unblock: mailto:phil@test.com?subject=Fm&body=%24%20unblock
$ help unblock: mailto:phil@test.com?subject=Fm&body=%24%20help%20unblock
$ usermod --profile-pic: mailto:phil@test.com?subject=Fm&body=%24%20usermod%20--profile-pic
$ help usermod --profile-pic: mailto:phil@test.com?subject=Fm&body=%24%20help%20usermod%20--profile-pic

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part (help list).** Source: [html/help.html](html/help.html)

| Desktop | iPhone |
|---|---|
| ![help on desktop](images/help-desktop.png) | ![help on iPhone](images/help-mobile.png) |

### help <command>
`$ help <command>` shows detailed help for one command. It may be used by any sender, requires no account, and replies From `friendlymail <host address>` To the sender with messageType "help", an HTML part, and the footer. The topic is the command as it appears after `$ ` (for example `adduser`, `invite --addfollower`, `follow --show`) and matching is case-sensitive. The reply echoes the command, then gives a line `<command name>: <usage>`, a description, who may use the command, and a "Try it" mailto link whose body is the command. Topics and their text:

| Topic | Usage line | Description | Permissions |
|---|---|---|---|
| `help` | `$ help [command]` | Show the list of commands, or detailed help for one command. | Any sender may use this command; no account is required. |
| `adduser` | `$ adduser` | Create the friendlymail user account for this host. An account is required for posting. | Only the host may use this command. An account can be created only once. |
| `invite` | `$ invite <address>` | Send <address> an invitation to follow you. When they accept, they are added as a follower automatically. | Only the host may use this command; a friendlymail user account is required. |
| `invite --addfollower` | `$ invite --addfollower <address>` | Add <address> as a follower without waiting for them to accept. Use this only if they have agreed or will certainly want your posts. | Only the host may use this command; a friendlymail user account is required. |
| `invite --revoke` | `$ invite --revoke <address>` | Withdraw the outstanding invitation to <address>. If they later follow, it is treated as a request you must approve. They are not notified. | Only the host may use this command; a friendlymail user account is required. |
| `invite --show` | `$ invite --show` | List your outstanding invitations, with a link to revoke each. | Only the host may use this command; a friendlymail user account is required. |
| `follow` | `$ follow` | Follow the user attached to this host. If the host has invited you, you are added at once; otherwise a follow request is sent and the host must approve it. | Any sender may use this command; no account is required. |
| `follow --show` | `$ follow --show` | List the followers of the host user. | The host and the host's followers may use this command. |
| `follow --pending` | `$ follow --pending` | List the pending follow requests, with links to approve or decline each. | Only the host may use this command; a friendlymail user account is required. |
| `follow --approve` | `$ follow --approve <address>` | Approve the pending follow request from <address>; they become your follower and are told so. | Only the host may use this command; a friendlymail user account is required. |
| `follow --decline` | `$ follow --decline <address>` | Decline the pending follow request from <address>. They are not notified. | Only the host may use this command; a friendlymail user account is required. |
| `follow --remove` | `$ follow --remove <address>` | Remove <address> from your followers. They are not notified and may ask to follow again. | Only the host may use this command; a friendlymail user account is required. |
| `follow --post` | `$ follow --post <postId>` | Follow one of the host's posts to be notified when others comment on it. Commenting on a post follows it automatically. | Only the host's followers may use this command. |
| `follow --posts` | `$ follow --posts` | List the posts you follow, with a link to unfollow each. | Only the host's followers may use this command. |
| `unfollow` | `$ unfollow` | Stop following the host user. You stop receiving their posts. | Any sender may use this command; no account is required. |
| `unfollow --post` | `$ unfollow --post <postId>` | Stop following a post. You stay a follower of the host. | Only the host's followers may use this command. |
| `block` | `$ block <address>` | Block <address>: remove them as a follower, drop their pending request and invitation, and ignore all their messages without replying. | Only the host may use this command; a friendlymail user account is required. |
| `block --show` | `$ block --show` | List the blocked addresses, with a link to unblock each. | Only the host may use this command; a friendlymail user account is required. |
| `unblock` | `$ unblock <address>` | Stop blocking <address>. They are not restored as a follower and must ask to follow again. | Only the host may use this command; a friendlymail user account is required. |
| `usermod --profile-pic` | `$ usermod --profile-pic` | Set your profile pic. Attach a photo; it is resized to 128px by 128px and shown in HTML messages. | Only the host may use this command; a friendlymail user account is required. |

Example:
```
From: Kath L <kath@test.com>
Subject: Fm
To: Phil L <phil@test.com>

$ help adduser

```
Reply:
<!-- example:text help-adduser -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Kath L <kath@test.com>
X-friendlymail: {"messageType":"help"}

$ help adduser
adduser: $ adduser
    Create the friendlymail user account for this host. An account is required for posting.
    Only the host may use this command. An account can be created only once.

Try it: mailto:phil@test.com?subject=Fm&body=%24%20adduser

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part (help adduser).** Source: [html/help-adduser.html](html/help-adduser.html)

| Desktop | iPhone |
|---|---|
| ![help-adduser on desktop](images/help-adduser-desktop.png) | ![help-adduser on iPhone](images/help-adduser-mobile.png) |

If the topic does not match a command, the reply is "help: no help topics match `<topic>'." followed by "Type `$ help' to see the list of commands." and the footer (modeled on the shell's wording). The topic echoed is user-supplied and HTML-escaped in the HTML part. Example:
<!-- example:text help-unknown-topic -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Kath L <kath@test.com>
X-friendlymail: {"messageType":"help"}

$ help bogus
help: no help topics match `bogus'.
Type `$ help' to see the list of commands.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part (unknown help topic).** Source: [html/help-unknown-topic.html](html/help-unknown-topic.html)

| Desktop | iPhone |
|---|---|
| ![help-unknown-topic on desktop](images/help-unknown-topic-desktop.png) | ![help-unknown-topic on iPhone](images/help-unknown-topic-mobile.png) |

## Scenarios

```gherkin
Feature: help command
  Background:
    Given the host is "phil@test.com" with display name "Phil L"

  Scenario: Host sends help
    When "phil@test.com" sends a message with subject "Fm" and body "$ help" to "phil@test.com"
    Then friendlymail sends 1 reply from "friendlymail <phil@test.com>" to "Phil L <phil@test.com>"
    And the reply subject is "Fm"
    And the reply body starts with "$ help"
    And the reply body contains "friendlymail: friendlymail, version 0.0.1"
    And the reply body contains "Type `$ adduser' to create an account and start using friendlymail."
    And the reply body contains "$ help adduser: mailto:phil@test.com?subject=Fm&body=%24%20help%20adduser"
    And the reply body contains "$ invite: mailto:phil@test.com?subject=Fm&body=%24%20invite"
    And the reply body contains "$ follow: mailto:phil@test.com?subject=Fm&body=%24%20follow"
    And the reply body contains "$ follow --show: mailto:phil@test.com?subject=Fm&body=%24%20follow%20--show"
    And the reply body contains "$ unfollow: mailto:phil@test.com?subject=Fm&body=%24%20unfollow"
    And the reply body contains "$ follow --post: mailto:phil@test.com?subject=Fm&body=%24%20follow%20--post"
    And the reply body contains "$ follow --posts: mailto:phil@test.com?subject=Fm&body=%24%20follow%20--posts"
    And the reply body contains "$ unfollow --post: mailto:phil@test.com?subject=Fm&body=%24%20unfollow%20--post"
    And the reply body contains "$ follow --pending: mailto:phil@test.com?subject=Fm&body=%24%20follow%20--pending"
    And the reply body contains "$ block: mailto:phil@test.com?subject=Fm&body=%24%20block"
    And the reply body contains "$ invite --revoke: mailto:phil@test.com?subject=Fm&body=%24%20invite%20--revoke"
    And the reply body contains "$ usermod --profile-pic: mailto:phil@test.com?subject=Fm&body=%24%20usermod%20--profile-pic"
    And the reply body contains "$ invite --addfollower: mailto:phil@test.com?subject=Fm&body=%24%20invite%20--addfollower"
    And the reply body ends with the footer

  Scenario Outline: help warns every recipient about deleting email
    When "<sender>" sends a message with subject "Fm" and body "$ help" to "phil@test.com"
    Then the text/plain and text/html parts contain "deleting friendlymail messages from the host's mailbox, or moving them to Trash or Spam, can change it."

    Examples:
      | sender        |
      | phil@test.com |
      | kath@test.com |

  Scenario: help reply has an HTML part
    When "phil@test.com" sends a message with subject "Fm" and body "$ help" to "phil@test.com"
    Then the reply is multipart/alternative with a text/plain part and a text/html part
```

```gherkin
Feature: help <command>
  Background:
    Given the host is "phil@test.com" with display name "Phil L"

  Scenario Outline: Help for each command
    When "kath@test.com" sends a message with subject "Fm" and body "$ help <topic>" to "phil@test.com"
    Then friendlymail sends a reply from "friendlymail <phil@test.com>" to "Kath L <kath@test.com>"
    And the reply has X-friendlymail messageType "help"
    And the reply body starts with "$ help <topic>"
    And the reply body contains "<name>: <usage>"
    And the reply body contains "<permissions>"
    And the reply body contains "Try it: mailto:phil@test.com?subject=Fm&body=<link body>"
    And the reply body contains the footer
    And the reply has an HTML part with the same text

    Examples:
      | topic | name | usage | permissions | link body |
      | help | help | $ help [command] | Any sender may use this command; no account is required. | %24%20help |
      | adduser | adduser | $ adduser | Only the host may use this command. An account can be created only once. | %24%20adduser |
      | invite | invite | $ invite <address> | Only the host may use this command; a friendlymail user account is required. | %24%20invite |
      | invite --addfollower | invite | $ invite --addfollower <address> | Only the host may use this command; a friendlymail user account is required. | %24%20invite%20--addfollower |
      | invite --revoke | invite | $ invite --revoke <address> | Only the host may use this command; a friendlymail user account is required. | %24%20invite%20--revoke |
      | invite --show | invite | $ invite --show | Only the host may use this command; a friendlymail user account is required. | %24%20invite%20--show |
      | follow | follow | $ follow | Any sender may use this command; no account is required. | %24%20follow |
      | follow --show | follow | $ follow --show | The host and the host's followers may use this command. | %24%20follow%20--show |
      | follow --pending | follow | $ follow --pending | Only the host may use this command; a friendlymail user account is required. | %24%20follow%20--pending |
      | follow --approve | follow | $ follow --approve <address> | Only the host may use this command; a friendlymail user account is required. | %24%20follow%20--approve |
      | follow --decline | follow | $ follow --decline <address> | Only the host may use this command; a friendlymail user account is required. | %24%20follow%20--decline |
      | follow --remove | follow | $ follow --remove <address> | Only the host may use this command; a friendlymail user account is required. | %24%20follow%20--remove |
      | follow --post | follow | $ follow --post <postId> | Only the host's followers may use this command. | %24%20follow%20--post |
      | follow --posts | follow | $ follow --posts | Only the host's followers may use this command. | %24%20follow%20--posts |
      | unfollow | unfollow | $ unfollow | Any sender may use this command; no account is required. | %24%20unfollow |
      | unfollow --post | unfollow | $ unfollow --post <postId> | Only the host's followers may use this command. | %24%20unfollow%20--post |
      | block | block | $ block <address> | Only the host may use this command; a friendlymail user account is required. | %24%20block |
      | block --show | block | $ block --show | Only the host may use this command; a friendlymail user account is required. | %24%20block%20--show |
      | unblock | unblock | $ unblock <address> | Only the host may use this command; a friendlymail user account is required. | %24%20unblock |
      | usermod --profile-pic | usermod | $ usermod --profile-pic | Only the host may use this command; a friendlymail user account is required. | %24%20usermod%20--profile-pic |

  Scenario: Help needs no account
    Given no friendlymail user exists for "phil@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ help adduser" to "phil@test.com"
    Then the reply body contains "adduser: $ adduser"

  Scenario: Unknown help topic
    When "kath@test.com" sends a message with subject "Fm" and body "$ help bogus" to "phil@test.com"
    Then the reply has X-friendlymail messageType "help"
    And the reply body contains "help: no help topics match `bogus'."
    And the reply body contains "Type `$ help' to see the list of commands."
    And the reply body contains the footer

  Scenario: Unknown help topic is HTML-escaped
    When "kath@test.com" sends a message with subject "Fm" and body "$ help <b>x</b>" to "phil@test.com"
    Then the HTML part contains "no help topics match `&lt;b&gt;x&lt;/b&gt;'."
    And the HTML part does not contain "<b>x</b>"

  Scenario: Help topics are case-sensitive
    When "kath@test.com" sends a message with subject "Fm" and body "$ help ADDUSER" to "phil@test.com"
    Then the reply body contains "help: no help topics match `ADDUSER'."

  Scenario: Every link in the help list resolves to a topic
    When "kath@test.com" sends a message with subject "Fm" and body "$ help" to "phil@test.com"
    Then every "$ help <topic>" link in the reply body leads to a reply that does not say "no help topics match"
```

