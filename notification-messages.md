# Notification Messages

Covers the README section "Notification Messages": New Post, New Like, New Comment and New Follower notifications.

The HTML part of each example is stored under [html/notification-messages/](html/notification-messages/) and rendered with WebKit (desktop 900px, iPhone 390pt) under [images/notification-messages/](images/notification-messages/). The post, like, comment and followed post comment notifications are shared with [create-messages.md](create-messages.md) and live in `html/create-messages/` and `images/create-messages/`. Regenerate with the steps in [tools/README.md](tools/README.md). The doc links to these files and does not embed raw HTML. Photos and avatars in the renders are placeholders.

## Requirements
Notification messages are sent by friendlymail to the host user and to the followers of the host user. New post notifications go to the host and every follower; like, new follower and new follower request notifications go to the host only; comment notifications go to the host (for a follower's comment) and to the followers of the post that was commented on (see the [visibility model](message-basics.md#visibility-model-who-sees-what)); the now following notification goes to the approved requester. Note that the followers do not necessarily have friendlymail user accounts. All notifications must have an HTML part (see [message-basics.md](message-basics.md)).

The new post, new comment and followed post comment notifications accept replies: they start with the "Reply above this line" marker and notice, and a reply to one is a comment on the post, unless it starts with "$", which runs a command (see [Replies](message-basics.md#replies)).

### New Post Notification
The new post notification message is sent by friendlymail to the followers of the host user and to the host user (the host's copy is addressed to the host). When a user creates a new post, the user's followers are notified via the new post notification message. Example of a create post message:
```
From: Phil L <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
Message-Id: <74206DB7-D586-4F7D-A203-5C5E1DAE7112@gmail.com>

hello, world

```

Example of a new post notification message which is sent to the followers of phil@test.com (here, the follower kath@test.com). The Like and Comment links contain the post's refId (see [create-messages.md](create-messages.md)), here "261". The host's copy is the same message. The subject shows at most the first 20 characters of the post, followed by "..." when truncated. The X-friendlymail header contains metadata in the form of a json string encoded to a Quoted-Printable string, with `messageType`, `inReplyTo` and `postData` (id, refId, author, content, type, privacy, createdAt). In this example, the json is shown (abbreviated); for an actual message, the json would be encoded to Quoted-Printable.
<!-- example:text post-notification -->
```
From: Phil L (via friendlymail) <phil@test.com>
Reply-To: friendlymail <phil+fm-5zsjvbqluldgg5vp@test.com>
Subject: New post: "hello, world"
To: Kath L <kath@test.com>
X-friendlymail: {"messageType":"new_post_notification","postData":{"refId":"261","author":"phil@test.com","content":"hello, world","type":"text", ...},"replyPost":"<post-261@test.com>"}

## Reply above this line ##
If you reply, your reply is posted as a comment that this post's followers can see, unless it starts with "$", which runs a command.

Phil L --> posted:

"hello, world"

Like ❤️: mailto:phil@test.com?subject=Fm%20Like%20❤️:261&body=❤️
Comment 💬: mailto:phil@test.com?subject=Fm%20Comment%20💬:261

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/create-messages/post-notification.html](html/create-messages/post-notification.html)

| Desktop | iPhone |
| --- | --- |
| ![new post notification on desktop](images/create-messages/post-notification-desktop.png) | ![new post notification on iPhone](images/create-messages/post-notification-mobile.png) |

### New Like Notification
The new like notification message is sent by friendlymail to the host user. When a follower likes a post that the host user has created, the host user is notified via the new like notification message. The host's own like sends no notification. The subject is "<Follower name> liked your post..." (the trailing "..." is literal). Like all notifications it has an HTML part.

Example. The friendlymail host is phil@test.com. The follower with address kath@test.com has liked a post by the host user.
<!-- example:text like-notification -->
```
From: Kath L (via friendlymail) <phil@test.com>
Subject: Kath L liked your post...
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"new_like_notification"}

Kath L --> liked your post.

Phil L:
"hello, world"

Kath L:
"❤️"

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/create-messages/like-notification.html](html/create-messages/like-notification.html)

| Desktop | iPhone |
| --- | --- |
| ![new like notification on desktop](images/create-messages/like-notification-desktop.png) | ![new like notification on iPhone](images/create-messages/like-notification-mobile.png) |

### New Comment Notification
The new comment notification message is sent by friendlymail to the host user, who is the author of every post. When a follower creates a new comment on an existing post, the author of the original post is notified via the new comment notification message. Followers of the post receive their own comment notification (see "Followed Post Comment Notification" below), and the host is notified exactly once. The host's own comment sends no New Comment Notification. The "Comment thread:" lists the post followed by every comment on it so far, oldest first, each as `<display name>:` and the quoted text. The subject shows at most the first 20 characters of the comment followed by "..." when truncated. In the links, Like uses the comment's refId ("262") and Comment uses the post's refId ("261"). Example:
<!-- example:text comment-notification -->
```
From: Kath L (via friendlymail) <phil@test.com>
Reply-To: friendlymail <phil+fm-5zsjvbqluldgg5vp@test.com>
Subject: New comment: "hello, universe!"
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"new_comment_notification","postData":{"refId":"262","type":"text", ...},"replyPost":"<post-261@test.com>"}

## Reply above this line ##
If you reply, your reply is posted as a comment that this post's followers can see, unless it starts with "$", which runs a command.

Kath L --> commented on your post:

"hello, universe!"

Like ❤️: mailto:phil@test.com?subject=Fm%20Like%20❤️:262&body=❤️
Comment 💬: mailto:phil@test.com?subject=Fm%20Comment%20💬:261

Comment thread:

Phil L:
"hello, world"

Kath L:
"hello, universe!"

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/create-messages/comment-notification.html](html/create-messages/comment-notification.html)

| Desktop | iPhone |
| --- | --- |
| ![new comment notification on desktop](images/create-messages/comment-notification-desktop.png) | ![new comment notification on iPhone](images/create-messages/comment-notification-mobile.png) |

### Followed Post Comment Notification
The followed post comment notification is sent by friendlymail to every follower of a post when another follower or the host comments on that post (see the [visibility model](message-basics.md#visibility-model-who-sees-what); a follower follows a post by commenting on it or with `$ follow --post`, see [followers-and-invites.md](followers-and-invites.md#following-a-post)). The recipients are the followers of the post other than the commenter, and only people who are still followers of the host. The host is not a post follower and keeps receiving the New Comment Notification above for followers' comments, so the host receives exactly one notification per follower comment, never two, and none for their own. It is sent From `<Commenter name> (via friendlymail) <host address>` (the person who did it) To the recipient, with their display name when known. The subject is the same as the host's: `New comment: "<first 20 characters of the comment>"`, with "..." when truncated. The body differs from the host's in naming the post author instead of "your": "Kath L --> commented on Phil L's post:" (when the host comments on their own post it reads "Phil L --> commented on their own post:"). The commenter is identified by display name only, not by email address, in the header line and in the thread. The body then has the comment, the Like link (the comment's refId), the Comment link (the post's refId), an Unfollow post link (`$ unfollow --post <post refId>`), and the comment thread, as in the New Comment Notification. A like made from this notification is private to the host. The X-friendlymail messageType is `followed_post_comment_notification` and it carries `postData` for the comment.

Example. Dave K follows post 261 (he commented "nice!", refId 262); Kath L then comments "hello, universe!" (refId 263). Dave K receives:
<!-- example:text followed-comment-notification -->
```
From: Kath L (via friendlymail) <phil@test.com>
Reply-To: friendlymail <phil+fm-5zsjvbqluldgg5vp@test.com>
Subject: New comment: "hello, universe!"
To: Dave K <dave@test.com>
X-friendlymail: {"messageType":"followed_post_comment_notification","postData":{"refId":"263","type":"text", ...},"replyPost":"<post-261@test.com>"}

## Reply above this line ##
If you reply, your reply is posted as a comment that this post's followers can see, unless it starts with "$", which runs a command.

Kath L --> commented on Phil L's post:

"hello, universe!"

Like ❤️: mailto:phil@test.com?subject=Fm%20Like%20❤️:263&body=❤️
Comment 💬: mailto:phil@test.com?subject=Fm%20Comment%20💬:261
Unfollow post: mailto:phil@test.com?subject=Fm&body=%24%20unfollow%20--post%20261

Comment thread:

Phil L:
"hello, world"

Dave K:
"nice!"

Kath L:
"hello, universe!"

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/create-messages/followed-comment-notification.html](html/create-messages/followed-comment-notification.html)

| Desktop | iPhone |
| --- | --- |
| ![followed post comment notification on desktop](images/create-messages/followed-comment-notification-desktop.png) | ![followed post comment notification on iPhone](images/create-messages/followed-comment-notification-mobile.png) |

### New Follower Notification
The new follower notification message is sent by friendlymail to the host user only (the new follower receives the follow reply instead). It is not sent for `invite --addfollower`. When someone becomes a follower of the host user, for example after accepting an invitation or sending a follow command, the host user is notified via the new follower notification message. Example. The friendlymail host is phil@test.com and Kath L has become a follower.
<!-- example:text new-follower-notification -->
```
From: friendlymail <phil@test.com>
Subject: friendlymail: Kath L is now following you
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"new_follower_notification"}

Kath L is now following you.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/notification-messages/new-follower-notification.html](html/notification-messages/new-follower-notification.html)

| Desktop | iPhone |
| --- | --- |
| ![new follower notification on desktop](images/notification-messages/new-follower-notification-desktop.png) | ![new follower notification on iPhone](images/notification-messages/new-follower-notification-mobile.png) |

The new follower notification must be sent as a multipart/alternative message containing both a text/plain part and a text/html part. The HTML part must contain the same content as the plain text part (the follower's display name, the "is now following you" line, and the footer), rendered as HTML consistent with the HTML versions of other friendlymail notification messages, such as the new post notification. A notification that contains only a text/plain part does not meet this requirement. This requirement is an instance of the general rule in [HTML Parts for All Messages](message-basics.md).

### New Follower Request Notification
The new follower request notification is sent by friendlymail to the host user when someone who has not been invited by the host sends a follow command. The follower request stays pending until the host approves it with `$ follow --approve <address>` (or declines it with `$ follow --decline <address>`); see [followers-and-invites.md](followers-and-invites.md). It is not sent if the requester has already been invited (they are auto-accepted and the host gets a New Follower notification instead), is already a follower, already has a pending request, or is a blocked address (see `block` in [followers-and-invites.md](followers-and-invites.md)). A request the requester cancels with `$ unfollow` is withdrawn without notifying the host. Example. The friendlymail host is phil@test.com and Kath L has requested to follow:
<!-- example:text new-follower-request-notification -->
```
From: friendlymail <phil@test.com>
Subject: friendlymail: Kath L wants to follow you
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"new_follower_request_notification"}

