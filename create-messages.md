# Create Messages

Covers the README section "Create Messages", "Create Post Message", "Create Post with Photo Message", and the like and comment messages listed in the README table of contents.

The create messages themselves are written by the user, so they have no HTML part. Each example below is followed by the notification friendlymail sends in response; the HTML part of that notification is stored under [html/create-messages/](html/create-messages/) and rendered with WebKit (desktop 900px, iPhone 390pt) under [images/create-messages/](images/create-messages/). Regenerate both with the steps in [tools/README.md](tools/README.md). The doc links to these files and does not embed raw HTML. The photo and avatars in the renders are placeholders.

## Requirements
The create message is sent by the user to create new content on friendlymail. After a create message is received, friendlymail will send messages containing the new content to the user's followers. (Notification content: [notification-messages.md](notification-messages.md).) The host also receives its own copy of each new post notification.

Posting requires a friendlymail user account (see Definitions in [message-basics.md](message-basics.md)). Only the host can create posts. A like or comment is created by a follower.

Rules:
- A create post message is a message with subject "Fm", "fm" or "📻", sent by the host, whose body does not begin with "$".
- If the host has no friendlymail user account, the message is not a post and the host receives a command not found reply (see [commands/README.md](commands/README.md)).
- Free text from a non-host sender, and messages with any other subject, are ignored (no reply, no post).
- Posts are identified by a reference id (refId) of the form `<2-digit year><hex counter>` (for example "261" for the first item in 2026, "26C8" for the 200th). The counter is 1-based and is shared by posts and comments, in the order received. The refId appears in the Like and Comment links of notifications.

### Create Post Message
Example. The friendlymail user is attached to the host phil@test.com, and the new content is a post containing the text "hello, world".
```
From: Phil L <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>

hello, world

```

