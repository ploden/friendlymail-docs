# Data Types

Covers the README section "Data Types". These are internal interfaces and types; the scenarios describe observable behavior suitable for unit tests. None of them is persistent storage: they are held in memory and rebuilt from the mailbox (see [Storage](message-basics.md#storage-the-mailbox-is-the-only-storage)).

## Requirements
Many data types are defined within friendlymail.

- **SimpleMessage**: defines the interface for the most basic message type. It includes attributes for From, To, Subject, message body, and Date. It can also include an optional X-friendlymail value, which corresponds to an email header.
- **MessageSender**: defines the interface for a data type capable of sending messages. The interface declares a method sendDraft that will send a draft message.
- **MessageReceiver**: defines the interface for a data type capable of receiving messages. The interface declares a method getMessages that will retrieve messages from the server.
- **MailProvider**: a data type for sending and receiving email messages. It implements both MessageSender and MessageReceiver.
- **MessageStore**: a data type for storing the messages received from a MessageReceiver. The MessageStore also stores messages that should be sent using a MessageSender. A MessageStore contains an allMessages property for storing all messages, and a draftMessages property for storing messages that should be sent by a MessageSender.
- **MessageProcessor**: a data type for processing the messages contained in a MessageStore. Based on the contents of the MessageStore, the processor will create draft messages to be sent. The MessageProcessor processes every message in the MessageStore. Each received message produces at most one reply to its sender, deduplicated by message type and the id of the message replied to, so reprocessing the same store does not create duplicates. A single message can additionally fan out notifications (a new post produces one notification per recipient). If a SocialNetwork object is passed into the MessageProcessor, the MessageProcessor will update the SocialNetwork object. Otherwise, the MessageProcessor will create a new SocialNetwork object.
- **SocialNetwork**: the data type for representing the social network for a specific host user. It includes data types such as followers, posts, comments, and likes. The SocialNetwork object is modified by the MessageProcessor based on the contents of a MessageStore. For example, if a follow message from an invited address is processed, the MessageProcessor will add the sender as a follower of the host user; a follow message from an uninvited address is added as a pending request until the host approves it.
- **TestMessageProvider**: used for testing. It implements MessageSender and MessageReceiver, and loads messages from files. If a file contains <host_address> as the To or From field, the email address of the host user will be used.
- **SimMessageProvider**: the sender and receiver of the [interactive simulator](simulator-and-tools.md#interactive-simulator). It uses the bracketed [placeholders](simulator-and-tools.md#placeholders), not <host_address>.
- **LocalSimMailProvider**: the sender and receiver of the [local simulator](simulator-and-tools.md#local-simulator).
- **Daemon**: uses the main friendlymail data types to send and receive friendlymail messages. A Daemon will:
  - use a MessageStore to store messages
  - use a MessageReceiver to populate the MessageStore with messages
  - use a MessageSender to send friendlymail messages
  - use a MessageProcessor to process the messages in the MessageStore
  - use a SocialNetwork to hold, in memory, the changes made by the MessageProcessor

## Scenarios
```gherkin
Feature: Data types
  Background:
    Given the host is "phil@test.com" with display name "Phil L"

  Scenario: MailProvider is both a sender and a receiver
    Given a MailProvider
    Then it implements MessageSender with a "sendDraft" method
    And it implements MessageReceiver with a "getMessages" method

  Scenario: MessageStore holds all messages and drafts
    Given an empty MessageStore
    When the MessageReceiver delivers 2 messages
    Then "allMessages" contains 2 messages
    And "draftMessages" is empty

  Scenario: MessageProcessor replies once to each message
    Given a MessageStore containing 2 unprocessed help commands from "phil@test.com"
    When the MessageProcessor processes the store
    Then exactly 2 reply drafts are created, one per command

  Scenario: Reprocessing does not duplicate replies
    Given a MessageStore containing a help command and the help reply already sent for it
    When the MessageProcessor processes the store again
    Then no new draft is created

  Scenario: A sent draft leaves the drafts list
    Given a MessageStore with 1 draft message
    When the draft is sent by the MessageSender
    Then "draftMessages" is empty

  Scenario: MessageProcessor updates a supplied SocialNetwork
    Given a SocialNetwork object "sn"
    And a MessageStore containing the host's "$ adduser" and "$ invite kath@test.com", then a follow message from "kath@test.com"
    When the MessageProcessor is created with "sn" and processes the store
    Then "kath@test.com" is a follower of the host user in "sn"

  Scenario: MessageProcessor creates a SocialNetwork when none is supplied
    Given a MessageProcessor created without a SocialNetwork
    Then the MessageProcessor has a new SocialNetwork object

  Scenario: Processing a follow message from an invited address adds the sender as a follower
    Given a MessageStore containing the host's "$ adduser" and "$ invite kath@test.com"
    And the MessageStore then contains "$ follow" from "kath@test.com" to "phil@test.com"
    When the MessageProcessor processes the store
    Then the SocialNetwork lists "kath@test.com" as a follower of the host user

  Scenario: Processing a follow message from an uninvited address waits for approval
    Given a MessageStore containing the host's "$ adduser"
    And the MessageStore then contains "$ follow" from "kath@test.com" to "phil@test.com"
    When the MessageProcessor processes the store
    Then the SocialNetwork lists "kath@test.com" as a pending follow request
    And "kath@test.com" is not a follower of the host user

  Scenario Outline: TestMessageProvider substitutes the host address
    Given a message file whose "<field>" is "<host_address>"
    When the TestMessageProvider loads the file for host "phil@test.com"
    Then the loaded message "<field>" is "phil@test.com"

    Examples:
      | field |
      | To    |
      | From  |

  Scenario: Daemon wires the data types together
    Given a Daemon with a MessageStore, MessageReceiver, MessageSender, MessageProcessor and SocialNetwork
    When the Daemon runs once
    Then the MessageReceiver populated the MessageStore
    And the MessageProcessor processed the messages in the MessageStore
    And drafts were sent using the MessageSender
    And the SocialNetwork reflects the changes made by the MessageProcessor
```