Kath L <kath@test.com> has asked to follow you.

Approve: mailto:phil@test.com?subject=Fm&body=%24%20follow%20--approve%20kath%40test.com
Decline: mailto:phil@test.com?subject=Fm&body=%24%20follow%20--decline%20kath%40test.com

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/notification-messages/new-follower-request-notification.html](html/notification-messages/new-follower-request-notification.html)

| Desktop | iPhone |
| --- | --- |
| ![new follower request notification on desktop](images/notification-messages/new-follower-request-notification-desktop.png) | ![new follower request notification on iPhone](images/notification-messages/new-follower-request-notification-mobile.png) |
It must be sent as a multipart/alternative message; the HTML part contains the requester's name and address (HTML-escaped), the "has asked to follow you" line, the Approve and Decline links and the footer, with the same text as the plain text part.

### Now Following Notification
The now following notification is sent by friendlymail to the requester when the host approves their follow request. (It is not sent when the host declines, nor for auto-accepted follows, where the follow reply already says so.) It is sent From `friendlymail <host address>` To the requester. When the requester's own friendlymail host receives it, it records that its host now follows the sender (see `follow <address>` in [followers-and-invites.md](followers-and-invites.md)). Example. Kath L's request to follow Phil L was approved:
<!-- example:text now-following-notification -->
```
From: friendlymail <phil@test.com>
Subject: friendlymail: Phil L accepted your follow request
To: Kath L <kath@test.com>
X-friendlymail: {"messageType":"now_following_notification"}

Phil L accepted your follow request. You are now following phil@test.com.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/notification-messages/now-following-notification.html](html/notification-messages/now-following-notification.html)

| Desktop | iPhone |
| --- | --- |
| ![now following notification on desktop](images/notification-messages/now-following-notification-desktop.png) | ![now following notification on iPhone](images/notification-messages/now-following-notification-mobile.png) |
It must be sent as a multipart/alternative message; the HTML part contains the host's name (HTML-escaped), the "accepted your follow request" line and the footer, with the same text as the plain text part.

## Scenarios
```gherkin
Feature: New post notification
  Background:
    Given the host is "phil@test.com" with display name "Phil L"
    And a friendlymail user exists for "phil@test.com"
    And "kath@test.com" with display name "Kath L" is a follower of "phil@test.com"

  Scenario: Followers are notified of a new post
    When "phil@test.com" sends a post with Message-Id "<74206DB7-D586-4F7D-A203-5C5E1DAE7112@gmail.com>" and body "hello, world"
    Then friendlymail sends a notification from "Phil L (via friendlymail) <phil@test.com>" to "kath@test.com"
    And the notification has X-friendlymail messageType "new_post_notification"
    And the subject is 'New post: "hello, world"'
    And the body contains "Phil L --> posted:"
    And the body contains '"hello, world"'
    And the body contains "Like ❤️: mailto:phil@test.com?subject=Fm%20Like%20❤️:261&body=❤️"
    And the body contains "Comment 💬: mailto:phil@test.com?subject=Fm%20Comment%20💬:261"
    And the body contains the footer
    And the notification has an HTML part

  Scenario: Like and Comment links carry the post refId
    Given this is the first post of 2026
    When "phil@test.com" sends a post with body "hello, world"
    Then the Like link subject is "Fm Like ❤️:261"
    And the Comment link subject is "Fm Comment 💬:261"

  Scenario: The host receives a copy of the new post notification
    When "phil@test.com" sends a post with body "hello, world"
    Then friendlymail sends a new post notification to "phil@test.com"

  Scenario: Subject preview is truncated after 20 characters
    When "phil@test.com" sends a post with body "this is a very long post that keeps going"
    Then the subject is 'New post: "this is a very long ..."'

  Scenario: X-friendlymail metadata is Quoted-Printable-encoded json with postData
    When "phil@test.com" sends a post with body "hello, world"
    Then the notification X-friendlymail header is a Quoted-Printable-encoded json string
    And the decoded json has messageType "new_post_notification"
    And the decoded json has postData with refId "261", author "phil@test.com", content "hello, world" and type "text"

  Scenario: Followers without a friendlymail account are notified
    Given "dave@test.com" has no friendlymail user account
    And "dave@test.com" is a follower of "phil@test.com"
    When "phil@test.com" sends a post with body "hello, world"
    Then friendlymail sends a new post notification to "dave@test.com"

  Scenario: Non-followers are not notified
    Given "erin@test.com" is not a follower of "phil@test.com"
    When "phil@test.com" sends a post with body "hello, world"
    Then no notification is sent to "erin@test.com"
