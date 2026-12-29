# usermod --profile-pic

Part of the [command messages](README.md) requirements. See [general requirements for all commands](README.md) for the rules that apply to every command reply (the `$` prefix, case-sensitivity, permission precedence, reply addressing, footer and X-friendlymail header).

The usermod command with the --profile-pic parameter is used to add a profile pic for the host user. It can only be used by the host and requires a friendlymail user account. If the usermod command with the --profile-pic parameter message includes an attachment with a photo, then the photo is resized to 128px by 128px and used as the profile pic for the host user in HTML messages. "HTML messages" means every HTML message that shows the host user's avatar: new post notifications, comment notifications, invitations (whether or not the host has posted), the "added you as a follower" message and the usermod reply itself. The reply names the stored attachment's filename. If the message has no photo attachment, nothing is changed and the reply is "usermod: Fatal: a photo attachment is required." A non-host sender gets "usermod: Permission denied". With no user account the reply is the standard account-required fatal.

Example message containing the usermod command (host is phil@test.com):
```
From: Phil L <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
Attachment: linus.jpeg 

$ usermod --profile-pic

```

Example reply:
<!-- example:text usermod-success -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"usermod_response"}

$ usermod --profile-pic
usermod: Profile pic set to linus.jpeg.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part (profile pic set).** Source: [html/usermod-success.html](html/usermod-success.html)

| Desktop | iPhone |
|---|---|
| ![usermod-success on desktop](images/usermod-success-desktop.png) | ![usermod-success on iPhone](images/usermod-success-mobile.png) |

Example reply (sender is not the host):
<!-- example:text usermod-permission-denied -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Kath L <kath@test.com>
X-friendlymail: {"messageType":"usermod_response"}

$ usermod --profile-pic
usermod: Permission denied

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part (sender is not the host).** Source: [html/usermod-permission-denied.html](html/usermod-permission-denied.html)

| Desktop | iPhone |
|---|---|
| ![usermod-permission-denied on desktop](images/usermod-permission-denied-desktop.png) | ![usermod-permission-denied on iPhone](images/usermod-permission-denied-mobile.png) |

Example reply (no photo attached):
<!-- example:text usermod-no-attachment -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"usermod_response"}

$ usermod --profile-pic
usermod: Fatal: a photo attachment is required.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part (no photo attached).** Source: [html/usermod-no-attachment.html](html/usermod-no-attachment.html)

| Desktop | iPhone |
|---|---|
| ![usermod-no-attachment on desktop](images/usermod-no-attachment-desktop.png) | ![usermod-no-attachment on iPhone](images/usermod-no-attachment-mobile.png) |

Example reply (no user account):
<!-- example:text usermod-no-account -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"usermod_response"}

$ usermod --profile-pic
usermod: Fatal: a friendlymail user account is required for this command.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part (no user account).** Source: [html/usermod-no-account.html](html/usermod-no-account.html)

| Desktop | iPhone |
|---|---|
| ![usermod-no-account on desktop](images/usermod-no-account-desktop.png) | ![usermod-no-account on iPhone](images/usermod-no-account-mobile.png) |

## Scenarios

```gherkin
Feature: usermod --profile-pic command
  Background:
    Given the host is "phil@test.com" with display name "Phil L"
    And a friendlymail user exists for "phil@test.com"

  Scenario: Host sets a profile pic with an attached photo
    When "phil@test.com" sends a message with subject "Fm" and body "$ usermod --profile-pic" and attachment "linus.jpeg" to "phil@test.com"
    Then the profile pic of the host user is "linus.jpeg" resized to 128px by 128px
    And friendlymail sends 1 reply from "friendlymail <phil@test.com>" to "Phil L <phil@test.com>"
    And the reply body contains "$ usermod --profile-pic"
    And the reply body contains "usermod: Profile pic set to linus.jpeg."
    And the reply body contains the footer
    And the reply has X-friendlymail messageType "usermod_response"
    And the reply has an HTML part

  Scenario Outline: Profile pic appears in HTML messages that show the host avatar
    Given the host user's profile pic has been set from "linus.jpeg"
    When friendlymail sends a "<message type>"
    Then the HTML part includes the 128px by 128px profile pic

    Examples:
      | message type                |
      | new post notification       |
      | new comment notification    |
      | invitation, host has posted |
      | invitation, no posts        |
      | added as a follower message |
      | usermod reply               |

  Scenario: usermod without a photo attachment changes nothing
    When "phil@test.com" sends a message with subject "Fm" and body "$ usermod --profile-pic" and no attachment to "phil@test.com"
    Then the host user's profile pic is unchanged
    And the reply body contains "usermod: Fatal: a photo attachment is required."

  Scenario: usermod by a non-host is denied
    When "kath@test.com" sends a message with subject "Fm" and body "$ usermod --profile-pic" and attachment "me.jpeg" to "phil@test.com"
    Then the host user's profile pic is unchanged
    And the reply body contains "usermod: Permission denied"

  Scenario: usermod requires a friendlymail user account
    Given no friendlymail user exists for "phil@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ usermod --profile-pic" and attachment "linus.jpeg" to "phil@test.com"
    Then the reply body contains "usermod: Fatal: a friendlymail user account is required for this command."
```



