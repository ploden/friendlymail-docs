# Welcome Message

Covers the README section "Welcome Message".

## Requirements
- The welcome message is sent when friendlymail is configured with a host.
- The welcome message briefly explains what friendlymail is, and informs the user that they can use the help command for more information.
- A welcome message should be sent once and only once to the host. friendlymail knows it was sent only from the copy in the mailbox, so deleting that copy causes it to be sent again (see [Storage](message-basics.md#storage-the-mailbox-is-the-only-storage)).
- It warns the host that deleting friendlymail email can change the network, in this sentence: "Keep your friendlymail email: deleting it, or moving it to Trash or Spam, can change your network, for example by removing a follower or undoing a block." (see [Storage](message-basics.md#storage-the-mailbox-is-the-only-storage)).
- Replying to it with a command, as it invites, works: see [Replies](message-basics.md#replies).
- Like all friendlymail messages it must have an HTML part (see [message-basics.md](message-basics.md)).

Here is an example Welcome Message:
<!-- example:text welcome -->
```
From: friendlymail <phil@test.com>
Subject: Welcome to friendlymail!
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"welcome"}

   __      _                _ _                       _ _
  / _|    (_)              | | |                     (_) |
 | |_ _ __ _  ___ _ __   __| | |_   _ _ __ ___   __ _ _| |
 |  _| '__| |/ _ \ '_ \ / _` | | | | | '_ ` _ \ / _` | | |
 | | | |  | |  __/ | | | (_| | | |_| | | | | | | (_| | | |
 |_| |_|  |_|\___|_| |_|\__,_|_|\__, |_| |_| |_|\__,_|_|_|
                                 __/ |
                                |___/
friendlymail 0.0.1
Reply to this message with "$ help" for more information.
Type "$ adduser" to create an account and start using friendlymail.
Keep your friendlymail email: deleting it, or moving it to Trash or Spam, can change your network, for example by removing a follower or undoing a block.

help: mailto:phil@test.com?subject=Fm&body=%24%20help

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

## Scenarios
```gherkin
Feature: Welcome message
  Background:
    Given the host is "phil@test.com" with display name "Phil L"

  Scenario: Welcome message is sent when friendlymail is configured with a host
    Given friendlymail has just been configured with host "phil@test.com"
    And the MessageStore is empty
    When friendlymail processes messages
    Then a Welcome Message is added to drafts
    And the subject is "Welcome to friendlymail!"
    And the From is "friendlymail <phil@test.com>"
    And the To is "Phil L <phil@test.com>"
    And the X-friendlymail messageType is "welcome"

  Scenario: Welcome message content
    Given a Welcome Message draft exists
    Then the body contains "friendlymail 0.0.1"
    And the body contains 'Reply to this message with "$ help" for more information.'
    And the body contains "help: mailto:phil@test.com?subject=Fm&body=%24%20help"
    And the body contains "friendlymail, an open-source, email-based, alternative social network"

  Scenario: Welcome message warns about deleting email
    Given a Welcome Message draft exists
    Then the text/plain and text/html parts contain "Keep your friendlymail email: deleting it, or moving it to Trash or Spam, can change your network"

  Scenario: Welcome message has an HTML part
    Given a Welcome Message draft exists
    When the draft is sent
    Then the message is multipart/alternative with a text/plain and a text/html part

  Scenario: Welcome message is sent once and only once
    Given friendlymail was configured with host "phil@test.com"
    And the Welcome Message has already been sent
    When friendlymail processes messages again (for example after a restart)
    Then no additional Welcome Message is created
    And exactly 1 Welcome Message exists in Sent

  Scenario: Welcome message is not repeated after a restart
    Given a message with X-friendlymail messageType "welcome" already exists in the mailbox
    When a new MessageProcessor is created for host "phil@test.com"
    Then no Welcome Message draft is created
```