```

```gherkin
Feature: New like notification
  Background:
    Given the host is "phil@test.com" with display name "Phil L"
    And a friendlymail user exists for "phil@test.com"
    And "kath@test.com" with display name "Kath L" is a follower of "phil@test.com"
    And "phil@test.com" has a post with text "hello, world"

  Scenario: Host is notified when a follower likes a post
    When "kath@test.com" sends a like for the post with subject "Fm Like ❤️:261" and body "❤️"
    Then friendlymail sends a notification from "Kath L (via friendlymail) <phil@test.com>" to "Phil L <phil@test.com>"
    And the subject is "Kath L liked your post..."
    And the body contains "Kath L --> liked your post."
    And the body contains 'Phil L:\n"hello, world"'
    And the body contains 'Kath L:\n"❤️"'
    And the body contains the footer
    And the notification has X-friendlymail messageType "new_like_notification"

  Scenario: Only the host user receives the like notification
    Given "dave@test.com" is also a follower of "phil@test.com"
    When "kath@test.com" likes the post
    Then no like notification is sent to "dave@test.com"

  Scenario: The host's own like sends no notification
    When "phil@test.com" likes the post
    Then no like notification is sent

  Scenario: Like notification has an HTML part
    When "kath@test.com" likes the post
    Then the like notification is multipart/alternative with a text/plain part and a text/html part
