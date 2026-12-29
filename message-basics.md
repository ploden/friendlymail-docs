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
- **Likes** are private to the host. Only the host is notified of a like. Followers are never told who liked what.
- **Comments** go to the host and to the followers of that post. A follower follows a post by commenting on it (automatically) or with `$ follow --post <postId>`. Every follower of the post except the commenter is notified of each new comment, and the host is notified of every comment on the host's posts whether or not anyone follows the post. Comments are not sent to followers who do not follow the post.
- **Commenters are shown by display name only.** A notification sent to other followers never shows the commenter's email address. (The follower list, `$ follow --show`, is visible to the host and to followers and does show addresses; see [followers-and-invites.md](followers-and-invites.md).)
- **Non-followers** (including pending requesters and blocked addresses) receive nothing and see nothing; their likes and comments are ignored.
- Details: [notification-messages.md](notification-messages.md), [create-messages.md](create-messages.md), [followers-and-invites.md](followers-and-invites.md#following-a-post).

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

