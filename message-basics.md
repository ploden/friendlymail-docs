# Message Basics: Definitions, Message Types, HTML Parts

Covers the README sections "Definitions", "Message Types" and "HTML Parts for All Messages".

## Definitions
- **host**: the email account used to send and receive friendlymail messages.
- **user**: a friendlymail user account for a particular friendlymail user. An account must be attached to a specific host. Commands such as help can be used without an account. Posting requires an account, however.
- **host user**: the friendlymail user attached to a specific host.
- **friendlymail message**: an email sent to or from friendlymail. An email received with the subject "Fm", "fm", or "📻" will be processed by friendlymail as a friendlymail message. Emails sent by friendlymail will contain the header X-friendlymail, which contains metadata for that message. The metadata is a json string.
- **addressed to the host**: an address in To is the host address, or a tagged reply address for it (see [Tagged reply addresses](#tagged-reply-addresses)).

- **recognized subjects**: only the exact subjects "Fm", "fm" and "📻" identify a friendlymail command or create message. Like and comment messages use the subject prefixes "Fm Like" and "Fm Comment" (see [create-messages.md](create-messages.md)). Any other subject, including other casings such as "FM", is ignored, unless the message is a [reply](#replies) to a friendlymail message.
- **X-friendlymail header**: every message sent by friendlymail carries an X-friendlymail header whose value is a json string containing at least `messageType`, and (for replies) `inReplyTo`. The json is Quoted-Printable-encoded in the actual email. Message types: `welcome`, `help`, `adduser_response`, `invite`, `follow_response`, `unfollow_response`, `usermod_response`, `command_not_found`, `new_post_notification`, `new_like_notification`, `new_comment_notification`, `followed_post_comment_notification`, `new_follower_notification`, `new_follower_request_notification`, `now_following_notification`, `block_response`. Post and comment notifications (including `followed_post_comment_notification`) also carry `postData` and `replyPost`, the Message-ID of the post's create message (see [Tagged reply addresses](#tagged-reply-addresses)). Messages friendlymail sends also carry an [`Auto-Submitted`](#friendlymails-own-messages) header. Most examples in these documents omit `replyPost`, `Reply-To` and `Auto-Submitted`. Replies to the post-follow commands (`follow --post`, `follow --posts`, `unfollow --post`) reuse `follow_response` and `unfollow_response`.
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
Signatures and quoted text are removed from the body of every incoming message that has no X-friendlymail header: commands, posts, comments, likes and replies. A [reply](#the-reply-above-this-line-marker) first has its quote header and marker handled. This happens before the body is interpreted or stored, so removed text never appears in a reply, notification, subject preview, invitation preview or X-friendlymail metadata.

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

## Replies

A user can answer a friendlymail message with their mail program's Reply button. This section says which messages count as replies and what they do.

### Recognising a reply
A reply is recognised by one of these, tried in this order:
1. **Tagged reply address.** It is addressed to a [tagged form](#tagged-reply-addresses) of the host address whose token is `cmd`, or is the token of a post in the mailbox. This needs no sent copy.
2. **In-Reply-To.** Its In-Reply-To header is the Message-ID of a message this host's friendlymail sent, and it is addressed to the host. This needs the sent copy.

A reply is **never** recognised by its subject. When neither matches, the message is not a reply: unless its subject makes it a friendlymail message, it is ignored with no reply.

- A message with a [recognized subject](#definitions) ("Fm", "fm", "📻", "Fm Like…", "Fm Comment…") is processed as it always was, whatever address or headers it has. Existing links keep working.
- A message with an X-friendlymail header is never a reply. Neither is an [automatic reply](#automatic-replies).
- A tagged address counts only on a message that also has an In-Reply-To or References header. A new message that a mail program addressed to a remembered tagged address is not a reply. *(Assumed; see [Open questions](#open-questions--needs-user-decision).)*
- "A message this host's friendlymail sent" means a copy in the sent folder or Archive that is From the host address and has an X-friendlymail header. A message friendlymail received, including one from another friendlymail host, does not count.

### What a reply does
A reply whose body, after quoted text and signatures are removed, begins with "$" is a [command](commands/README.md), whatever it replies to. It is never published as a comment. Otherwise, what it replies to decides:

| Replied-to message | Body begins with "$" | Any other body |
|---|---|---|
| New post notification, new comment notification, followed post comment notification | runs as a command | **comment on that post** |
| Any other friendlymail message | runs as a command | ignored, with no reply |

- A reply **never creates a post**, including a reply from the host.
- A comment made by reply follows every rule for comments: followers and the host only, auto-follow, the same notifications, and it takes a refId like any comment (see [create-messages.md](create-messages.md)).
- A command run by reply follows every rule for commands, including who may use it.
- **Unknown "$" text** in a reply to a post or comment notification, such as "$5 for lunch", gets the [command not found](commands/command-not-found.md) reply when the sender is the host or a follower, so that they know it was not published. Other senders are ignored. In replies to other messages the usual command rules apply.
- A tagged reply names its post by the token; a reply recognised by In-Reply-To takes `replyPost` from the sent copy. Neither uses the refId, so a reply stays on the right post after a deletion [renumbers refIds](create-messages.md#renumbering-after-a-deletion). A reply to a comment notification comments on the post, not on the comment.
- If that post has been deleted, a comment is dropped as a comment with an unknown refId is: nothing stored, no notification, no reply. A "$" command still runs if the reply is recognised by In-Reply-To; a tag for a deleted post is not recognised.

### Tagged reply addresses
When tags are on, every message with an X-friendlymail header that friendlymail sends has a Reply-To header with a tagged form of the host address:
```
Reply-To: friendlymail <phil+fm-5zsjvbqluldgg5vp@test.com>
```
- **Form**: `<local part>+fm-<token>@<domain>` of the host address. Matching ignores letter case. The display name is always "friendlymail", so that the recipient does not take a reply for private mail to the person named in From. If the local part would exceed 64 characters, no Reply-To is added.
- **Token of a post notification or comment notification** (all three kinds): computed from the Message-ID of the post's create message, so every notification about a post has the same token, and it can be recomputed from the mailbox at any time:
  1. Take the value of the create message's Message-ID header, unfolded: the characters between the first "<" and the next ">", or, if there are no angle brackets, the value with surrounding white space removed. Do not change letter case.
  2. Hash the UTF-8 bytes of `fm-reply-v1:` followed by that string with SHA-256.
  3. Encode the first 10 bytes of the hash in base32 (RFC 4648 alphabet, lower case, no padding). This gives 16 characters from `a`-`z` and `2`-`7`.

  Test vector:

  | Step | Value |
  |---|---|
  | Message-ID header | `<post-261@test.com>` |
  | Hashed string | `fm-reply-v1:post-261@test.com` |
  | SHA-256 (hex) | `ee649a860ba2c66376aff58431affa22726ebfe67c13b6116e99bbbdf45ee98f` |
  | First 10 bytes (hex) | `ee649a860ba2c66376af` |
  | Token | `5zsjvbqluldgg5vp` |

- **Resolving a post token**: compute the token of every post in the mailbox and compare. It resolves for as long as the post's create message is there, whether or not any notification is. If the post has no Message-ID, its notifications have no Reply-To.
- **Token of every other message**: the fixed text `cmd` (`phil+fm-cmd@test.com`). A reply to these can only run a "$" command, and which of them was replied to makes no difference, so no per-message token, stored value or sent copy is needed.
- **What a token grants**: nothing. It is the same for every recipient, `cmd` is public, and anyone who knows a post's Message-ID can compute its token. A token only selects a post, or marks a message as a reply for commands. The sender's address decides what is allowed, exactly as for any other message, and a follower can already comment on any post by its refId. So a forwarded or computed token lets a follower do nothing they could not already do, a non-follower's reply is ignored as their comment would be, and a made-up token matches nothing. Whether the From address is genuine is **not** checked; sender verification is still undecided, and a forged From can use a reply just as it can use an "Fm" message today.
- **Metadata**: no token is stored. Post and comment notifications carry `replyPost` in X-friendlymail, which is used only for recognition by In-Reply-To.
- **Configuration**: see [When tags are on](#when-tags-are-on). With tags off, friendlymail sends no Reply-To and replies are recognised by In-Reply-To. Tagged addresses already sent are still accepted.
- **Addressed to the host** means that an address in To is the host address or a tagged form of it. This applies to every incoming message, including the host's own replies.
- The `$ follow` and `$ unfollow` commands that friendlymail sends to another host (they have no X-friendlymail header) carry no tag.

### When tags are on
The `reply-tags` key ([config files](simulator-and-tools.md#config-files)) decides: `false` turns tags off, any other value turns them on, on any provider. When it is not set, tags are on only for providers documented to deliver `name+tag@domain` to `name@domain`, because elsewhere every reply could bounce. A provider is recognised by either of these:
- the domain of `host-email` is exactly one of the domains below (letter case ignored);
- `imap-host` is `imap.gmail.com` and `imap-user` is `host-email`. This covers a custom domain hosted by Google.

| Domain | Provider documentation |
|---|---|
| `gmail.com` | [Gmail Help: aliases](https://support.google.com/mail/answer/22370); for custom domains, [Google Workspace Learning Center](https://support.google.com/a/users/answer/9308648) |
| `googlemail.com` | [Gmail Help: the same mailbox as gmail.com](https://support.google.com/mail/answer/10313) |
| `outlook.com` | [Microsoft Support: site-specific addresses](https://support.microsoft.com/en-us/outlook/send-email-from-a-different-address-in-outlook-com) |
| `fastmail.com` | [Fastmail Help: plus addressing](https://www.fastmail.com/help/articles/360060591053) |
| `proton.me` | [Proton: addresses and aliases](https://proton.me/support/addresses-and-aliases) |

Any other host, including another custom domain (also one hosted by Microsoft 365, where an administrator can [turn plus addressing off](https://learn.microsoft.com/en-us/exchange/recipients-in-exchange-online/plus-addressing-in-exchange-online)), needs `reply-tags=true`.

### When the sent copy is deleted
A tagged reply does not depend on the sent copy. A reply recognised only by In-Reply-To does: tags were off, the mail program did not use Reply-To, or no Reply-To fitted. Because state is [re-derived from the mailbox](#storage-the-mailbox-is-the-only-storage), deleting the sent copy means:
- **Tagged replies keep counting.** A comment stays while its post exists, and a "$" command stays in effect.
- **Replies recognised only by In-Reply-To stop counting.** Their comments disappear from threads, a follow they created ends, a command they ran is undone, and [later refIds are renumbered](create-messages.md#renumbering-after-a-deletion).
- friendlymail sends the deleted message again. It has a new Message-ID and the same tagged address. The old Message-ID stays dead.
- In-Reply-To is compared with the Message-ID of every remaining copy.

### Gmail and Message-IDs
A code comment (near line 300 of src/models/EmailMailProvider.impl.ts) reports that Gmail rewrites Message-IDs after delivery. **This has not been verified.** It would matter in two places.

**Messages friendlymail sends.** The ID a recipient's reply names in In-Reply-To would not be the ID on the copy friendlymail saved:
- Tagged replies are unaffected, and tags are on by default for Gmail.
- Where the provider keeps its own sent copy with the delivered ID, its Message-ID counts too.
- With tags off on such a provider, replies would be ignored without any notice to the sender.

**The post's create message**, from which the token is computed. A post token is accepted if it matches any Message-ID under which the create message is read. Two cases are not covered:
- If the Inbox, sent folder and All Mail copies had different IDs, friendlymail would count them as different messages (see [Which folders count](#which-folders-count)) and so as two posts, with two sets of notifications. That is a fault in itself, beyond replies.
- If the ID changed after friendlymail sent a notification, the token and `replyPost` in that notification would match nothing, and replies to it would be ignored.

The [manual test matrix](#manual-test-matrix) checks for this.

### The "Reply above this line" marker
Post and comment notifications (the three in the table above) start, in both the text and HTML parts, with:
```
## Reply above this line ##
If you reply, your reply is posted as a comment that this post's followers can see, unless it starts with "$", which runs a command.
```
No other message has the marker.

**Removing quoted text from a reply.** These steps apply only to a recognised reply, before the [signature and quoted text rules](#incoming-message-bodies). If the message has no text/plain part, its HTML is converted to text with quoted blocks prefixed by ">".

A *marker line* is a line that reads `## Reply above this line ##` once leading spaces, ">" and "|" characters and surrounding "*" are removed. It may be split over two consecutive lines by wrapping.

1. **Quote header.** The lines that introduce the quoted message are removed: up to three consecutive non-blank lines ending with ":" that contain the host address, a tagged form or the From display name of the replied-to message (this covers "On … wrote:" in any language), directly above the first quoted or marker line.
2. **Marker line quoted with ">".** Nothing is cut at the marker. Every line beginning with ">" is removed and **any unquoted text above, between or below them is kept**, so bottom-posted and inline answers survive. This applies wherever the quote sits, in any language.
3. **Marker line not quoted** (the mail program copied the original without ">"). The marker line and everything after it is removed, with any header block just above it: blank lines, a `-----Original Message-----` or underscore line, and `From:`/`Sent:`/`Date:`/`To:`/`Cc:`/`Subject:` lines. Text typed below the marker in this case cannot be told from the original and is lost.

If nothing is left, the reply is dropped silently, like an empty comment.

### Automatic replies
An incoming message without an X-friendlymail header is ignored entirely (no comment, no command, no reply) when any of these is true:
- `Auto-Submitted` is present with a value other than `no`;
- `X-Autoreply` or `X-Autorespond` is present;
- `Precedence` is `auto_reply`, `bulk`, `junk` or `list`;
- `Return-Path` is empty (`<>`), or the content type is `multipart/report` (bounces and delivery reports);
- the sender's local part is `mailer-daemon` or `postmaster`;
- it has a `text/vnd.google.email-reaction+json` part (a Gmail emoji reaction; this format has not been checked against a real message).

Header values are compared without regard to letter case. This applies to every such message, not only replies.

### friendlymail's own messages
A message with an X-friendlymail header is never treated as a reply, so friendlymail cannot answer itself through this feature. The general rule for friendlymail ignoring its own mail is not decided here.

So that other automatic responders do not answer it, friendlymail's mail carries `Auto-Submitted` ([RFC 3834](https://www.rfc-editor.org/rfc/rfc3834)), on the sent message and the saved copy:

| Message | Value |
|---|---|
| Every reply to a command: `help`, `adduser_response`, `usermod_response`, `command_not_found`, `follow_response`, `unfollow_response`, `block_response`, and `invite` sent to the command's sender | `auto-replied` |
| `welcome`; `invite` sent to the invitee or to a follower added with `--addfollower`; `new_post_notification`, `new_like_notification`, `new_comment_notification`, `followed_post_comment_notification`, `new_follower_notification`, `new_follower_request_notification`, `now_following_notification` | `auto-generated` |
| `$ follow` and `$ unfollow` sent to another host | **no header**, or that host would ignore them as automatic |

`auto-replied` is for a direct response to a message, `auto-generated` for other automatic mail. A remote host's `follow_response` carries both `Auto-Submitted` and X-friendlymail; the [automatic reply rule](#automatic-replies) applies only to messages without X-friendlymail, so the confirmation is still processed. An automatic responder that ignores `Auto-Submitted` and sends none of the headers listed under Automatic replies could still have its text posted as a comment.

### Manual test matrix
**Not yet run.** For each row: reply to a post notification and to the welcome message ("$ help"), with tags on and off; also reply "$ help" to a post notification. Record the address the reply went to, the In-Reply-To sent against the Message-ID of the saved copy, the plain text body as received, and the resulting comment.

| Mail program | Device | Also check |
|---|---|---|
| Gmail web | desktop | Message-ID rewriting; wrapped quote lines; emoji reaction |
| Gmail app | phone | HTML-only or short replies; attribution wrapping |
| Apple Mail | desktop (macOS) | quoting level; signature position |
| Apple Mail | phone (iOS) | "Sent from my iPhone" above the quote |
| Outlook | desktop | unquoted original with a header block; bottom posting |
| Outlook | phone | underscore separator; "Get Outlook for iOS" |

Also: on each provider, compare the Message-ID of the Inbox, sent folder and Archive copies of a post's create message, before and after friendlymail notifies; the host replying to their own post notification in each program (does it use Reply-To for mail from their own address?), and a reply from a vacation auto-responder.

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
| A message friendlymail sent | The record that it was sent is gone. If the message that caused it is still there, friendlymail sends it again. This includes the welcome message. [Replies recognised only by In-Reply-To](#when-the-sent-copy-is-deleted) stop counting: their comments, follows and commands are undone. Tagged replies keep counting. |
| A [reply](#replies) | Whatever it established is removed, as for any comment or command. |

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

```gherkin
Feature: Replies
  Background:
    Given the host is "phil@test.com" with display name "Phil L"
    And a friendlymail user exists for "phil@test.com"
    And "kath@test.com" is a follower of "phil@test.com"
    And "reply-tags" is on
    And "phil@test.com" has a post "hello, world" whose create message has Message-ID "<post-261@test.com>"
    And "kath@test.com" received the new post notification N with Reply-To "phil+fm-5zsjvbqluldgg5vp@test.com"

  Scenario: A reply to the tagged address is a comment
    When "kath@test.com" replies "nice!" to "phil+fm-5zsjvbqluldgg5vp@test.com" with subject "Re: anything"
    Then "nice!" is a comment on "hello, world"
    And "phil@test.com" receives 1 new comment notification
    And "kath@test.com" follows the post

  Scenario: A reply is recognised by In-Reply-To without a tag
    When "kath@test.com" sends "nice!" to "phil@test.com" with In-Reply-To the Message-ID of N
    Then "nice!" is a comment on "hello, world"

  Scenario: The subject alone does not make a reply
    When "kath@test.com" sends "nice!" to "phil@test.com" with subject 'Re: New post: "hello, world"' and no In-Reply-To
    Then nothing is stored
    And friendlymail sends nothing

  Scenario: A new message to a remembered tagged address is not a reply
    When "kath@test.com" sends "lunch?" to "phil+fm-5zsjvbqluldgg5vp@test.com" with no In-Reply-To or References
    Then nothing is stored

  Scenario: A made-up token matches nothing
    When "kath@test.com" sends "nice!" to "phil+fm-aaaaaaaaaaaaaaaa@test.com" with no matching In-Reply-To
    Then nothing is stored

  Scenario: A token gives a non-follower nothing
    When "eve@test.com" replies "hi" to "phil+fm-5zsjvbqluldgg5vp@test.com"
    Then nothing is stored
    And friendlymail sends nothing

  Scenario: The host's reply is a comment, not a post
    When "phil@test.com" replies "thanks all" to the host's copy of the post notification
    Then "thanks all" is a comment on "hello, world"
    And no new post is added

  Scenario: A reply stays on its post after renumbering
    Given an earlier post has been deleted
    When "kath@test.com" replies "still here" to N
    Then "still here" is a comment on "hello, world"

  Scenario: A command by reply to the welcome message
    When "phil@test.com" replies "$ help" to the welcome message
    Then friendlymail replies with a help message

  Scenario: Free text in reply to another message is ignored
    When "phil@test.com" replies "thanks" to the welcome message
    Then nothing is stored
    And friendlymail sends nothing

  Scenario Outline: An automatic reply is ignored
    When "kath@test.com" replies to N with the header "<header>"
    Then nothing is stored

    Examples:
      | header                       |
      | Auto-Submitted: auto-replied |
      | Precedence: bulk             |
      | X-Autoreply: yes             |
      | Return-Path: <>              |

  Scenario: A top-posted reply keeps only what was typed
    When "kath@test.com" replies to N with the body
      """
      nice!

      On Mon, Jun 1, 2026 at 9:15 AM Phil L (via friendlymail) <phil@test.com> wrote:
      > ## Reply above this line ##
      > If you reply, your reply is posted as a comment that this post's followers can see, unless it starts with "$", which runs a command.
      >
      > Phil L --> posted:
      """
    Then the comment is "nice!"

  Scenario: A bottom-posted reply is kept
    When "kath@test.com" replies to N with the body
      """
      Phil L (via friendlymail) <phil@test.com> a écrit :
      > ## Reply above this line ##
      > Phil L --> posted:
      > "hello, world"

      nice!
      """
    Then the comment is "nice!"

  Scenario: An unquoted original is cut at the marker
    When "kath@test.com" replies to N with the body
      """
      nice!

      From: Phil L (via friendlymail) <phil@test.com>
      Sent: Monday, June 1, 2026 9:15 AM
      To: Kath L <kath@test.com>
      Subject: New post: "hello, world"

      ## Reply above this line ##
      Phil L --> posted:
      """
    Then the comment is "nice!"

  Scenario: The post token is derived from the post's Message-ID
    Then the token of the post "hello, world" is "5zsjvbqluldgg5vp"
    And every notification about the post has the Reply-To "phil+fm-5zsjvbqluldgg5vp@test.com"

  Scenario: A tagged reply needs no sent copy
    Given every sent copy of N has been deleted from the host's mailbox
    When "kath@test.com" replies "nice!" to N
    Then "nice!" is a comment on "hello, world"

  Scenario: A tagged comment survives deletion of the sent copy
    Given "kath@test.com" replied "nice!" to "phil+fm-5zsjvbqluldgg5vp@test.com"
    When every sent copy of N is deleted from the host's mailbox
    And friendlymail reads the mailbox again
    Then "nice!" is a comment on "hello, world"

  Scenario: A comment recognised only by In-Reply-To is lost with the sent copy
    Given "kath@test.com" sent "nice!" to "phil@test.com" with In-Reply-To the Message-ID of N
    When every sent copy of N is deleted from the host's mailbox
    And friendlymail reads the mailbox again
    Then "nice!" is not a comment on "hello, world"

  Scenario: A "$" reply to a notification is a command, not a comment
    Given "kath@test.com" follows the post "hello, world"
    When "kath@test.com" replies "$ unfollow" to N
    Then "kath@test.com" is not a follower of "phil@test.com"
    And "$ unfollow" is not a comment on "hello, world"

  Scenario: Unknown "$" text is not published
    When "kath@test.com" replies "$5 for lunch" to N
    Then "kath@test.com" receives a command not found message
    And nothing is stored

  Scenario: A "$" reply from a non-follower gets nothing
    When "eve@test.com" replies "$5 for lunch" to N
    Then nothing is stored
    And friendlymail sends nothing

  Scenario: A command by reply needs no sent copy
    Given every sent copy of the welcome message has been deleted
    When "phil@test.com" sends "$ help" to "phil+fm-cmd@test.com" with an In-Reply-To header
    Then friendlymail replies with a help message

  Scenario Outline: Reply tags default by provider
    Given the host address is "<address>"
    And "imap-host" is "<imap host>"
    And "reply-tags" is <setting>
    When friendlymail sends a post notification
    Then it <result> a tagged Reply-To

    Examples:
      | address            | imap host      | setting | result       |
      | phil@gmail.com     | imap.gmail.com | not set | has          |
      | Phil@Outlook.com   | imap.test.com  | not set | has          |
      | phil@example.org   | imap.gmail.com | not set | has          |
      | phil@example.org   | imap.test.com  | not set | does not have |
      | phil@example.org   | imap.test.com  | "true"  | has          |
      | phil@gmail.com     | imap.gmail.com | "false" | does not have |

  Scenario Outline: friendlymail marks its own mail as automatic
    When friendlymail sends <message>
    Then its Auto-Submitted header is <value>

    Examples:
      | message                            | value          |
      | a help reply                       | auto-replied   |
      | a follow reply                     | auto-replied   |
      | the welcome message                | auto-generated |
      | an invitation to an invitee        | auto-generated |
      | a new post notification            | auto-generated |
      | "$ follow" to another host         | absent         |

  Scenario: A remote follow confirmation is not ignored
    Given the host has sent "$ follow remote@test.com"
    When a follow_response with X-friendlymail and "Auto-Submitted: auto-replied" arrives from "remote@test.com"
    Then "remote@test.com" is recorded as followed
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

**Replies**
- **Replies are supported (user decision)**: recognised by the tagged reply address and then In-Reply-To, never by subject; no match is ignored. "Fm" subjects and existing links keep working.
- **A reply resolves to the post, not a refId (user decision)**.
- **What a reply does (user decision)**: a reply that starts with "$" runs as a command, including a reply to a post or comment notification; otherwise it is a comment on such a notification and ignored elsewhere. A reply never creates a post.
- **Tags follow the post (user decision)**: the token of a post or comment notification is derived from the post's Message-ID, so tagged comments survive deletion of sent notifications. See [Tagged reply addresses](#tagged-reply-addresses).
- **`reply-tags` default (user decision)**: on for providers known to support tagged addresses, off otherwise; the key overrides either way.
- **`Auto-Submitted` (user decision)**: friendlymail marks its own mail, except the commands it sends to other hosts.
- **Testing in the simulators (user decision)**: a script command [`reply <file>`](simulator-and-tools.md#the-reply-command).
- **Marker and notice (user decision)**: notifications that accept replies carry "Reply above this line", which is removed with what follows before the other rules, and say that a reply is a comment visible to the post's followers. How bottom-posted answers are kept is described above and is listed for confirmation.
- **Automatic replies are ignored (user decision)**.

## Known gaps vs. implementation
- A running daemon does not notice deletions: fetched messages are only ever added to the store (`addMessage` in src/models/MessageStore.impl.ts, `run` in src/models/Daemon.impl.ts), so a deleted message keeps its effect until a restart.
- Messages are not ordered by receipt time. The receipt time is not fetched, and the sender's Date header is used as the message date (`parsed.date` in src/models/EmailMailProvider.impl.ts). Messages are processed folder by folder (INBOX, `Sent`, then the archive folder), so state depends on fetch order: a `$ follow` handled before the `$ adduser` that precedes it is lost, and refIds are numbered by position (`createPostNotifications` in src/MessageProcessor.impl.ts).
- The provider's sent folder is not found. A folder named exactly `Sent` is read and written (friendlymail creates it), and the Archive folder is read only when `--archive-folder` is given. Duplicates are already merged by Message-ID (`addMessage` in src/models/MessageStore.impl.ts).
- The `--since` option of run-daemon.ts, and `FRIENDLYMAIL_EPOCH`, exclude older messages, so changing `--since` changes the derived state.
- Sending a message and saving its copy are separate steps (`sendDraft` in src/models/EmailMailProvider.impl.ts). If saving fails, the message is sent again later.
- The deletion warning: the friendlymail-js main branch builds the welcome and help messages from its own src/templates, which do not have it. The update_reqs branch builds them from docs/templates and gets it when its docs submodule is updated.
- Nothing is removed. The text body is passed on as parsed (`parsed.text` in src/models/EmailMailProvider.impl.ts) and only trimmed, so signatures and quoted text appear in posts, comments, likes, notification subjects and command echoes (`body.trim()` in src/MessageProcessor.impl.ts).
- A signature can change what a command does. The patterns for `$ adduser`, `$ invite` and `$ invite --addfollower` read across line breaks (`\s+` in `createAccountFromMessage`, `processMessage` and `_applyInviteFollowerState` in src/MessageProcessor.impl.ts), so a bare `$ adduser` followed by "Sent from my iPhone" uses that line as the account name, and a bare `$ invite` takes the first word of the signature as the address.

**Replies** (found by reading the code; none was run)
- Replies are not recognised: `processMessage` in src/MessageProcessor.impl.ts drops every subject that is not a friendlymail subject.
- No Reply-To, token, `replyPost` or `Auto-Submitted` is set, on the message or the saved copy (`sendDraft` and `buildRawMessage` in src/models/EmailMailProvider.impl.ts).
- No provider is recognised. The config loaders drop a boolean key whose value is `false` (`loadConfigFile` in run-daemon.ts), which would not turn off a key that is on by default.
- A reply beginning with "$" from a follower who is not the host has no command not found path.
- In-Reply-To is parsed (`EmailMessage.inReplyTo`) but not used.
- The `reply-tags` key does not exist, and the daemon rejects it as unknown.
- The addresses in To are not checked, and tagged forms are not recognised. The archive rule compares To with the host address exactly, and the local simulator would file a tagged address as a separate mailbox.
- Comments are found by subject (`_getCreateCommentMessages`, `_getCreateContentMessages`), so a comment by reply would take no refId.
- No automatic-reply headers are read.
- Purge does not match replies.
- The marker is in the shared templates but is shown only when the application sets `accepts_reply`, so the current application does not show it.
- The simulators have no `reply` command.

## Open questions — needs user decision
The requirements above use the answer given here until confirmed or changed.
- **Deliberate quotes**: a post or comment that ends with a `>` line loses it, and one that ends with "Sent from my iPhone" or a `--` line loses that too.
- **`--` without the trailing space**: assumed to be a delimiter, because mail software often strips the space.
- **Lists of recognised lines**: only the English phrases above are recognised. Attribution lines in other languages, and other mobile signatures, stay (their `>` lines are still removed when at the end).

**Replies** (the requirements use the answer marked "assumed" where there is one)
- **A tagged address on a new message**: assumed not a reply without In-Reply-To or References, so that autocomplete cannot publish private mail as a comment. Recommended.
- **Bottom-posted and inline answers**: the marker was to cut everything after it, and answers between quoted lines were to be kept. Assumed: cut at the marker only when it is not quoted. Recommended. Text below an unquoted original is still lost.
- **Silence**: an ignored reply (free text to a welcome or invitation, or an unrecognised one) tells the sender nothing. Recommended: leave it silent for now.
- **Replies to like notifications**: they are "other messages", so "thanks" is ignored. Recommended: leave as is.
- **Gmail emoji reactions**: assumed ignored. Recommended; counting them as likes could come later.
