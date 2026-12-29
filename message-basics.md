# Message Basics: Definitions, Message Types, HTML Parts

Covers the README sections "Definitions", "Message Types" and "HTML Parts for All Messages".

## Definitions
- **host**: the email account used to send and receive friendlymail messages.
- **user**: a friendlymail user account for a particular friendlymail user. An account must be attached to a specific host. Commands such as help can be used without an account. Posting requires an account, however.
- **host user**: the friendlymail user attached to a specific host.
- **friendlymail message**: an email sent to or from friendlymail. An email received with the subject "Fm", "fm", or "📻" will be processed by friendlymail as a friendlymail message. Emails sent by friendlymail will contain the header X-friendlymail, which contains metadata for that message. The metadata is a json string.

- **recognized subjects**: only the exact subjects "Fm", "fm" and "📻" identify a friendlymail command or create message. Like and comment messages use the subject prefixes "Fm Like" and "Fm Comment" (see [create-messages.md](create-messages.md)). Any other subject, including other casings such as "FM", is ignored.
- **X-friendlymail header**: every message sent by friendlymail carries an X-friendlymail header whose value is a json string containing at least `messageType`, and (for replies) `inReplyTo`. The json is Quoted-Printable-encoded in the actual email. Message types: `welcome`, `help`, `adduser_response`, `invite`, `follow_response`, `unfollow_response`, `usermod_response`, `command_not_found`, `new_post_notification`, `new_like_notification`, `new_comment_notification`, `followed_post_comment_notification`, `new_follower_notification`, `new_follower_request_notification`, `now_following_notification`, `block_response`. Post and comment notifications (including `followed_post_comment_notification`) also carry `postData`. Replies to the post-follow commands (`follow --post`, `follow --posts`, `unfollow --post`) reuse `follow_response` and `unfollow_response`.
- **sender display**: messages about something a person did (new post, like and comment notifications) and messages sent on the host's behalf (the invitation and the invite --addfollower follower message) are sent From `<Name> (via friendlymail) <host address>`, where `<Name>` is the person who did it or the host. All other messages, including command replies, the welcome message and system notices (new follower, new follower request and now following notifications), are sent From `friendlymail <host address>`.
- **recipient display**: To includes the recipient's display name when friendlymail knows it (`To: Kath L <kath@test.com>`), and is the bare address otherwise (for example, an invitee who has never sent a message).

## Message Types
friendlymail supports the following types of messages:
- Welcome Message ([welcome-message.md](welcome-message.md))
- Command Messages ([commands/README.md](commands/README.md), [followers-and-invites.md](followers-and-invites.md))
- Create Messages ([create-messages.md](create-messages.md))
- Notification Messages ([notification-messages.md](notification-messages.md))