```

```gherkin
Feature: New comment notification
  Background:
    Given the host is "phil@test.com" with display name "Phil L"
    And a friendlymail user exists for "phil@test.com"
    And "kath@test.com" with display name "Kath L" is a follower of "phil@test.com"
    And "phil@test.com" has a post with text "hello, world"

  Scenario: The post author is notified of a new comment
    When "kath@test.com" sends a comment on the post with subject "Fm Comment 💬:261" and body "hello, universe!"
    Then friendlymail sends a notification from "Kath L (via friendlymail) <phil@test.com>" to "Phil L <phil@test.com>"
    And the subject is 'New comment: "hello, universe!"'
    And the body contains "Kath L --> commented on your post:"
    And the body contains '"hello, universe!"'
    And the notification has X-friendlymail messageType "new_comment_notification"
    And the body contains a Like link with refId "262" and a Comment link with refId "261"
    And the body contains "Comment thread:"
    And the body contains 'Phil L:\n"hello, world"' followed by 'Kath L:\n"hello, universe!"'
    And the body contains the footer
    And the notification has an HTML part

  Scenario: Followers who do not follow the post are not notified of a comment
    Given "dave@test.com" is also a follower of "phil@test.com"
    And "dave@test.com" does not follow post "261"
    When "kath@test.com" comments on the post
    Then no comment notification is sent to "dave@test.com"

  Scenario: The comment subject is truncated after 20 characters
    When "kath@test.com" comments "this is a very long comment that keeps going" on the post
    Then the subject is 'New comment: "this is a very long ..."'
