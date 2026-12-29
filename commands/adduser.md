# adduser

Part of the [command messages](README.md) requirements. See [general requirements for all commands](README.md) for the rules that apply to every command reply (the `$` prefix, case-sensitivity, permission precedence, reply addressing, footer and X-friendlymail header).

The adduser command is used to create a friendlymail user, which is required for posting.

Example message containing the adduser command:
```
From: Phil L <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>

$ adduser

```

Example reply:
<!-- example:text adduser-success -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"adduser_response"}

$ adduser
Adding friendlymail user with name `Phil L' and email `phil@test.com' ...
Done.

To create your first post, reply to this message, or open the link below.

Create post: mailto:phil@test.com?subject=Fm&body=Hello%2C+world

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part (success).** Source: [html/adduser-success.html](html/adduser-success.html)

| Desktop | iPhone |
|---|---|
| ![adduser-success on desktop](images/adduser-success-desktop.png) | ![adduser-success on iPhone](images/adduser-success-mobile.png) |

The adduser command can only be used by the host. If an adduser command is received from an address other than the host, the command should not be executed. Example from an address other than the host:
```
From: Kath L <kath@test.com>
Subject: Fm
To: Phil L <phil@test.com>

$ adduser

```

Example reply where the sender does not match the host address (From is the host address, To is the sender):
<!-- example:text adduser-permission-denied -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Kath L <kath@test.com>
X-friendlymail: {"messageType":"adduser_response"}

$ adduser
adduser: Permission denied

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part (permission denied).** Source: [html/adduser-permission-denied.html](html/adduser-permission-denied.html)

| Desktop | iPhone |
|---|---|
| ![adduser-permission-denied on desktop](images/adduser-permission-denied-desktop.png) | ![adduser-permission-denied on iPhone](images/adduser-permission-denied-mobile.png) |

The adduser command cannot be used more than once, and a friendlymail user has already been created for the current host. Example adduser when a user already exists for this host:
```
From: Phil L <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>

$ adduser

```

Example reply:
<!-- example:text adduser-fatal -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"adduser_response"}

$ adduser
adduser: Fatal: a friendlymail user already exists for phil@test.com

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part (user already exists).** Source: [html/adduser-fatal.html](html/adduser-fatal.html)

| Desktop | iPhone |
|---|---|
| ![adduser-fatal on desktop](images/adduser-fatal-desktop.png) | ![adduser-fatal on iPhone](images/adduser-fatal-mobile.png) |

The adduser permission denied reply and the adduser fatal reply must each be sent with an HTML part, per [HTML Parts for All Messages](../message-basics.md). The HTML part must contain the echoed command, the result line (for example "adduser: Permission denied") and the footer, with the same text as the plain text part.

## Scenarios

```gherkin
Feature: adduser command
  Background:
    Given the host is "phil@test.com" with display name "Phil L"

  Scenario: Host creates a friendlymail user
    Given no friendlymail user exists for "phil@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ adduser" to "phil@test.com"
    Then a friendlymail user with name "Phil L" and email "phil@test.com" exists
    And friendlymail sends 1 reply from "friendlymail <phil@test.com>" to "Phil L <phil@test.com>"
    And the reply body contains "$ adduser"
    And the reply body contains "Adding friendlymail user with name `Phil L' and email `phil@test.com' ..."
    And the reply body contains "Done."
    And the reply body contains "To create your first post, reply to this message, or open the link below."
    And the reply body contains "Create post: mailto:phil@test.com?subject=Fm&body=Hello%2C+world"
    And the reply has an HTML part

  Scenario: Non-host sender is denied
    Given no friendlymail user exists for "phil@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ adduser" to "phil@test.com"
    Then the command is not executed
    And no friendlymail user exists for "phil@test.com"
    And friendlymail sends a reply to "kath@test.com"
    And the reply body contains "$ adduser"
    And the reply body contains "adduser: Permission denied"
    And the reply body contains the footer
    And the reply has an HTML part
    And the HTML part contains "$ adduser", "adduser: Permission denied" and the footer

  Scenario: adduser cannot be used twice
    Given a friendlymail user already exists for "phil@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ adduser" to "phil@test.com"
    Then friendlymail sends 1 reply to "Phil L <phil@test.com>"
    And the reply body contains "adduser: Fatal: a friendlymail user already exists for phil@test.com"
    And the reply body contains the footer
    And the reply has an HTML part
    And the HTML part contains "$ adduser", "adduser: Fatal: a friendlymail user already exists for phil@test.com" and the footer
    And only 1 friendlymail user exists for "phil@test.com"

  Scenario: Permission denied takes effect even when a user already exists
    Given a friendlymail user already exists for "phil@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ adduser" to "phil@test.com"
    Then the reply body contains "adduser: Permission denied"
```

