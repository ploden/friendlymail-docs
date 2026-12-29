# Command not found

Part of the [command messages](README.md) requirements. See [general requirements for all commands](README.md) for the rules that apply to every command reply (the `$` prefix, case-sensitivity, permission precedence, reply addressing, footer and X-friendlymail header).

If a command message cannot be matched to a supported command (for example, the host sends a message with body "hello, world" before a user account exists, or the host sends an unrecognized "$" command such as `$ frobnicate`), friendlymail replies with a command not found message. Unrecognized commands and free text from non-host senders are ignored (no reply), to avoid reply abuse. The one exception: a follower's [reply](../message-basics.md#what-a-reply-does) to a post or comment notification that begins with "$" and matches no command gets this reply, so that they know it was not published. Free text from the host once an account exists is a create post message, not a command (see [create-messages.md](../create-messages.md)). The reply has the X-friendlymail messageType "command_not_found". Example (the reply is addressed to the sender):
<!-- example:text command-not-found -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"command_not_found"}

friendlymail: command not found: hello, world

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part (command not found).** Source: [html/command-not-found.html](html/command-not-found.html)

| Desktop | iPhone |
|---|---|
| ![command-not-found on desktop](images/command-not-found-desktop.png) | ![command-not-found on iPhone](images/command-not-found-mobile.png) |

The command not found reply must be sent with an HTML part, per [HTML Parts for All Messages](../message-basics.md). The HTML part must contain the "command not found" line, including the echoed text, and the footer, with the same text as the plain text part. The echoed text is user-supplied and must be HTML-escaped.

## Scenarios

```gherkin
Feature: Command not found
  Background:
    Given the host is "phil@test.com" with display name "Phil L"
    And no friendlymail user exists for "phil@test.com"

  Scenario: Host sends free text before an account exists
    When "phil@test.com" sends a message with subject "Fm" and body "hello, world" to "phil@test.com"
    Then friendlymail sends 1 reply from "friendlymail <phil@test.com>" to "phil@test.com"
    And the reply has X-friendlymail messageType "command_not_found"
    And the reply body contains "friendlymail: command not found: hello, world"
    And the reply body contains the footer

  Scenario: Command not found reply has an HTML part
    When "phil@test.com" sends a message with subject "Fm" and body "hello, world" to "phil@test.com"
    Then the reply has an HTML part
    And the HTML part contains "command not found: hello, world"
    And the HTML part contains the footer

  Scenario: Host sends an unrecognized command
    When "phil@test.com" sends a message with subject "Fm" and body "$ frobnicate" to "phil@test.com"
    Then the reply has X-friendlymail messageType "command_not_found"
    And the reply body contains "friendlymail: command not found: $ frobnicate"

  Scenario: Non-host free text and unrecognized commands are ignored
    When "kath@test.com" sends a message with subject "Fm" and body "hello" to "phil@test.com"
    And "kath@test.com" sends a message with subject "Fm" and body "$ frobnicate" to "phil@test.com"
    Then friendlymail sends no reply

  Scenario: A follower's unknown "$" reply to a notification is answered
    Given a friendlymail user exists for "phil@test.com"
    And "kath@test.com" is a follower who received a new post notification
    When "kath@test.com" replies "$5 for lunch" to it
    Then the reply to "kath@test.com" contains "friendlymail: command not found: $5 for lunch"
    And nothing is stored

  Scenario: Echoed text is HTML-escaped
    When "phil@test.com" sends a message with subject "Fm" and body "<script>alert(1)</script> & co" to "phil@test.com"
    Then the HTML part contains "&lt;script&gt;alert(1)&lt;/script&gt; &amp; co"
    And the HTML part does not contain "<script>"
    And the text/plain part contains "command not found: <script>alert(1)</script> & co"
```