```

```gherkin
Feature: Followed post comment notification
  Background:
    Given the host is "phil@test.com" with display name "Phil L"
    And a friendlymail user exists for "phil@test.com"
    And "kath@test.com" with display name "Kath L" is a follower of "phil@test.com"
    And "dave@test.com" with display name "Dave K" is a follower of "phil@test.com"
    And "phil@test.com" has a post "hello, world" with refId "261"
    And "dave@test.com" has commented "nice!" on post "261" with refId "262"

  Scenario: A post follower is notified of another follower's comment
    When "kath@test.com" sends a comment on the post with subject "Fm Comment 💬:261" and body "hello, universe!"
    Then friendlymail sends a notification from "Kath L (via friendlymail) <phil@test.com>" to "Dave K <dave@test.com>"
    And the subject is 'New comment: "hello, universe!"'
    And the notification has X-friendlymail messageType "followed_post_comment_notification"
    And the body contains "Kath L --> commented on Phil L's post:"
    And the body contains '"hello, universe!"'
    And the body contains "Like ❤️: mailto:phil@test.com?subject=Fm%20Like%20❤️:263&body=❤️"
    And the body contains "Comment 💬: mailto:phil@test.com?subject=Fm%20Comment%20💬:261"
    And the body contains "Unfollow post: mailto:phil@test.com?subject=Fm&body=%24%20unfollow%20--post%20261"
    And the body contains "Comment thread:"
    And the body contains 'Phil L:\n"hello, world"' followed by 'Dave K:\n"nice!"' followed by 'Kath L:\n"hello, universe!"'
    And the body contains the footer
    And the notification has an HTML part

  Scenario: The host's comment notifies the followers of the post
    When "phil@test.com" sends a message with subject "Fm Comment 💬:261" and body "thanks!" to "phil@test.com"
    Then friendlymail sends a notification from "Phil L (via friendlymail) <phil@test.com>" to "Dave K <dave@test.com>"
    And the notification has X-friendlymail messageType "followed_post_comment_notification"
    And the body contains "Phil L --> commented on their own post:"
    And the body contains 'Phil L:\n"thanks!"'
    And no notification is sent to "phil@test.com"
    And no notification is sent to "kath@test.com"

  Scenario: The commenter is not notified of their own comment
    When "kath@test.com" comments on post "261"
    Then no notification is sent to "kath@test.com"

  Scenario: The host is notified exactly once
    When "kath@test.com" comments on post "261"
    Then friendlymail sends exactly 1 new comment notification to "phil@test.com"
    And friendlymail sends no followed post comment notification to "phil@test.com"

  Scenario: A follower who follows the post by command is notified
    Given "erin@test.com" is a follower of "phil@test.com"
    And "erin@test.com" has sent "$ follow --post 261"
    When "kath@test.com" comments on post "261"
    Then friendlymail sends a followed post comment notification to "erin@test.com"

  Scenario: Every follower of the post is notified once
    Given "erin@test.com" is a follower of "phil@test.com"
    And "erin@test.com" follows post "261"
    When "kath@test.com" comments on post "261"
    Then friendlymail sends 1 followed post comment notification to "dave@test.com"
    And friendlymail sends 1 followed post comment notification to "erin@test.com"

  Scenario: Followers who do not follow the post are not notified
    Given "erin@test.com" is a follower of "phil@test.com"
    When "kath@test.com" comments on post "261"
    Then no notification is sent to "erin@test.com"

  Scenario: A comment on a different post does not notify followers of this post
    Given "phil@test.com" has a post "lunch at noon?" with refId "263"
    When "kath@test.com" comments on post "263"
    Then no notification is sent to "dave@test.com"

  Scenario: Commenting on a comment notifies followers of the root post
    When "kath@test.com" sends a message with subject "Fm Comment 💬:262" and body "agreed" to "phil@test.com"
    Then friendlymail sends a followed post comment notification to "dave@test.com"
    And the Comment link refId is "261"

  Scenario: A comment notification invites a reply
    When "kath@test.com" comments on post "261"
    Then the notification to "dave@test.com" starts with "## Reply above this line ##"
    And it contains "If you reply, your reply is posted as a comment that this post's followers can see, unless it starts with "$", which runs a command."

  Scenario: The commenter's email address is not shown
    When "kath@test.com" comments on post "261"
    Then the notification to "dave@test.com" does not contain "kath@test.com"

  Scenario: An unfollowed post sends nothing
    Given "dave@test.com" has unfollowed post "261"
    When "kath@test.com" comments on post "261"
    Then no notification is sent to "dave@test.com"

  Scenario Outline: People who stop following the host stop receiving post comment notifications
    Given <change>
    When "kath@test.com" comments on post "261"
    Then no notification is sent to "dave@test.com"

    Examples:
      | change                                                 |
      | "dave@test.com" has unfollowed "phil@test.com"         |
      | "phil@test.com" has removed the follower "dave@test.com" |
      | "phil@test.com" has blocked "dave@test.com"            |

  Scenario Outline: Dropped comments notify no one
    When "<sender>" sends a message with subject "<subject>" and body "hello" to "phil@test.com"
    Then no notification is sent to "dave@test.com"
    And no notification is sent to "phil@test.com"

    Examples:
      | sender          | subject            |
      | erin@test.com   | Fm Comment 💬:261  |
      | kath@test.com   | Fm Comment 💬:2FFF |

  Scenario: A blocked commenter's comment is dropped
    Given "phil@test.com" has blocked "kath@test.com"
    When "kath@test.com" sends a message with subject "Fm Comment 💬:261" and body "hello" to "phil@test.com"
    Then no notification is sent to "dave@test.com"
    And no notification is sent to "phil@test.com"

  Scenario: Likes are private to the host
    Given "dave@test.com" follows post "261"
    When "kath@test.com" likes post "261"
    Then friendlymail sends a new like notification to "phil@test.com"
    And no notification is sent to "dave@test.com"

  Scenario: Followed post comment notification is multipart/alternative
    When "kath@test.com" comments on post "261"
    Then the notification to "dave@test.com" has a text/plain part and a text/html part with the same text
    And the HTML part contains the Like, Comment and Unfollow post links
    And the commenter's name is HTML-escaped in the HTML part