## Visibility model: who sees what
This is the single statement of who receives or can see each kind of content. The other documents implement it.
- **Posts** go to the host and to every follower of the host.
- **Likes** are private to the host. Followers and the host can like. Only the host is notified of a follower's like, and the host's own like notifies no one. Followers are never told who liked what.
- **Comments** go to the host and to the followers of that post. Followers and the host can comment. A follower follows a post by commenting on it (automatically) or with `$ follow --post <postId>`. Every follower of the post except the commenter is notified of each new comment, including the host's comments, and the host is notified of every follower's comment on the host's posts whether or not anyone follows the post. Comments are not sent to followers who do not follow the post.
- **Commenters are shown by display name only.** A notification sent to other followers does not show the commenter's email address, although this may change in the future. Showing the email address is not considered a privacy concern. (The follower list, `$ follow --show`, is visible to the host and to followers and does show addresses; see [followers-and-invites.md](followers-and-invites.md).)
- **Non-followers** other than the host (including pending requesters and blocked addresses) receive nothing and see nothing; their likes and comments are ignored.
- Details: [notification-messages.md](notification-messages.md), [create-messages.md](create-messages.md), [followers-and-invites.md](followers-and-invites.md#following-a-post).

## Incoming message bodies
Signatures and quoted text are removed from the body of every incoming message that has no X-friendlymail header: commands, posts, comments and likes. This happens before the body is interpreted or stored, so removed text never appears in a reply, notification, subject preview, invitation preview or X-friendlymail metadata.

The rules below apply to the text body, line by line, in this order. Leading and trailing spaces on a line are ignored when matching, and matching is case-sensitive.

1. **Signature delimiter.** The first line that is `--` (the standard `-- ` delimiter, with or without its trailing space) is removed, with everything after it.
2. **Original and forwarded messages.** The first line that is `-----Original Message-----`, `---------- Forwarded message ---------` or `Begin forwarded message:` is removed, with everything after it. The same applies to a line made only of underscores when the next non-blank line begins with `From:`.
3. **Replied-to text.** An attribution is a line, or two or three consecutive lines, that together begin with `On ` and end with `wrote:`. When the next non-blank line after an attribution begins with `>`, the attribution and every later line beginning with `>` are removed. Unquoted lines between or after them are kept.
4. **Trailing quote.** A block at the end of the body made only of blank lines and lines beginning with `>` is removed, with or without an attribution.
5. **Mobile signature.** A last non-blank line that is `Sent from my iPhone`, `Sent from my iPad`, `Sent from my Galaxy`, `Get Outlook for iOS` or `Get Outlook for Android` is removed. The Outlook lines may be followed by a link in angle brackets.

Rules 4 and 5 are repeated until neither removes anything more. Blank lines left at the start or end are then removed. Text that only resembles the above stays: a line beginning with `>` that has unquoted text after it (and no attribution before it), a sentence that mentions "Sent from my iPhone", or an "On ... wrote:" sentence with no quoted line after it.

**Limitation: signatures without a delimiter.** A signature that has no `--` line and is not one of the mobile lines above (common in Gmail and Outlook) cannot be told apart from the message. It is kept, so it is published with a post or comment, including any phone number or address in it.

**Nothing left after removal.**
- A post with a photo becomes a photo post with no text.
- A post without a photo, and a comment, are dropped: nothing is stored, no notification is sent and the sender gets no reply.
- A like still counts, because its subject identifies it, and is shown as "❤️".
- This applies whoever sends the message. A host with no user account gets no command not found reply.

## Storage: the mailbox is the only storage
friendlymail keeps no database, state file or other persistent store of its own. All network state (the host's account and profile pic, followers, pending requests, invitations, blocks, whom the host follows, posts, comments, likes, post follows, and what friendlymail has already sent) is derived from the messages in the host's mailbox.
- A restart with the same mailbox gives the same state and sends nothing that was already sent.
- The result does not depend on the order in which messages are fetched.
- friendlymail keeps a copy of every message it sends in the provider's sent folder. That copy is its only record that the message was sent.
- State held in memory during a run is allowed, but it must match what a restart would derive.
- Local configuration and credentials (host address, server settings, passwords) are not network state and are kept outside the mailbox.

### Which folders count
friendlymail reads three folders:
- the Inbox;
- the provider's own sent folder, whatever its name (for example "Sent", "Sent Messages" or "[Gmail]/Sent Mail");
- the Archive folder (All Mail on Gmail).

It does not read Trash or Spam, or any other folder, so moving a message to one of them deletes it. A message that arrives in Spam is not acted on.

The same Message-ID found in several folders is one message, and it is processed once. Gmail's All Mail also holds the messages in the Inbox and the sent folder.

### Message order
Messages are ordered by the time the mail server received them, not by the sender's Date header. Messages received at the same time are ordered by Message-ID. A message found in several folders takes its earliest receipt time. Wherever these documents say "received", "latest", "last" or "in the order" of messages, this is the order meant.

### Deleting messages
Users are warned about this in the [welcome message](welcome-message.md), in [`$ help`](commands/help.md) and before a [purge](simulator-and-tools.md#purge).

A message is deleted when it is no longer in any of the three folders that count. Deleting a message removes whatever it established, unless another message establishes the same thing, from the next time friendlymail reads the mailbox. friendlymail sends no notice of the change, and email already delivered is not recalled.

| Deleted message | Consequence |
|---|---|
| `$ adduser` | There is no account, so everything that needs one behaves as if it had never been created. |
| `$ follow` from a follower or requester | That follow or request no longer exists. |
| `$ invite` or `$ invite --addfollower` | The invitation is gone. A follow it accepted automatically becomes a pending request, and a follower added by `--addfollower` is no longer a follower. |
| `$ follow --approve` or `$ follow --decline` | The request is pending again. |
| `$ follow --remove`, `$ unfollow`, `$ unfollow --post` or `$ invite --revoke` | What it ended is in effect again. |
| `$ block` | The block is undone, along with its effects. Messages the address sent while blocked are treated as if it had never been blocked, so replies and notifications for them can be sent late. |
| `$ unblock` | The address is blocked again. |
| `$ usermod --profile-pic` | The profile pic reverts to the previous one, or none. |
| A post | It is gone from invitation previews, post lists and threads. Every later post and comment is renumbered, so refIds carried by links, likes, comments and post follows, including ones already made, can point to a different item or to none (see [Renumbering after a deletion](create-messages.md#renumbering-after-a-deletion)). |
| A comment | It is gone from threads, and a post follow it created ends. Every later post and comment is renumbered, with the same effect as deleting a post. |
| A remote host's confirmation of `$ follow <address>` | The host is no longer recorded as following that address. |
| A message friendlymail sent | The record that it was sent is gone. If the message that caused it is still there, friendlymail sends it again. This includes the welcome message. |

Deleting all friendlymail mail, for example with the [purge tool](simulator-and-tools.md#purge), resets the network: no account, followers, blocks or posts remain.

## HTML Parts for All Messages
Every message sent by friendlymail must be sent as a multipart/alternative message containing both a text/plain part and a text/html part. This applies to all friendlymail-originated messages: welcome, help, command replies (including permission denied, fatal and command not found replies), and notifications.
- The HTML part must contain the same content as the plain text part, and must be visually consistent with the other friendlymail HTML messages.
- The text/plain part must be retained, unchanged, as the fallback for clients that do not render HTML.
- User-supplied values (display names, email addresses, echoed command text) must be HTML-escaped in the HTML part.
- A message that contains only a text/plain part does not meet this requirement.

Acceptance criteria for the follow reply, the follow permission denied reply, the unfollow permission denied reply, the adduser permission denied reply, the adduser fatal reply, and the command not found reply are listed with the corresponding command ([commands/README.md](commands/README.md), [followers-and-invites.md](followers-and-invites.md)). The invite reply and new follower notification criteria are listed in their own sections.

## Scenarios

Representation in this codebase (from `tests/scenarios/command_replies_html`): `ISimpleMessage.body` = text/plain, `ISimpleMessage.html` = text/html.

```gherkin
Feature: Every friendlymail-originated message is multipart/alternative
  Background:
    Given the host is "phil@test.com" with display name "Phil L"
    And the footer text is "friendlymail, an open-source, email-based, alternative social network"

  Scenario Outline: Each message type carries both a text/plain and a text/html part
    Given friendlymail has produced a "<message type>"
    When the message is sent
    Then the message is multipart/alternative
    And it has a non-empty text/plain part
    And it has a non-empty text/html part
    And the text content of the HTML part equals the content of the text/plain part
    And the HTML part contains the footer

    Examples:
      | message type                    |
      | welcome message |
      | help reply |
      | help <command> reply |
      | help unknown topic reply |
      | adduser reply |
      | adduser permission denied reply |
      | adduser fatal reply |
      | usermod reply |
      | usermod permission denied reply |
      | usermod no account fatal reply |
      | usermod no attachment fatal reply |
      | command not found reply |
      | invite reply |
      | invite permission denied reply |
      | invite fatal reply (invalid address) |
      | invite fatal reply (no account) |
      | invitation message (to the invitee) |
      | invite --addfollower reply |
      | invite --addfollower permission denied reply |
      | invite --addfollower fatal reply (no account) |
      | invite --addfollower follower message (to the added follower) |
      | invite --revoke reply |
      | invite --revoke fatal reply (no outstanding invitation) |
      | invite --show reply |
      | invite fatal reply (blocked address) |
      | follow reply (auto-accepted) |
      | follow pending reply |
      | follow permission denied reply |
      | follow --approve reply |
      | follow --decline reply |
      | follow --approve/--decline no pending request reply |
      | follow --approve/--decline permission denied reply |
      | follow --approve/--decline invalid address reply |
      | follow <address> reply |
      | follow <address> fatal reply (own address) |
      | follow <address> fatal reply (invalid address) |
      | follow --show reply |
      | follow --show permission denied reply |
      | follow --pending reply |
      | follow --remove reply |
      | follow --remove fatal reply (not a follower) |
      | follow --remove permission denied reply |
      | follow --post reply |
      | follow --post fatal reply (missing post ID) |
      | follow --post fatal reply (unknown post ID) |
      | follow --post fatal reply (host) |
      | follow --post permission denied reply |
      | follow --posts reply |
      | follow --posts permission denied reply |
      | block reply |
      | block already blocked reply |
      | block fatal reply (own address) |
      | block permission denied reply |
      | unblock reply |
      | unblock fatal reply (not blocked) |
      | block --show reply |
      | unfollow reply |
      | unfollow permission denied reply |
      | unfollow <address> reply |
      | unfollow <address> fatal reply (invalid address) |
      | unfollow --post reply |
      | unfollow --post fatal reply (unknown post ID) |
      | unfollow --post permission denied reply |
      | new post notification           |
      | new like notification           |
      | new comment notification        |
      | followed post comment notification |
      | new follower notification       |
      | new follower request notification |
      | now following notification      |

  Scenario: The text/plain part is retained unchanged
    Given friendlymail replies to "$ adduser" from "kath@test.com" with "adduser: Permission denied"
    When the reply is sent
    Then the text/plain part is exactly the plain text reply defined for that message
    And adding the HTML part did not alter the text/plain part

  Scenario: User-supplied values are HTML-escaped
    Given the host sends a message with subject "Fm" and body "<b>hi</b> & bye"
    When friendlymail replies with a command not found message
    Then the text/plain part contains "command not found: <b>hi</b> & bye"
    And the HTML part contains "&lt;b&gt;hi&lt;/b&gt; &amp; bye"
    And the HTML part does not contain the raw string "<b>hi</b>"

  Scenario: A text/plain-only message fails the requirement
    Given a friendlymail-originated message with only a text/plain part
    Then the message does not meet the HTML parts requirement

  Scenario Outline: Inbound subjects recognized as friendlymail messages
    Given an email is received with subject "<subject>"
    When friendlymail processes the inbox
    Then the email is processed as a friendlymail message

    Examples:
      | subject |
      | Fm      |
      | fm      |
      | 📻      |

  Scenario: Messages sent by friendlymail carry the X-friendlymail header
    When friendlymail sends any message
    Then the message contains the header "X-friendlymail"
    And the header value is a json string
```


```gherkin
Feature: Signatures and quoted text are removed from incoming messages
  Background:
    Given the host is "phil@test.com" with display name "Phil L"
    And a friendlymail user exists for "phil@test.com"
    And "kath@test.com" with display name "Kath L" is a follower of "phil@test.com"
    And "phil@test.com" has a post "hello, world" with refId "261"

  Scenario: A command with a signature
    When "phil@test.com" sends a message with subject "Fm" and body "$ invite dave@test.com\n-- \nPhil L\n555-0100" to "phil@test.com"
    Then friendlymail sends an invitation to "dave@test.com"
    And no message sent by friendlymail contains "555-0100"

  Scenario: A post with a signature
    When "phil@test.com" sends a message with subject "Fm" and body "lunch?\n-- \nPhil L\n555-0100" to "phil@test.com"
    Then a post with text "lunch?" is added for the host user
    And the notification subject is 'New post: "lunch?"'
    And no part or header of the notification contains "555-0100"

  Scenario: A comment with a signature
    When "kath@test.com" sends a message with subject "Fm Comment 💬:261" and body "agreed\n--\nKath L\n555-0199" to "phil@test.com"
    Then a comment "agreed" is recorded for post "261"
    And no part or header of the comment notification contains "555-0199"

  Scenario: A comment with quoted text
    When "kath@test.com" sends a message with subject "Fm Comment 💬:261" and body "agreed\n\nOn Mon, Jun 1, 2026 at 9:15 AM Phil L <phil@test.com>\nwrote:\n> hello, world" to "phil@test.com"
    Then a comment "agreed" is recorded for post "261"

  Scenario: A comment with a mobile signature and quoted text
    When "kath@test.com" sends a message with subject "Fm Comment 💬:261" and body "agreed\n\nSent from my iPhone\n\nOn Jun 1, 2026, Phil L <phil@test.com> wrote:\n> hello, world" to "phil@test.com"
    Then a comment "agreed" is recorded for post "261"

  Scenario: A command with a mobile signature
    When "dave@test.com" sends a message with subject "Fm" and body "$ follow\n\nSent from my iPhone" to "phil@test.com"
    Then "dave@test.com" has a pending follow request to "phil@test.com"

  Scenario: A post with an original message block
    When "phil@test.com" sends a message with subject "Fm" and body "see you there\n\n-----Original Message-----\nFrom: Kath L\nare you coming?" to "phil@test.com"
    Then a post with text "see you there" is added for the host user

  Scenario: Answers written between quoted lines are kept
    When "kath@test.com" sends a message with subject "Fm Comment 💬:261" and body "On Jun 1, 2026, Phil L wrote:\n> hello\nhi!\n> world\nhi again" to "phil@test.com"
    Then a comment "hi!\nhi again" is recorded for post "261"

  Scenario Outline: Text that only resembles a signature or quote is kept
    When "phil@test.com" sends a message with subject "Fm" and body "<body>" to "phil@test.com"
    Then a post with text "<body>" is added for the host user

    Examples:
      | body                                  |
      | > be kind\nwords to live by           |
      | it was sent from my iPhone yesterday  |
      | On Monday she wrote:\nnothing at all  |
      | 9 -- 5 is a long day                  |

  Scenario: A signature without a delimiter cannot be detected
    When "phil@test.com" sends a message with subject "Fm" and body "lunch?\n\nPhil L\n555-0100" to "phil@test.com"
    Then a post with text "lunch?\n\nPhil L\n555-0100" is added for the host user

  Scenario Outline: Nothing is left after removal
    When "<sender>" sends a message with subject "<subject>" and body "<body>" to "phil@test.com"
    Then nothing is stored
    And friendlymail sends no notification and no reply

    Examples:
      | sender        | subject           | body                   |
      | phil@test.com | Fm                | -- \nPhil L            |
      | phil@test.com | Fm                | Sent from my iPhone    |
      | kath@test.com | Fm Comment 💬:261 | > hello, world         |

  Scenario: A photo with only a signature is a photo post
    When "phil@test.com" sends a message with subject "Fm", body "Sent from my iPhone" and a photo attachment "linus.jpeg" to "phil@test.com"
    Then a post containing the photo "linus.jpeg" and no text is added for the host user
```

```gherkin
Feature: The mailbox is the only storage
  Background:
    Given the host is "phil@test.com" with display name "Phil L"
    And a friendlymail user exists for "phil@test.com"
    And "phil@test.com" has sent "$ invite kath@test.com"
    And "kath@test.com" has sent "$ follow" and is a follower
    And "phil@test.com" has sent "$ block dave@test.com"
    And "phil@test.com" has a post "hello, world" with refId "261"
    And friendlymail has sent every message that is due

  Scenario: A restart with the same mailbox gives the same state
    When friendlymail restarts with no local data other than its configuration
    Then "kath@test.com" is a follower of "phil@test.com"
    And "dave@test.com" is blocked by "phil@test.com"
    And the post "hello, world" has refId "261"
    And friendlymail sends no message

  Scenario: Fetch order does not change the state
    When friendlymail restarts and fetches the same messages in reverse order
    Then "kath@test.com" is a follower of "phil@test.com"
    And the post "hello, world" has refId "261"
    And friendlymail sends no message

  Scenario: Deleting a block command undoes the block
    When the "$ block dave@test.com" message is deleted
    And friendlymail reads the mailbox again
    Then "dave@test.com" is not blocked by "phil@test.com"

  Scenario: Deleting an invitation makes an auto-accepted follow pending
    When the "$ invite kath@test.com" message is deleted
    And friendlymail reads the mailbox again
    Then "kath@test.com" is not a follower of "phil@test.com"
    And "kath@test.com" has a pending follow request to "phil@test.com"

  Scenario: A deleted sent message is sent again
    When friendlymail's copy of the welcome message is deleted
    And friendlymail reads the mailbox again
    Then friendlymail sends the welcome message again

  Scenario Outline: The provider's sent folder is read whatever its name
    Given the provider's sent folder is "<folder>"
    When friendlymail restarts
    Then the messages in "<folder>" are read
    And friendlymail sends no message

    Examples:
      | folder            |
      | Sent              |
      | Sent Messages     |
      | [Gmail]/Sent Mail |

  Scenario: A message in several folders is one message
    Given a new post from "phil@test.com" with one Message-ID is in the Inbox, the sent folder and All Mail
    When friendlymail reads the mailbox
    Then 1 post is added
    And "kath@test.com" receives 1 new post notification

  Scenario: An archived message still counts
    When the "$ block dave@test.com" message is moved to the Archive folder
    And friendlymail reads the mailbox again
    Then "dave@test.com" is blocked by "phil@test.com"

  Scenario Outline: Moving a message out of the folders that count deletes it
    When the "$ block dave@test.com" message is moved to "<folder>"
    And friendlymail reads the mailbox again
    Then "dave@test.com" is not blocked by "phil@test.com"

    Examples:
      | folder   |
      | Trash    |
      | Spam     |
      | Receipts |

  Scenario: A message in Spam is not acted on
    When a "$ follow" from "erin@test.com" arrives in Spam
    And friendlymail reads the mailbox
    Then "erin@test.com" has no pending follow request
    And friendlymail sends no message

  Scenario: Server receipt time orders messages, not the Date header
    Given the mail server received a post "first" and then a post "second" from "phil@test.com"
    And the Date header of "second" is earlier than that of "first"
    When friendlymail reads the mailbox
    Then "first" has a lower refId than "second"

  Scenario: Message-ID orders messages received at the same time
    Given posts with Message-IDs "<a@test.com>" and "<b@test.com>" were received at the same time
    When friendlymail reads the mailbox
    Then the post "<a@test.com>" has a lower refId than the post "<b@test.com>"
```

## Decisions
- **The mailbox is the only storage (user decision)**: see [Storage](#storage-the-mailbox-is-the-only-storage). The consequences of deleting messages follow from it.
- **Signatures and quoted text (user decision)**: they must be removed from incoming message bodies. The definitions of signature and quoted text above are how that is applied; the points still to confirm are listed below.
- **Nothing left after removal (user decision)**: a post or comment is dropped silently. A photo still posts and a like still counts.
- **Signatures without a `--` line (user decision)**: they are kept.
- **Answers between quoted lines (user decision)**: they are kept; the quoted lines and the attribution are removed.
- **Which folders count (user decision)**: the Inbox, the provider's sent folder and Archive (All Mail on Gmail), not Trash or Spam. See [Which folders count](#which-folders-count).
- **Message order (user decision)**: server receipt time, then Message-ID. See [Message order](#message-order).
- **Warning about deletion (user decision)**: one sentence in the welcome message and in `$ help`, and a confirmation step in the purge tool.
- **Commenter email addresses (user decision)**: A notification sent to other followers does not show the commenter's email address, although this may change in the future. Showing the email address is not considered a privacy concern.

## Known gaps vs. implementation
- A running daemon does not notice deletions: fetched messages are only ever added to the store (`addMessage` in src/models/MessageStore.impl.ts, `run` in src/models/Daemon.impl.ts), so a deleted message keeps its effect until a restart.
- Messages are not ordered by receipt time. The receipt time is not fetched, and the sender's Date header is used as the message date (`parsed.date` in src/models/EmailMailProvider.impl.ts). Messages are processed folder by folder (INBOX, `Sent`, then the archive folder), so state depends on fetch order: a `$ follow` handled before the `$ adduser` that precedes it is lost, and refIds are numbered by position (`createPostNotifications` in src/MessageProcessor.impl.ts).
- The provider's sent folder is not found. A folder named exactly `Sent` is read and written (friendlymail creates it), and the Archive folder is read only when `--archive-folder` is given. Duplicates are already merged by Message-ID (`addMessage` in src/models/MessageStore.impl.ts).
- The `--since` option of run-daemon.ts, and `FRIENDLYMAIL_EPOCH`, exclude older messages, so changing `--since` changes the derived state.
- Sending a message and saving its copy are separate steps (`sendDraft` in src/models/EmailMailProvider.impl.ts). If saving fails, the message is sent again later.
- The deletion warning: the friendlymail-js main branch builds the welcome and help messages from its own src/templates, which do not have it. The update_reqs branch builds them from docs/templates and gets it when its docs submodule is updated.
- Nothing is removed. The text body is passed on as parsed (`parsed.text` in src/models/EmailMailProvider.impl.ts) and only trimmed, so signatures and quoted text appear in posts, comments, likes, notification subjects and command echoes (`body.trim()` in src/MessageProcessor.impl.ts).
- A signature can change what a command does. The patterns for `$ adduser`, `$ invite` and `$ invite --addfollower` read across line breaks (`\s+` in `createAccountFromMessage`, `processMessage` and `_applyInviteFollowerState` in src/MessageProcessor.impl.ts), so a bare `$ adduser` followed by "Sent from my iPhone" uses that line as the account name, and a bare `$ invite` takes the first word of the signature as the address.

## Open questions — needs user decision
The requirements above use the answer given here until confirmed or changed.
- **Deliberate quotes**: a post or comment that ends with a `>` line loses it, and one that ends with "Sent from my iPhone" or a `--` line loses that too.
- **`--` without the trailing space**: assumed to be a delimiter, because mail software often strips the space.
- **Lists of recognised lines**: only the English phrases above are recognised. Attribution lines in other languages, and other mobile signatures, stay (their `>` lines are still removed when at the end).