**Resulting notification.** Each follower and the host receive the new post notification (plain text: [notification-messages.md](notification-messages.md#new-post-notification)). Each carries Like and Comment links.

**HTML part.** Source: [html/create-messages/post-notification.html](html/create-messages/post-notification.html)

| Desktop | iPhone |
| --- | --- |
| ![new post notification on desktop](images/create-messages/post-notification-desktop.png) | ![new post notification on iPhone](images/create-messages/post-notification-mobile.png) |

### Create Post with Photo Message
Example. The friendlymail user is attached to the host phil@test.com, and the new content is a post containing the photo. This example does not contain a real attachment containing a photo. The text "// attachment containing photo" is used as a placeholder. A post may carry a photo attachment (any image attachment) with or without text; the notification includes the photo and its metadata type is "image" (otherwise "text").
```
From: Phil L <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>

// attachment containing photo

```

**Resulting notification.** Same as the new post notification, with the photo included. The plain text part shows the post text (if any), then the line "[Photo attached]", then the Like and Comment links; the HTML part shows the photo itself. This example has no text, so only the photo is shown.

**HTML part.** Source: [html/create-messages/post-photo-notification.html](html/create-messages/post-photo-notification.html)

| Desktop | iPhone |
| --- | --- |
| ![photo post notification on desktop](images/create-messages/post-photo-notification-desktop.png) | ![photo post notification on iPhone](images/create-messages/post-photo-notification-mobile.png) |

### Create Like Message
A follower likes a post by sending a message to the host with subject `Fm Like ❤️:<refId>` (the link in a notification produces this message) and body "❤️". The host receives a new like notification. A like from a non-follower, or from the host, is ignored. A like whose refId is missing, malformed or matches no existing post or comment is dropped: nothing is stored, no notification is sent and the sender gets no reply.
```
From: Kath L <kath@test.com>
Subject: Fm Like ❤️:261
To: Phil L <phil@test.com>

❤️

```

**Resulting notification.** The host receives the new like notification (plain text: [notification-messages.md](notification-messages.md#new-like-notification)).

**HTML part.** Source: [html/create-messages/like-notification.html](html/create-messages/like-notification.html)

| Desktop | iPhone |
| --- | --- |
| ![like notification on desktop](images/create-messages/like-notification-desktop.png) | ![like notification on iPhone](images/create-messages/like-notification-mobile.png) |

### Create Comment Message
A follower comments on a post by sending a message to the host with subject `Fm Comment 💬:<refId>` and the comment text as the body. The host receives a new comment notification, and so does every other follower of that post (see below). A comment from a non-follower, or from the host, is ignored. A comment whose refId is missing, malformed or matches no existing post or comment is dropped: nothing is stored, no notification is sent and the sender gets no reply (the comment is never attached to the latest post).
```
From: Kath L <kath@test.com>
Subject: Fm Comment 💬:261
To: Phil L <phil@test.com>

hello, universe!

```

**Resulting notification.** The host receives the new comment notification (plain text: [notification-messages.md](notification-messages.md#new-comment-notification)).

**Auto-follow.** A follower who comments on a post automatically follows that post (see [followers-and-invites.md](followers-and-invites.md#following-a-post)). No reply or confirmation is sent; the follow shows up in `$ follow --posts` and in the unfollow link of the comment notifications the commenter later receives. If the comment's refId is a comment (a reply to a comment), the commenter follows the root post of that thread. A dropped comment (non-follower, host, unknown refId) follows nothing. Because the commenter is a follower of the post, they are notified of other followers' later comments on it, but never of their own comment. Following the post again after `$ unfollow --post` happens on their next comment. Likes do not follow a post.

**HTML part.** Source: [html/create-messages/comment-notification.html](html/create-messages/comment-notification.html)

| Desktop | iPhone |
| --- | --- |
| ![comment notification on desktop](images/create-messages/comment-notification-desktop.png) | ![comment notification on iPhone](images/create-messages/comment-notification-mobile.png) |

## Scenarios
```gherkin
Feature: Create post
  Background:
    Given the host is "phil@test.com" with display name "Phil L"
    And a friendlymail user exists for "phil@test.com"
    And "kath@test.com" is a follower of "phil@test.com"

  Scenario: Host creates a text post
    When "phil@test.com" sends a message with subject "Fm" and body "hello, world" to "phil@test.com"
    Then a post with text "hello, world" is added for the host user
    And friendlymail sends a new post notification to "kath@test.com"
    And the notification subject is 'New post: "hello, world"'
    And the notification body contains '"hello, world"'
    And the notification has X-friendlymail messageType "new_post_notification"

  Scenario: Every follower and the host are notified
    Given "dave@test.com" is also a follower of "phil@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "hello, world" to "phil@test.com"
    Then friendlymail sends 1 new post notification to "kath@test.com"
    And friendlymail sends 1 new post notification to "dave@test.com"
    And friendlymail sends 1 new post notification to "phil@test.com"

  Scenario: Post with no followers
    Given "phil@test.com" has no followers
    When "phil@test.com" sends a message with subject "Fm" and body "hello, world" to "phil@test.com"
    Then a post with text "hello, world" is added for the host user
    And friendlymail sends exactly 1 new post notification, to "phil@test.com"

  Scenario: Post without a friendlymail user account is not a post
    Given no friendlymail user exists for "phil@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "hello, world" to "phil@test.com"
    Then no post is created
    And friendlymail replies with a command not found message containing "hello, world"

  Scenario Outline: Recognized subjects create posts
    When "phil@test.com" sends a message with subject "<subject>" and body "hello, world" to "phil@test.com"
    Then a post with text "hello, world" is added for the host user

    Examples:
      | subject |
      | Fm      |
      | fm      |
      | 📻      |

  Scenario Outline: Other subjects are ignored
    When "phil@test.com" sends a message with subject "<subject>" and body "hello, world" to "phil@test.com"
    Then no post is created
    And no friendlymail message is sent

    Examples:
      | subject |
      | Lunch?  |
      | FM      |

  Scenario: A non-host cannot post
    When "kath@test.com" sends a message with subject "Fm" and body "hello, world" to "phil@test.com"
    Then no post is created
    And no friendlymail message is sent

  Scenario: Long posts are previewed in the subject
    When "phil@test.com" sends a message with subject "Fm" and body "this is a very long post that keeps going" to "phil@test.com"
    Then the notification subject is 'New post: "this is a very long ..."'

  Scenario: refIds are shared by posts and comments
    Given "phil@test.com" has created 1 post in 2026
    And "kath@test.com" has created 1 comment in 2026
    When "phil@test.com" creates a second post in 2026
    Then the second post has refId "263"
```

```gherkin
Feature: Create post with photo
  Background:
    Given the host is "phil@test.com" with display name "Phil L"
    And a friendlymail user exists for "phil@test.com"
    And "kath@test.com" is a follower of "phil@test.com"

  Scenario: Host creates a post containing a photo
    When "phil@test.com" sends a message with subject "Fm" and a photo attachment "linus.jpeg" to "phil@test.com"
    Then a post containing the photo "linus.jpeg" is added for the host user
    And friendlymail sends a new post notification containing the photo to "kath@test.com"
    And the notification postData type is "image"

  Scenario: Text post has postData type text
    When "phil@test.com" sends a message with subject "Fm" and body "hello, world" to "phil@test.com"
    Then the notification postData type is "text"

  Scenario: Photo with text
    When "phil@test.com" sends a message with subject "Fm", body "look at this" and a photo attachment "linus.jpeg" to "phil@test.com"
    Then the notification body contains "look at this"
    And the notification contains the photo "linus.jpeg"
```

```gherkin
Feature: Create like and comment
  Background:
    Given the host is "phil@test.com" with display name "Phil L"
    And a friendlymail user exists for "phil@test.com"
    And "kath@test.com" with display name "Kath L" is a follower of "phil@test.com"
    And "phil@test.com" has a post "hello, world" with refId "261"

  Scenario: A follower likes a post
    When "kath@test.com" sends a message with subject "Fm Like ❤️:261" and body "❤️" to "phil@test.com"
    Then friendlymail sends a new like notification to "phil@test.com"

  Scenario: A follower comments on a post
    When "kath@test.com" sends a message with subject "Fm Comment 💬:261" and body "hello, universe!" to "phil@test.com"
    Then friendlymail sends a new comment notification to "phil@test.com"

  Scenario Outline: Non-followers and the host cannot like or comment
    When "<sender>" sends a message with subject "<subject>" and body "x" to "phil@test.com"
    Then friendlymail sends no notification and no reply

    Examples:
      | sender          | subject           |
      | dave@test.com   | Fm Like ❤️:261    |
      | dave@test.com   | Fm Comment 💬:261 |
      | phil@test.com   | Fm Like ❤️:261    |

  Scenario Outline: A like or comment with an unknown, missing or malformed refId is dropped
    When "kath@test.com" sends a message with subject "<subject>" and body "<body>" to "phil@test.com"
    Then no like or comment is recorded
    And friendlymail sends no notification and no reply

    Examples:
      | subject           | body             | case                          |
      | Fm Like ❤️:2FFF   | ❤️               | like, unknown refId           |
      | Fm Comment 💬:2FFF | hello, universe! | comment, unknown refId        |
      | Fm Like ❤️        | ❤️               | like, missing refId           |
      | Fm Comment 💬     | hello, universe! | comment, missing refId        |
      | Fm Like ❤️:zzz    | ❤️               | like, non-hex refId           |
      | Fm Comment 💬:zzz | hello, universe! | comment, non-hex refId        |

  Scenario: A follower who comments follows the post
    When "kath@test.com" sends a message with subject "Fm Comment 💬:261" and body "hello, universe!" to "phil@test.com"
    Then "kath@test.com" follows post "261"
    And friendlymail sends no reply to "kath@test.com"
    And friendlymail sends no notification to "kath@test.com"

  Scenario: Commenting on a comment follows the root post
    Given "dave@test.com" has commented on post "261" with refId "262"
    When "kath@test.com" sends a message with subject "Fm Comment 💬:262" and body "agreed" to "phil@test.com"
    Then "kath@test.com" follows post "261"
    And "kath@test.com" does not follow any other post

  Scenario Outline: A dropped comment follows nothing
    When "<sender>" sends a message with subject "<subject>" and body "hello" to "phil@test.com"
    Then "<sender>" follows no posts

    Examples:
      | sender          | subject            |
      | dave@test.com   | Fm Comment 💬:261  |
      | phil@test.com   | Fm Comment 💬:261  |
      | kath@test.com   | Fm Comment 💬:2FFF |

  Scenario: A like does not follow a post
    When "kath@test.com" sends a message with subject "Fm Like ❤️:261" and body "❤️" to "phil@test.com"
    Then "kath@test.com" follows no posts

  Scenario: Commenting twice follows the post once
    Given "kath@test.com" has commented on post "261"
    When "kath@test.com" sends a message with subject "Fm Comment 💬:261" and body "and another thing" to "phil@test.com"
    Then "kath@test.com" follows post "261" once

  Scenario: Like with no posts at all is ignored
    Given "phil@test.com" has no posts
    When "kath@test.com" sends a message with subject "Fm Like ❤️:261" and body "❤️" to "phil@test.com"
    Then friendlymail sends no notification
```

## Decisions
- **Like message format**: subject `Fm Like ❤️:<refId>`, body "❤️", followers only. Why: `processMessage` in src/MessageProcessor.impl.ts and the like/comment links in notifications.
- **Comment message format**: subject `Fm Comment 💬:<refId>`, body is the comment text, followers only. Why: same.
- **Like/comment id**: the id in the links is the refId (`<2-digit year><hex counter>`), not a base64 Message-Id as the README stated. Why: tests/scenarios/refId_and_postData and `_generateRefId`.
- **Unknown, missing or malformed refId (user decision)**: a like or comment whose refId matches no existing post or comment is dropped (ignored, nothing stored, no notification, no reply), for followers and everyone else alike. It is never attached to the latest post. This replaces the earlier fallback to the most recent post. Missing and malformed refIds are treated as the same unknown-id case.
- **Non-follower and host likes/comments**: silently ignored. Why: `fromFollower` check in src/MessageProcessor.impl.ts.
- **Post without account**: command not found reply (current behaviour, tests/scenarios/permissions "command not found" case).
- **Non-host free text and other subjects**: ignored. Why: `_isFriendlymailSubject`/`fromHost` checks.
- **Photo posts**: any image attachment, with or without text; notification type "image". Why: tests/scenario_tests/create_post_with_photo.test.ts.
- **Host copy**: the host receives a new post notification in addition to the followers. Why: `createPostNotifications` recipients list and create_post_with_photo tests ("exactly two notifications: host + follower").
- **Auto-follow on comment (user decision)**: a follower who comments on a post follows it automatically and is notified of other followers' comments on it. Following by command is in [followers-and-invites.md](followers-and-invites.md#following-a-post).
- **No confirmation for auto-follow (user decision)**: no reply is sent when a comment makes the commenter a follower of the post, matching likes and comments, which never get a reply. The unfollow link in the comment notifications they later receive is the way out.
- **Comment on a comment follows the root post (user decision)**: followers follow posts, not individual comments.
- **Commenting again after unfollowing re-follows (user decision)**: auto-follow applies to every valid comment, so an explicit `$ unfollow --post` lasts only until the next comment on that post.
- **Likes are private to the host (user decision)**: likes notify only the host and do not follow a post. See the visibility model in [message-basics.md](message-basics.md#visibility-model-who-sees-what).

## Known gaps vs. implementation
- A comment/like whose refId matches no post (or is missing/malformed) falls back to the latest post in the implementation (`createLikeNotification` and `createCommentNotification` in src/MessageProcessor.impl.ts use `_findPostByRefId(...) ?? posts[posts.length - 1]`), which violates the drop requirement above. No test asserts either behaviour.
- A like or comment when the host has no posts at all is dropped silently with no feedback to the sender (matches the requirement).
- No test covers non-follower or host likes/comments being ignored.
- The HTML parts show a date line ("Jun 1 at 9:15 AM") that is not in the plain text parts, so the "same content" rule is not met for that line. The date value in the examples is a placeholder.
- The comment notification's "Comment thread:" lists only the post and the comment being notified, not earlier comments by others (HTML and plain text agree); the followed post example shows the full thread required once post following exists.
- The photo post's plain text part carries "[Photo attached]" (implementation); this was not stated in the requirements until the photo example above.
- Post following is not implemented: there is no per-post follow state, no auto-follow on comment, no `follow --post`/`follow --posts`/`unfollow --post` commands and no comment notification to post followers (`createCommentNotification` in src/MessageProcessor.impl.ts notifies the host only).

## Open questions — needs user decision
None for this document.