```

```gherkin
Feature: New follower notification
  Background:
    Given the host is "phil@test.com" with display name "Phil L"
    And a friendlymail user exists for "phil@test.com"

  Scenario: Host is notified when someone sends a follow command
    Given the followee "phil@test.com" automatically accepts follow requests
    When "kath@test.com" with display name "Kath L" sends a message with subject "Fm" and body "$ follow" to "phil@test.com"
    Then friendlymail sends a notification from "friendlymail <phil@test.com>" to "phil@test.com"
    And the subject is "friendlymail: Kath L is now following you"
    And the X-friendlymail messageType is "new_follower_notification"
    And the body contains "Kath L is now following you."
    And the body contains the footer

  Scenario: Host is notified when an invitee accepts an invitation
    Given "phil@test.com" has invited "kath@test.com"
    When "kath@test.com" with display name "Kath L" sends the invitation's follow message to "phil@test.com"
    Then friendlymail sends a new follower notification to "phil@test.com"
    And the subject is "friendlymail: Kath L is now following you"

  Scenario: No New Follower notification for invite --addfollower
    When "phil@test.com" sends "$ invite --addfollower kath@test.com" to "phil@test.com"
    Then no New Follower notification is sent to "phil@test.com"

  Scenario: New follower notification has an HTML part
    Given "kath@test.com" with display name "Kath L" has become a follower of "phil@test.com"
    Then the new follower notification is multipart/alternative with a text/plain part and a text/html part
    And the HTML part contains "Kath L"
    And the HTML part contains "is now following you"
    And the HTML part contains the footer
    And the text/plain part is unchanged

  Scenario: Follower display name is HTML-escaped
    Given "kath@test.com" with display name "Kath <b>L</b> & Co" has become a follower of "phil@test.com"
    Then the HTML part contains "Kath &lt;b&gt;L&lt;/b&gt; &amp; Co"
    And the HTML part does not contain "<b>L</b>"
```

```gherkin
Feature: New follower request and now following notifications
  Background:
    Given the host is "phil@test.com" with display name "Phil L"
    And a friendlymail user exists for "phil@test.com"

  Scenario: A non-invited follow produces a New Follower Request notification
    When "kath@test.com" with display name "Kath L" sends a message with subject "Fm" and body "$ follow" to "phil@test.com"
    Then friendlymail sends a notification from "friendlymail <phil@test.com>" to "phil@test.com"
    And the subject is "friendlymail: Kath L wants to follow you"
    And the X-friendlymail messageType is "new_follower_request_notification"
    And the body contains "Kath L <kath@test.com> has asked to follow you."
    And the body contains "Approve: mailto:phil@test.com?subject=Fm&body=%24%20follow%20--approve%20kath%40test.com"
    And the body contains "Decline: mailto:phil@test.com?subject=Fm&body=%24%20follow%20--decline%20kath%40test.com"
    And the body contains the footer

  Scenario: New Follower Request notification has an HTML part
    Given "kath@test.com" with display name "Kath <b>L</b>" has a pending follow request to "phil@test.com"
    Then the notification is multipart/alternative with a text/plain part and a text/html part
    And the HTML part contains "Kath &lt;b&gt;L&lt;/b&gt;" and "kath@test.com"
    And the HTML part contains "has asked to follow you" and the footer
    And the HTML part contains the Approve and Decline links

  Scenario: A blocked address produces no New Follower Request notification
    Given "phil@test.com" has blocked "kath@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow" to "phil@test.com"
    Then "phil@test.com" receives no New Follower Request notification
    And friendlymail sends no reply

  Scenario: A cancelled request sends the host nothing
    Given "kath@test.com" has a pending follow request to "phil@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ unfollow" to "phil@test.com"
    Then no message is sent to "phil@test.com"

  Scenario: An invited requester produces New Follower, not New Follower Request
    Given "phil@test.com" has sent "$ invite kath@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow" to "phil@test.com"
    Then "phil@test.com" receives a New Follower notification
    And "phil@test.com" receives no New Follower Request notification

  Scenario: Approval sends Now Following to the requester
    Given "kath@test.com" with display name "Kath L" has a pending follow request to "phil@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ follow --approve kath@test.com" to "phil@test.com"
    Then friendlymail sends a notification from "friendlymail <phil@test.com>" to "kath@test.com"
    And the subject is "friendlymail: Phil L accepted your follow request"
    And the X-friendlymail messageType is "now_following_notification"
    And the body contains "Phil L accepted your follow request. You are now following phil@test.com."
    And the body contains the footer

  Scenario: Now Following notification has an HTML part
    Given "phil@test.com" has approved "kath@test.com"
    Then the notification is multipart/alternative with a text/plain part and a text/html part
    And the HTML part contains "Phil L", "accepted your follow request" and the footer

  Scenario: Decline sends nothing to the requester
    Given "kath@test.com" has a pending follow request to "phil@test.com"
    When "phil@test.com" declines "kath@test.com"
    Then no notification is sent to "kath@test.com"

  Scenario: Auto-accepted follows do not send Now Following
    Given "phil@test.com" has sent "$ invite kath@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow" to "phil@test.com"
    Then no Now Following notification is sent to "kath@test.com"
```

