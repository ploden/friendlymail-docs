# Followers and Invites (invite, follow, unfollow, following posts, and follower controls: block, remove, pending list, invite revocation)

Covers the README subsections invite, invite --addfollower, follow, follow --show and unfollow, plus the follower controls (follow --pending, follow --remove, block, block --show, unblock, invite --revoke, invite --show), which are in scope for v1 and are described in "Follower controls" below. Followers can also follow individual posts to be notified of comments (`follow --post`, `follow --posts`, `unfollow --post`; see "Following a post" below). Notifications triggered by these commands (New Follower) are in [notification-messages.md](notification-messages.md).

The HTML part of each example message is stored under [html/followers-and-invites/](html/followers-and-invites/) and rendered with WebKit (desktop 900px, iPhone 390pt) under [images/followers-and-invites/](images/followers-and-invites/); regenerate both with the steps in [tools/README.md](tools/README.md). The doc links to these files and does not embed raw HTML.

## invite
The invite command is used to invite someone to follow the host user. The invite command can only be used by the host user; a non-host sender gets the reply "invite: Permission denied" and no invitation is sent. If the invite argument is missing or is not a valid email address, no invitation is sent and the host gets "invite: Fatal: a valid email address is required." Inviting someone who is already a follower still sends the invitation (the follower list does not change). Inviting a blocked address is refused (see "block" below). The host can list outstanding invitations with `$ invite --show` and withdraw one with `$ invite --revoke <address>` (see "invite --revoke and invite --show" below).

Example (the friendlymail user is attached to the host phil@test.com, and the invitation to follow is sent to kath@test.com):
```
From: Phil L <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>

$ invite kath@test.com

```

Example reply:
<!-- example:text invite-reply -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"invite"}

$ invite kath@test.com
invite: Invitation sent to kath@test.com

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/invite-reply.html](html/followers-and-invites/invite-reply.html)

| Desktop | iPhone |
|---|---|
| ![invite reply on desktop](images/followers-and-invites/invite-reply-desktop.png) | ![invite reply on iPhone](images/followers-and-invites/invite-reply-mobile.png) |

The reply to the invite command must be sent as a multipart/alternative message containing both a text/plain part and a text/html part. The HTML part must contain the same content as the plain text part (the echoed command, the "Invitation sent to ..." result line, and the footer), rendered as HTML consistent with the HTML versions of other friendlymail reply messages. A reply that contains only a text/plain part does not meet this requirement. This requirement is an instance of the general rule in [HTML Parts for All Messages](message-basics.md).

As a result of the invite command, a message is sent to the address kath@test.com. This message contains an invitation to follow the friendlymail user with host phil@test.com. Example invitation:
<!-- example:text invite-message -->
```
From: Phil L (via friendlymail) <phil@test.com>
Subject: Phil L wants you to follow them on friendlymail
To: <kath@test.com>
X-friendlymail: {"messageType":"invite"}

Phil L has invited you to follow them on friendlymail. Follow to receive their posts and photos:

Follow Phil L: mailto:phil@test.com?subject=Fm&body=%24%20follow

Phil L (phil@test.com)
hello, world
Jun 1 at 9:15 AM

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

The invitation must also be sent with an HTML part (see [HTML Parts for All Messages](message-basics.md)) containing the same text, with "Follow Phil L" as a link to the mailto above.

**Latest post preview.** So the invitee can see what they would be following, the invitation includes the host's most recent post (the post created last), shown after the follow link and before the footer, in the order author (name and address), post text, date and time:
- The preview shows the post's full text (no truncation), the date and time it was posted, and the photo if the post has one. A photo-only post shows the photo (plain text: the line "[Photo attached]") and no text; the photo is attached to the invitation. The preview has no Like and Comment links: the invitee is not a follower yet and cannot like or comment.
- Only the single latest post is shown, never older posts, comments or likes.
- The HTML part of every invitation, with or without a preview, shows the host's avatar with the host's name and address, as in a post notification: the profile pic if one is set (see [usermod](commands/usermod.md)), otherwise the host's initial.
- If the host has not created any posts, the invitation has no preview; the rest of the invitation is unchanged. Rendered example: [html/followers-and-invites/invite-message-no-posts.html](html/followers-and-invites/invite-message-no-posts.html) ([desktop](images/followers-and-invites/invite-message-no-posts-desktop.png), [iPhone](images/followers-and-invites/invite-message-no-posts-mobile.png)).
- The preview is part of the invitation sent by `$ invite` only. The "added you as a follower" message sent by `$ invite --addfollower` (below) does not include it.
- The plain text and HTML parts carry the same information (see [HTML Parts for All Messages](message-basics.md)).

**HTML part.** Source: [html/followers-and-invites/invite-message.html](html/followers-and-invites/invite-message.html)

| Desktop | iPhone |
|---|---|
| ![invitation on desktop](images/followers-and-invites/invite-message-desktop.png) | ![invitation on iPhone](images/followers-and-invites/invite-message-mobile.png) |

When the recipient of the above message opens the link and sends the message, they will be added as a follower of phil@test.com. If the recipient were to send a message containing the follow command, they would also be added as a follower of phil@test.com. See the follow command below for more details on the follow command.

After the message containing the follow command is received, the friendlymail user attached to the host phil@test.com will receive a New Follower notification message. The invitation link and a hand-typed `$ follow` produce exactly the same result.

The invite command may only be used after a friendlymail user has been attached to the host. Example reply to the invite command when a friendlymail user has not been attached to the host:
<!-- example:text invite-fatal-no-account -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"invite"}

$ invite kath@test.com
invite: Fatal: a friendlymail user account is required for this command.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/invite-fatal-no-account.html](html/followers-and-invites/invite-fatal-no-account.html)

| Desktop | iPhone |
|---|---|
| ![invite no account on desktop](images/followers-and-invites/invite-fatal-no-account-desktop.png) | ![invite no account on iPhone](images/followers-and-invites/invite-fatal-no-account-mobile.png) |

Example reply when a non-host sends the invite command:
<!-- example:text invite-permission-denied -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Kath L <kath@test.com>
X-friendlymail: {"messageType":"invite"}

$ invite dave@test.com
invite: Permission denied

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/invite-permission-denied.html](html/followers-and-invites/invite-permission-denied.html)

| Desktop | iPhone |
|---|---|
| ![invite permission denied on desktop](images/followers-and-invites/invite-permission-denied-desktop.png) | ![invite permission denied on iPhone](images/followers-and-invites/invite-permission-denied-mobile.png) |

Example reply when the invite argument is missing or invalid:
<!-- example:text invite-fatal-invalid-address -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"invite"}

$ invite not-mail
invite: Fatal: a valid email address is required.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/invite-fatal-invalid-address.html](html/followers-and-invites/invite-fatal-invalid-address.html)

| Desktop | iPhone |
|---|---|
| ![invite invalid address on desktop](images/followers-and-invites/invite-fatal-invalid-address-desktop.png) | ![invite invalid address on iPhone](images/followers-and-invites/invite-fatal-invalid-address-mobile.png) |

## invite --addfollower
The invite command with the addfollower parameter is used to add someone as a follower of the host user. This differs from the invite command in that no action is required from the invitee to start receiving friendlymail notifications. This should be used only if permission has previously been obtained from the invitee, or if you are certain the invitee will be interested in receiving your notifications.

The invite command with the addfollower parameter can only be used by the host user, and requires a friendlymail user account. A non-host sender gets "invite: Permission denied". With no account the host gets "invite: Fatal: a friendlymail user account is required for this command." The address is added to the followers immediately; adding an existing follower does not create a duplicate. No New Follower notification is sent to the host (the host initiated the change and receives the confirmation reply). The added follower is sent an informational message (messageType "invite") stating that the host has added them as a follower, with the host's address and an explanation of how to stop following (the `$ unfollow` command).

Example message and reply:
```
From: Phil L <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>

$ invite --addfollower kath@test.com

```
<!-- example:text invite-addfollower-reply -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"invite"}

$ invite --addfollower kath@test.com
invite: kath@test.com is now following you.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/invite-addfollower-reply.html](html/followers-and-invites/invite-addfollower-reply.html)

| Desktop | iPhone |
|---|---|
| ![invite --addfollower reply on desktop](images/followers-and-invites/invite-addfollower-reply-desktop.png) | ![invite --addfollower reply on iPhone](images/followers-and-invites/invite-addfollower-reply-mobile.png) |

Example informational message sent to the added follower (From the host, To the follower; messageType "invite"; sent with an HTML part containing the same text, with the unfollow instruction as a link):
<!-- example:text invite-addfollower-follower-message -->
```
From: Phil L (via friendlymail) <phil@test.com>
Subject: Phil L has added you as a follower on friendlymail
To: <kath@test.com>
X-friendlymail: {"messageType":"invite"}

Phil L has added you as a follower on friendlymail. You will now receive their posts and photos at kath@test.com. No action is needed.

To stop following, send a message with the subject Fm and the body $ unfollow to phil@test.com:

Unfollow Phil L: mailto:phil@test.com?subject=Fm&body=%24%20unfollow

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/invite-addfollower-follower-message.html](html/followers-and-invites/invite-addfollower-follower-message.html)

| Desktop | iPhone |
|---|---|
| ![added-follower message on desktop](images/followers-and-invites/invite-addfollower-follower-message-desktop.png) | ![added-follower message on iPhone](images/followers-and-invites/invite-addfollower-follower-message-mobile.png) |

Example reply when a non-host uses --addfollower:
<!-- example:text invite-addfollower-permission-denied -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Kath L <kath@test.com>
X-friendlymail: {"messageType":"invite"}

$ invite --addfollower dave@test.com
invite: Permission denied

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/invite-addfollower-permission-denied.html](html/followers-and-invites/invite-addfollower-permission-denied.html)

| Desktop | iPhone |
|---|---|
| ![invite --addfollower permission denied on desktop](images/followers-and-invites/invite-addfollower-permission-denied-desktop.png) | ![invite --addfollower permission denied on iPhone](images/followers-and-invites/invite-addfollower-permission-denied-mobile.png) |

Example reply when no friendlymail user account exists:
<!-- example:text invite-addfollower-fatal-no-account -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"invite"}

$ invite --addfollower kath@test.com
invite: Fatal: a friendlymail user account is required for this command.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/invite-addfollower-fatal-no-account.html](html/followers-and-invites/invite-addfollower-fatal-no-account.html)

| Desktop | iPhone |
|---|---|
| ![invite --addfollower no account on desktop](images/followers-and-invites/invite-addfollower-fatal-no-account-desktop.png) | ![invite --addfollower no account on iPhone](images/followers-and-invites/invite-addfollower-fatal-no-account-mobile.png) |

## follow
The follow command is used to follow a friendlymail user. The command is sent to the host attached to the friendlymail user that is the intended followee. A friendlymail user account is not required to issue the follow command to a friendlymail host. The bare `$ follow` takes no arguments. (`$ follow <address>`, `$ follow --approve <address>` and `$ follow --decline <address>` are host-only forms described below.)

Example message containing the follow command. In this example, the friendlymail host is phil@test.com.
```
From: Kath L <kath@test.com>
Subject: Fm
To: Phil L <phil@test.com>

$ follow

```

The response depends on whether the host user has sent an invite to the requester's address:
- **Invited**: if the host user has sent an invite to the requester's email address, the follow request is accepted automatically. The requester becomes a follower, receives the "You are now following" reply, and the host receives a New Follower notification.
- **Not invited**: otherwise the request is pending. The requester receives the "A follow request has been sent" reply, and the host receives a New Follower Request notification. The requester does not become a follower until the host approves the request (see `follow --approve` below).

"Has sent an invite" means: the host's mailbox contains a `$ invite <address>` or `$ invite --addfollower <address>` command from the host that friendlymail processed successfully (that is, a user account existed). It is derived from the mailbox on every run, like the welcome message check, so it persists across restarts. Address comparison is case-insensitive. An invite that failed (no account, invalid address, sent by a non-host) does not count. An invite also stops counting when the host later revokes it (`$ invite --revoke <address>`), removes that follower (`$ follow --remove <address>`) or blocks that address (`$ block <address>`); a later invite for the address counts again.

Edge rules:
- A follow from someone who is already a follower gets the "You are now following" reply and nothing else (no second New Follower notification).
- A second follow while a request is still pending gets the same "A follow request has been sent" reply, and the host is not notified again.
- A request that the host declined is no longer pending; a later follow from that address creates a new request.
- A follow addressed to a host that has no friendlymail user account gets no reply. The host following themself (bare `$ follow` from the host address) is ignored.
- A non-host sender who adds an address argument (`$ follow <address>`) gets "follow: Permission denied".
- A follow from a blocked address gets no reply, creates no request and sends no notification (see "block" below).

Reply when the requester was invited (auto-accepted):
<!-- example:text follow-accepted -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Kath L <kath@test.com>
X-friendlymail: {"messageType":"follow_response"}

$ follow
follow: You are now following phil@test.com.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/follow-accepted.html](html/followers-and-invites/follow-accepted.html)

| Desktop | iPhone |
|---|---|
| ![follow accepted on desktop](images/followers-and-invites/follow-accepted-desktop.png) | ![follow accepted on iPhone](images/followers-and-invites/follow-accepted-mobile.png) |

Reply when the requester was not invited (request pending approval):
<!-- example:text follow-pending -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Kath L <kath@test.com>
X-friendlymail: {"messageType":"follow_response"}

$ follow
follow: A follow request has been sent to phil@test.com.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/follow-pending.html](html/followers-and-invites/follow-pending.html)

| Desktop | iPhone |
|---|---|
| ![follow pending on desktop](images/followers-and-invites/follow-pending-desktop.png) | ![follow pending on iPhone](images/followers-and-invites/follow-pending-mobile.png) |

The follow reply ("follow: You are now following ..."), the pending reply ("follow: A follow request has been sent ...") and the follow permission denied reply ("follow: Permission denied") must each be sent with an HTML part, per [HTML Parts for All Messages](message-basics.md). The HTML part must contain the echoed command, the result line and the footer, with the same text as the plain text part.

Example reply when a non-host sender uses the argument form:
<!-- example:text follow-permission-denied -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Kath L <kath@test.com>
X-friendlymail: {"messageType":"follow_response"}

$ follow dave@test.com
follow: Permission denied

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/follow-permission-denied.html](html/followers-and-invites/follow-permission-denied.html)

| Desktop | iPhone |
|---|---|
| ![follow permission denied on desktop](images/followers-and-invites/follow-permission-denied-desktop.png) | ![follow permission denied on iPhone](images/followers-and-invites/follow-permission-denied-mobile.png) |

### follow --approve and follow --decline (host only)
The host approves or declines a pending follow request with `$ follow --approve <address>` or `$ follow --decline <address>`. Both are host-only; a non-host gets "follow: Permission denied". They require a friendlymail user account (otherwise the standard account-required fatal).
- **Approve**: the address becomes a follower of the host. The host gets the reply "follow: <address> is now following you." The requester gets a Now Following notification (see [notification-messages.md](notification-messages.md)). The host is not sent a New Follower notification (the reply is the confirmation).
- **Decline**: the request is removed. The host gets the reply "follow: Follow request from <address> declined." The requester is not notified (a decline is silent, to avoid confrontation and spam).
- If there is no pending request from that address, the host gets "follow: Fatal: no pending follow request from <address>." (This also covers an address that is already a follower or one that already was approved/declined.)
- A missing or invalid address gets "follow: Fatal: a valid email address is required."
- A request is pending if a follow request from that address was received and no later approve, decline, `follow --remove` or `block` for it exists in the mailbox, no later bare `$ unfollow` from that address exists (the requester cancelled it), and the address is not already a follower. Like the invited check, this is derived from the mailbox.

Examples (host is phil@test.com):
```
From: Phil L <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>

$ follow --approve kath@test.com

```
<!-- example:text follow-approve -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"follow_response"}

$ follow --approve kath@test.com
follow: kath@test.com is now following you.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/follow-approve.html](html/followers-and-invites/follow-approve.html)

| Desktop | iPhone |
|---|---|
| ![follow --approve on desktop](images/followers-and-invites/follow-approve-desktop.png) | ![follow --approve on iPhone](images/followers-and-invites/follow-approve-mobile.png) |
<!-- example:text follow-decline -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"follow_response"}

$ follow --decline kath@test.com
follow: Follow request from kath@test.com declined.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/follow-decline.html](html/followers-and-invites/follow-decline.html)

| Desktop | iPhone |
|---|---|
| ![follow --decline on desktop](images/followers-and-invites/follow-decline-desktop.png) | ![follow --decline on iPhone](images/followers-and-invites/follow-decline-mobile.png) |

Example reply when there is no pending request from that address:
<!-- example:text follow-approve-no-pending -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"follow_response"}

$ follow --approve dave@test.com
follow: Fatal: no pending follow request from dave@test.com.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/follow-approve-no-pending.html](html/followers-and-invites/follow-approve-no-pending.html)

| Desktop | iPhone |
|---|---|
| ![follow --approve no pending request on desktop](images/followers-and-invites/follow-approve-no-pending-desktop.png) | ![follow --approve no pending request on iPhone](images/followers-and-invites/follow-approve-no-pending-mobile.png) |

Example reply when a non-host uses --approve or --decline:
<!-- example:text follow-approve-permission-denied -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Kath L <kath@test.com>
X-friendlymail: {"messageType":"follow_response"}

$ follow --approve kath@test.com
follow: Permission denied

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/follow-approve-permission-denied.html](html/followers-and-invites/follow-approve-permission-denied.html)

| Desktop | iPhone |
|---|---|
| ![follow --approve permission denied on desktop](images/followers-and-invites/follow-approve-permission-denied-desktop.png) | ![follow --approve permission denied on iPhone](images/followers-and-invites/follow-approve-permission-denied-mobile.png) |

Example reply when the address is missing or invalid:
<!-- example:text follow-approve-fatal-invalid-address -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"follow_response"}

$ follow --approve
follow: Fatal: a valid email address is required.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/follow-approve-fatal-invalid-address.html](html/followers-and-invites/follow-approve-fatal-invalid-address.html)

| Desktop | iPhone |
|---|---|
| ![follow --approve invalid address on desktop](images/followers-and-invites/follow-approve-fatal-invalid-address-desktop.png) | ![follow --approve invalid address on iPhone](images/followers-and-invites/follow-approve-fatal-invalid-address-mobile.png) |

### follow <address> (host only): the host follows another friendlymail user
When the host sends `$ follow <address>` to their own host address, friendlymail sends a follow request to that address, on behalf of the host. The outgoing request is an ordinary follow command: friendlymail sends it From the host address To `<address>` with subject "Fm" and body `$ follow`. It carries no X-friendlymail header, so the remote friendlymail host processes it exactly like a follow from any other sender (auto-accept if the remote host has invited this host's address, otherwise a pending request the remote host must approve). The host gets the reply "follow: A follow request has been sent to <address>." (messageType "follow_response").

The host is recorded as following `<address>` when friendlymail receives, from `<address>`, a message with X-friendlymail messageType "follow_response" whose body says "You are now following" the remote host (the remote host auto-accepted) or messageType "now_following_notification" (the remote host approved). This is derived from the mailbox. Declines are silent, so the host just keeps waiting.
- A missing or invalid address gets "follow: Fatal: a valid email address is required."
- The host's own address gets "follow: Fatal: you cannot follow yourself."
- Without a user account the host gets the standard account-required fatal.
- A non-host sender using `$ follow <address>` gets "follow: Permission denied".

Example:
```
From: Phil L <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>

$ follow kath@test.com

```
Reply to the host:
<!-- example:text follow-address-reply -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"follow_response"}

$ follow kath@test.com
follow: A follow request has been sent to kath@test.com.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/follow-address-reply.html](html/followers-and-invites/follow-address-reply.html)

| Desktop | iPhone |
|---|---|
| ![follow address reply on desktop](images/followers-and-invites/follow-address-reply-desktop.png) | ![follow address reply on iPhone](images/followers-and-invites/follow-address-reply-mobile.png) |

Example reply when the host uses their own address:
<!-- example:text follow-address-fatal-self -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"follow_response"}

$ follow phil@test.com
follow: Fatal: you cannot follow yourself.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/follow-address-fatal-self.html](html/followers-and-invites/follow-address-fatal-self.html)

| Desktop | iPhone |
|---|---|
| ![follow own address on desktop](images/followers-and-invites/follow-address-fatal-self-desktop.png) | ![follow own address on iPhone](images/followers-and-invites/follow-address-fatal-self-mobile.png) |

Example reply when the address is invalid:
<!-- example:text follow-address-fatal-invalid-address -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"follow_response"}

$ follow not-mail
follow: Fatal: a valid email address is required.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/follow-address-fatal-invalid-address.html](html/followers-and-invites/follow-address-fatal-invalid-address.html)

| Desktop | iPhone |
|---|---|
| ![follow invalid address on desktop](images/followers-and-invites/follow-address-fatal-invalid-address-desktop.png) | ![follow invalid address on iPhone](images/followers-and-invites/follow-address-fatal-invalid-address-mobile.png) |
Message sent to the remote host:
```
From: Phil L <phil@test.com>
Subject: Fm
To: kath@test.com

$ follow

```

## follow --show
The follow command with the --show parameter is used to list the followers of the host user. The command may be sent by the host or by any follower of the host; the reply goes to the sender. If the command is sent by a non-host, non-follower user, then friendlymail will reply with "follow: Permission denied". With one follower the heading is "<Name> has 1 follower:"; otherwise "<Name> has N followers:" (including "has 0 followers:" with an empty list). Each follower is listed as `N. <display name> <address>`, in the order they became followers. A follower removed by the host (`follow --remove`) or blocked is no longer listed. The display name is the name from the follower's last message, or, if unknown, a name derived from the address.

Example (the friendlymail host is phil@test.com):
```
From: Kath L <kath@test.com>
Subject: Fm
To: Phil L <phil@test.com>

$ follow --show

```

Reply where Kath L is following Phil L, so friendlymail replies with a list of Phil L's followers:
<!-- example:text follow-show -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Kath L <kath@test.com>
X-friendlymail: {"messageType":"follow_response"}

$ follow --show
Phil L has 1 follower:
1. Kath L          <kath@test.com>

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/follow-show.html](html/followers-and-invites/follow-show.html)

| Desktop | iPhone |
|---|---|
| ![follow --show on desktop](images/followers-and-invites/follow-show-desktop.png) | ![follow --show on iPhone](images/followers-and-invites/follow-show-mobile.png) |

Reply where Kath L is not following Phil L, so friendlymail replies with permission denied:
<!-- example:text follow-show-permission-denied -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Kath L <kath@test.com>
X-friendlymail: {"messageType":"follow_response"}

$ follow --show
follow: Permission denied

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

The permission denied reply must be sent with an HTML part containing the same text, per [HTML Parts for All Messages](message-basics.md).

**HTML part.** Source: [html/followers-and-invites/follow-show-permission-denied.html](html/followers-and-invites/follow-show-permission-denied.html)

| Desktop | iPhone |
|---|---|
| ![follow --show permission denied on desktop](images/followers-and-invites/follow-show-permission-denied-desktop.png) | ![follow --show permission denied on iPhone](images/followers-and-invites/follow-show-permission-denied-mobile.png) |

## unfollow
The unfollow command is used to unfollow a friendlymail user. It takes no arguments. A friendlymail user account is not required to issue the unfollow command to a friendlymail host. The sender is removed from the host's followers and stops receiving notifications, including notifications of comments on posts the sender followed (see "Following a post" below; the sender's post follows end). `$ unfollow --post <postId>` is a different, flag form that unfollows one post only. If the sender has a pending follow request instead, `$ unfollow` cancels it: the request is withdrawn silently (the host is not notified and the request no longer appears in `follow --pending`; a later `follow --approve` for that address gets the "no pending follow request" fatal). The reply is the same in every case.

Example (the friendlymail host is phil@test.com):
```
From: Kath L <kath@test.com>
Subject: Fm
To: Phil L <phil@test.com>

$ unfollow

```

Reply. This reply will be sent regardless of whether the sender is currently following the host user.
<!-- example:text unfollow -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Kath L <kath@test.com>
X-friendlymail: {"messageType":"unfollow_response"}

$ unfollow
unfollow: You are no longer following phil@test.com.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/unfollow.html](html/followers-and-invites/unfollow.html)

| Desktop | iPhone |
|---|---|
| ![unfollow on desktop](images/followers-and-invites/unfollow-desktop.png) | ![unfollow on iPhone](images/followers-and-invites/unfollow-mobile.png) |

Any sender may send a bare `$ unfollow`. The form `$ unfollow <address>` is host-only: when the host sends `$ unfollow <address>` to their own host address, the host stops following that remote user. friendlymail sends an ordinary `$ unfollow` command From the host address To `<address>` (subject "Fm", no X-friendlymail header) so the remote host removes the host from its followers (the remote host replies "You are no longer following ..." as for any unfollow), and replies to the host "unfollow: You are no longer following <address>." (messageType "unfollow_response"). The reply is sent regardless of whether the host was following that address. A missing or invalid address gets "unfollow: Fatal: a valid email address is required.", and without a user account the host gets the standard account-required fatal. A non-host sender who uses the argument form is not permitted and friendlymail replies with permission denied. Example of the permission denied reply:
<!-- example:text unfollow-permission-denied -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Kath L <kath@test.com>
X-friendlymail: {"messageType":"unfollow_response"}

$ unfollow dave@test.com
unfollow: Permission denied

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/unfollow-permission-denied.html](html/followers-and-invites/unfollow-permission-denied.html)

| Desktop | iPhone |
|---|---|
| ![unfollow permission denied on desktop](images/followers-and-invites/unfollow-permission-denied-desktop.png) | ![unfollow permission denied on iPhone](images/followers-and-invites/unfollow-permission-denied-mobile.png) |

The unfollow permission denied reply must include an HTML part, per [HTML Parts for All Messages](message-basics.md).

Example reply to the host for `$ unfollow kath@test.com`:
<!-- example:text unfollow-address-reply -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"unfollow_response"}

$ unfollow kath@test.com
unfollow: You are no longer following kath@test.com.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/unfollow-address-reply.html](html/followers-and-invites/unfollow-address-reply.html)

| Desktop | iPhone |
|---|---|
| ![unfollow address reply on desktop](images/followers-and-invites/unfollow-address-reply-desktop.png) | ![unfollow address reply on iPhone](images/followers-and-invites/unfollow-address-reply-mobile.png) |

Example reply when the host's address argument is invalid:
<!-- example:text unfollow-address-fatal-invalid-address -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"unfollow_response"}

$ unfollow not-mail
unfollow: Fatal: a valid email address is required.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/unfollow-address-fatal-invalid-address.html](html/followers-and-invites/unfollow-address-fatal-invalid-address.html)

| Desktop | iPhone |
|---|---|
| ![unfollow invalid address on desktop](images/followers-and-invites/unfollow-address-fatal-invalid-address-desktop.png) | ![unfollow invalid address on iPhone](images/followers-and-invites/unfollow-address-fatal-invalid-address-mobile.png) |

## Following a post
A follower of the host can follow an individual post to be notified of the comments that other followers and the host make on it. (Who sees what is stated in [Visibility model](message-basics.md#visibility-model-who-sees-what); the notification is in [notification-messages.md](notification-messages.md#followed-post-comment-notification).) A follower follows a post in two ways: automatically, by commenting on it (see [create-messages.md](create-messages.md#create-comment-message)), or with the command `$ follow --post <postId>`. The post ID is the post's refId (see [create-messages.md](create-messages.md)), the same ID that appears at the end of the subject in the Like and Comment links of the post's notifications (for example "Fm Comment 💬:261"). There is no separate Follow post link in the post notification; a follower who wants to follow without commenting copies the ID from there.

**Syntax.** `$ follow --post <postId>` follows a post, `$ unfollow --post <postId>` stops following it, and `$ follow --posts` lists the posts the sender follows. The `--post` flag is used because `$ follow <address>` already exists and is host-only: a bare word after `follow` is an address, and a post ID such as `261` or `26C8` could be mistaken for one (or for a bad address). A flag cannot be confused with an address, follows the style of `--show`, `--pending` and `--approve`, and keeps `$ follow` (follow the host) and `$ unfollow` (unfollow the host) unchanged. `$ unfollow --post <postId>` is not the host-only `unfollow <address>` form, so it is not denied to followers.

Rules for `$ follow --post <postId>`, checked in this order:
- A sender who is not a follower of the host (including a pending requester and a removed follower) gets "follow: Permission denied" and nothing is stored. A blocked address gets no reply at all, as for every command (see "block"). A host with no friendlymail user account gets no reply, as for `$ follow`.
- The host gets "follow: Fatal: the host receives every comment on their own posts." (The host cannot follow their own post and does not need to.)
- A missing post ID gets "follow: Fatal: a post ID is required. To list the posts you follow, use $ follow --posts."
- A post ID that is malformed or matches no existing post or comment gets "follow: Fatal: no post with ID <postId>." Unlike a like or comment with an unknown ID, which is dropped silently, a command always gets a reply. The reply is the same for a malformed and an unknown ID.
- Otherwise the sender follows the post and gets `follow: You are now following post <refId>: "<post preview>"`, where the preview is at most the first 20 characters of the post followed by "..." when truncated. The ID is matched case-insensitively and shown in upper case. If the ID is a comment's refId, the sender follows that comment's post (the root post of the thread) and the reply names the post. Following a post the sender already follows (including by having commented on it) gets the same reply and changes nothing.
- Following a post does not notify the host or anyone else.

Example (host phil@test.com, follower Kath L; post 261 is "hello, world"):
```
From: Kath L <kath@test.com>
Subject: Fm
To: Phil L <phil@test.com>

$ follow --post 261

```
Reply:
<!-- example:text follow-post-reply -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Kath L <kath@test.com>
X-friendlymail: {"messageType":"follow_response"}

$ follow --post 261
follow: You are now following post 261: "hello, world"

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/follow-post-reply.html](html/followers-and-invites/follow-post-reply.html)

| Desktop | iPhone |
|---|---|
| ![follow --post on desktop](images/followers-and-invites/follow-post-reply-desktop.png) | ![follow --post on iPhone](images/followers-and-invites/follow-post-reply-mobile.png) |

Reply when the post ID is unknown or malformed (`$ follow --post 2FFF`):
<!-- example:text follow-post-fatal-unknown -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Kath L <kath@test.com>
X-friendlymail: {"messageType":"follow_response"}

$ follow --post 2FFF
follow: Fatal: no post with ID 2FFF.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/follow-post-fatal-unknown.html](html/followers-and-invites/follow-post-fatal-unknown.html)

| Desktop | iPhone |
|---|---|
| ![follow --post unknown ID on desktop](images/followers-and-invites/follow-post-fatal-unknown-desktop.png) | ![follow --post unknown ID on iPhone](images/followers-and-invites/follow-post-fatal-unknown-mobile.png) |

Reply when the post ID is missing (`$ follow --post`):
<!-- example:text follow-post-fatal-missing -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Kath L <kath@test.com>
X-friendlymail: {"messageType":"follow_response"}

$ follow --post
follow: Fatal: a post ID is required. To list the posts you follow, use $ follow --posts.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/follow-post-fatal-missing.html](html/followers-and-invites/follow-post-fatal-missing.html)

| Desktop | iPhone |
|---|---|
| ![follow --post missing ID on desktop](images/followers-and-invites/follow-post-fatal-missing-desktop.png) | ![follow --post missing ID on iPhone](images/followers-and-invites/follow-post-fatal-missing-mobile.png) |

Reply when the host sends `$ follow --post 261`:
<!-- example:text follow-post-fatal-host -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"follow_response"}

$ follow --post 261
follow: Fatal: the host receives every comment on their own posts.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/follow-post-fatal-host.html](html/followers-and-invites/follow-post-fatal-host.html)

| Desktop | iPhone |
|---|---|
| ![follow --post by the host on desktop](images/followers-and-invites/follow-post-fatal-host-desktop.png) | ![follow --post by the host on iPhone](images/followers-and-invites/follow-post-fatal-host-mobile.png) |

Reply when the sender is not a follower:
<!-- example:text follow-post-permission-denied -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Dave K <dave@test.com>
X-friendlymail: {"messageType":"follow_response"}

$ follow --post 261
follow: Permission denied

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/follow-post-permission-denied.html](html/followers-and-invites/follow-post-permission-denied.html)

| Desktop | iPhone |
|---|---|
| ![follow --post permission denied on desktop](images/followers-and-invites/follow-post-permission-denied-desktop.png) | ![follow --post permission denied on iPhone](images/followers-and-invites/follow-post-permission-denied-mobile.png) |

### follow --posts
`$ follow --posts` lists the posts the sender follows, in the order the posts were created. It may be used by followers of the host; a non-follower gets "follow: Permission denied" and the host gets the same fatal as `follow --post` ("follow: Fatal: the host receives every comment on their own posts."). The heading is "You are following 1 post by <Host name>:" or "You are following N posts by <Host name>:" (including "You are following 0 posts by <Host name>:" with an empty list). Each entry is `N. <refId> "<post preview>"` followed by an Unfollow link whose body is `$ unfollow --post <refId>`. Posts followed automatically by commenting are listed like any other.

Example reply (Kath L follows post 261, which she commented on, and post 263):
<!-- example:text follow-posts-list -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Kath L <kath@test.com>
X-friendlymail: {"messageType":"follow_response"}

$ follow --posts
You are following 2 posts by Phil L:
1. 261  "hello, world"
   Unfollow: mailto:phil@test.com?subject=Fm&body=%24%20unfollow%20--post%20261
2. 263  "lunch at noon?"
   Unfollow: mailto:phil@test.com?subject=Fm&body=%24%20unfollow%20--post%20263

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/follow-posts-list.html](html/followers-and-invites/follow-posts-list.html)

| Desktop | iPhone |
|---|---|
| ![follow --posts on desktop](images/followers-and-invites/follow-posts-list-desktop.png) | ![follow --posts on iPhone](images/followers-and-invites/follow-posts-list-mobile.png) |

Permission denied reply for `$ follow --posts` from a non-follower:
<!-- example:text follow-posts-permission-denied -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Dave K <dave@test.com>
X-friendlymail: {"messageType":"follow_response"}

$ follow --posts
follow: Permission denied

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/follow-posts-permission-denied.html](html/followers-and-invites/follow-posts-permission-denied.html)

| Desktop | iPhone |
|---|---|
| ![follow --posts permission denied on desktop](images/followers-and-invites/follow-posts-permission-denied-desktop.png) | ![follow --posts permission denied on iPhone](images/followers-and-invites/follow-posts-permission-denied-mobile.png) |

### unfollow --post
`$ unfollow --post <postId>` stops following a post. The sender stops receiving comment notifications for that post (the host still receives them). The sender remains a follower of the host, and nothing is sent to the host. Rules, checked in this order:
- A non-follower gets "unfollow: Permission denied" (so that post IDs are not revealed to people who cannot see the posts). The host gets "unfollow: Fatal: the host receives every comment on their own posts." (The host's `$ unfollow <address>` form is a different command.)
- A missing post ID gets "unfollow: Fatal: a post ID is required."; a malformed or unknown ID gets "unfollow: Fatal: no post with ID <postId>."
- Otherwise the reply is "unfollow: You are no longer following post <refId>." It is sent whether or not the sender was following that post (as with `$ unfollow`). A comment ID is resolved to its post, as for `follow --post`.
- Unfollowing a post does not prevent a later auto-follow: if the sender comments on the post again, they follow it again.

Bare `$ unfollow` (unfollow the host) also ends every post follow the sender has, because the sender is no longer a follower. Post follows are also ended when the host removes the follower (`follow --remove`) or blocks the address. They are not restored if the sender follows the host again: the follower starts with no followed posts.

Example reply (`$ unfollow --post 261` from Kath L):
<!-- example:text unfollow-post-reply -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Kath L <kath@test.com>
X-friendlymail: {"messageType":"unfollow_response"}

$ unfollow --post 261
unfollow: You are no longer following post 261.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/unfollow-post-reply.html](html/followers-and-invites/unfollow-post-reply.html)

| Desktop | iPhone |
|---|---|
| ![unfollow --post on desktop](images/followers-and-invites/unfollow-post-reply-desktop.png) | ![unfollow --post on iPhone](images/followers-and-invites/unfollow-post-reply-mobile.png) |

Reply when the post ID is unknown (`$ unfollow --post 2FFF`):
<!-- example:text unfollow-post-fatal-unknown -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Kath L <kath@test.com>
X-friendlymail: {"messageType":"unfollow_response"}

$ unfollow --post 2FFF
unfollow: Fatal: no post with ID 2FFF.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/unfollow-post-fatal-unknown.html](html/followers-and-invites/unfollow-post-fatal-unknown.html)

| Desktop | iPhone |
|---|---|
| ![unfollow --post unknown ID on desktop](images/followers-and-invites/unfollow-post-fatal-unknown-desktop.png) | ![unfollow --post unknown ID on iPhone](images/followers-and-invites/unfollow-post-fatal-unknown-mobile.png) |

Reply when the sender is not a follower:
<!-- example:text unfollow-post-permission-denied -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Dave K <dave@test.com>
X-friendlymail: {"messageType":"unfollow_response"}

$ unfollow --post 261
unfollow: Permission denied

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/unfollow-post-permission-denied.html](html/followers-and-invites/unfollow-post-permission-denied.html)

| Desktop | iPhone |
|---|---|
| ![unfollow --post permission denied on desktop](images/followers-and-invites/unfollow-post-permission-denied-desktop.png) | ![unfollow --post permission denied on iPhone](images/followers-and-invites/unfollow-post-permission-denied-mobile.png) |

All of these replies are sent From `friendlymail <host address>` To the sender, echo the command, end with the footer, have an HTML part (see [HTML Parts for All Messages](message-basics.md)) and carry messageType "follow_response" or "unfollow_response". None of this is implemented yet.

## Follower controls (host only)
The host controls who follows them and who may contact them with these host-only commands. They follow the conventions of the existing commands: shell-style `$` commands with `--flags`, a "<command>: Permission denied" reply for a non-host (checked before anything else), "<command>: Fatal: a friendlymail user account is required for this command." when there is no user account, and "<command>: Fatal: a valid email address is required." for a missing or invalid address. Address matching is case-insensitive. Every reply is sent From `friendlymail <host address>` To the host (display name when known), echoes the command, ends with the footer, and has an HTML part (see [HTML Parts for All Messages](message-basics.md)); the examples below show host phil@test.com. None of these commands (nor the inbound block rules, nor cancelling a pending request with `$ unfollow`) is implemented yet; `block_response` is a new message type.

| Command | Purpose | messageType |
|---|---|---|
| `$ follow --pending` | List pending follow requests, with Approve and Decline links | follow_response |
| `$ follow --remove <address>` | Remove an existing follower | follow_response |
| `$ block <address>` | Block an address | block_response |
| `$ unblock <address>` | Unblock an address | block_response |
| `$ block --show` | List blocked addresses | block_response |
| `$ invite --revoke <address>` | Revoke an outstanding invitation | invite |
| `$ invite --show` | List outstanding invitations | invite |

Naming: the flags are siblings of the existing `follow --show`, `follow --approve` and `follow --decline` (all managing the host's followers) and of `invite --addfollower` (managing invitations). `unfollow <address>` is not reused for removal because it already means "the host stops following a remote user". `block` and `unblock` are new top-level commands because blocking is about an address, not only a follower. The permission rules differ from `follow --show`: only the host may use these commands (a follower may not list pending requests, blocked addresses or invitations).

### follow --pending
`$ follow --pending` lists the follow requests waiting for the host's decision, in the order they were received. The heading is "<Name> has 1 pending follow request:" or "<Name> has N pending follow requests:" (including "has 0 pending follow requests:" with an empty list). Each request is listed as `N. <display name> <address>` followed by an Approve and a Decline link (the same mailto links as the New Follower Request notification). The pending definition is the one under `follow --approve` above, so approved, declined, removed, blocked and cancelled requests are not listed.

Example reply:
<!-- example:text follow-pending-list -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"follow_response"}

$ follow --pending
Phil L has 1 pending follow request:
1. Kath L          <kath@test.com>
   Approve: mailto:phil@test.com?subject=Fm&body=%24%20follow%20--approve%20kath%40test.com
   Decline: mailto:phil@test.com?subject=Fm&body=%24%20follow%20--decline%20kath%40test.com

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/follow-pending-list.html](html/followers-and-invites/follow-pending-list.html)

| Desktop | iPhone |
|---|---|
| ![follow --pending on desktop](images/followers-and-invites/follow-pending-list-desktop.png) | ![follow --pending on iPhone](images/followers-and-invites/follow-pending-list-mobile.png) |

In the HTML part the Approve and Decline links are buttons. A non-host gets "follow: Permission denied".

### follow --remove
`$ follow --remove <address>` removes an existing follower. The address stops being a follower and stops receiving notifications from the host. The removed follower is not notified (silent, like a decline, to avoid confrontation). They may send `$ follow` again; removal also withdraws any invitation to that address (so a hand-typed or link follow is not auto-accepted) and the new request becomes a pending request the host can approve, decline or block. If the host does not want to be asked again, they use `block`. Rules:
- If the address is not a follower the host gets "follow: Fatal: <address> is not a follower." (also for a pending requester: use `follow --decline`).
- A missing or invalid address gets the valid-address fatal; a non-host gets "follow: Permission denied"; without a user account the account-required fatal.

Example reply:
<!-- example:text follow-remove-reply -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"follow_response"}

$ follow --remove kath@test.com
follow: kath@test.com is no longer following you.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/follow-remove-reply.html](html/followers-and-invites/follow-remove-reply.html)

| Desktop | iPhone |
|---|---|
| ![follow --remove on desktop](images/followers-and-invites/follow-remove-reply-desktop.png) | ![follow --remove on iPhone](images/followers-and-invites/follow-remove-reply-mobile.png) |

Example reply when the address is not a follower:
<!-- example:text follow-remove-fatal-not-follower -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"follow_response"}

$ follow --remove dave@test.com
follow: Fatal: dave@test.com is not a follower.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/follow-remove-fatal-not-follower.html](html/followers-and-invites/follow-remove-fatal-not-follower.html)

| Desktop | iPhone |
|---|---|
| ![follow --remove not a follower on desktop](images/followers-and-invites/follow-remove-fatal-not-follower-desktop.png) | ![follow --remove not a follower on iPhone](images/followers-and-invites/follow-remove-fatal-not-follower-mobile.png) |

Example reply when a non-host uses --remove:
<!-- example:text follow-remove-permission-denied -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Kath L <kath@test.com>
X-friendlymail: {"messageType":"follow_response"}

$ follow --remove kath@test.com
follow: Permission denied

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/follow-remove-permission-denied.html](html/followers-and-invites/follow-remove-permission-denied.html)

| Desktop | iPhone |
|---|---|
| ![follow --remove permission denied on desktop](images/followers-and-invites/follow-remove-permission-denied-desktop.png) | ![follow --remove permission denied on iPhone](images/followers-and-invites/follow-remove-permission-denied-mobile.png) |

### block, unblock and block --show
`$ block <address>` blocks an address. Effects, all at once:
- If the address is a follower it is removed (as with `follow --remove`), without notifying them.
- Any pending follow request from it is dropped, and any outstanding invitation to it is revoked.
- From then on every friendlymail message received from the address is ignored: no reply (including to help, follow, unfollow and follow --show), no pending request, no New Follower Request notification, and likes and comments from it are dropped (no notification to the host). The blocked sender gets no message at all, so they cannot tell they are blocked and cannot use friendlymail replies to harass the host.
- Blocking is inbound only. The host's own commands still work (for example `$ follow <address>` to follow that address as a remote user), except that `$ invite` and `$ invite --addfollower` to a blocked address are refused with "invite: Fatal: <address> is blocked. Use $ unblock <address> first."
- Messages received while the address was blocked are not reprocessed after an unblock.

Rules for `block`:
- Host only ("block: Permission denied"); a user account is required; a missing or invalid address gets the valid-address fatal. Blocking the host's own address gets "block: Fatal: you cannot block yourself."
- Blocking an address that is already blocked changes nothing and the host gets "block: <address> is already blocked."
- Whether an address is blocked is derived from the mailbox on every run: the latest `$ block` or `$ unblock` for it from the host decides. Address comparison is case-insensitive.
- The host's decision can be made for any address, including one that has never contacted them.

Example reply:
<!-- example:text block-reply -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"block_response"}

$ block dave@test.com
block: dave@test.com is now blocked.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/block-reply.html](html/followers-and-invites/block-reply.html)

| Desktop | iPhone |
|---|---|
| ![block on desktop](images/followers-and-invites/block-reply-desktop.png) | ![block on iPhone](images/followers-and-invites/block-reply-mobile.png) |

Example reply when the address is already blocked:
<!-- example:text block-already -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"block_response"}

$ block dave@test.com
block: dave@test.com is already blocked.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/block-already.html](html/followers-and-invites/block-already.html)

| Desktop | iPhone |
|---|---|
| ![block already blocked on desktop](images/followers-and-invites/block-already-desktop.png) | ![block already blocked on iPhone](images/followers-and-invites/block-already-mobile.png) |

Example reply when the host blocks their own address:
<!-- example:text block-fatal-self -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"block_response"}

$ block phil@test.com
block: Fatal: you cannot block yourself.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/block-fatal-self.html](html/followers-and-invites/block-fatal-self.html)

| Desktop | iPhone |
|---|---|
| ![block own address on desktop](images/followers-and-invites/block-fatal-self-desktop.png) | ![block own address on iPhone](images/followers-and-invites/block-fatal-self-mobile.png) |

Example reply when a non-host uses block:
<!-- example:text block-permission-denied -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Kath L <kath@test.com>
X-friendlymail: {"messageType":"block_response"}

$ block dave@test.com
block: Permission denied

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/block-permission-denied.html](html/followers-and-invites/block-permission-denied.html)

| Desktop | iPhone |
|---|---|
| ![block permission denied on desktop](images/followers-and-invites/block-permission-denied-desktop.png) | ![block permission denied on iPhone](images/followers-and-invites/block-permission-denied-mobile.png) |

`$ unblock <address>` lifts a block. The address can contact the host again, but is not restored as a follower and is not invited: its next `$ follow` is an ordinary pending request. The blocked sender is not notified. Unblocking an address that is not blocked gets "unblock: Fatal: <address> is not blocked." A non-host gets "unblock: Permission denied"; the account-required and valid-address fatals apply as for block.

Example reply:
<!-- example:text unblock-reply -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"block_response"}

$ unblock dave@test.com
unblock: dave@test.com is no longer blocked.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/unblock-reply.html](html/followers-and-invites/unblock-reply.html)

| Desktop | iPhone |
|---|---|
| ![unblock on desktop](images/followers-and-invites/unblock-reply-desktop.png) | ![unblock on iPhone](images/followers-and-invites/unblock-reply-mobile.png) |

Example reply when the address is not blocked:
<!-- example:text unblock-fatal-not-blocked -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"block_response"}

$ unblock kath@test.com
unblock: Fatal: kath@test.com is not blocked.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/unblock-fatal-not-blocked.html](html/followers-and-invites/unblock-fatal-not-blocked.html)

| Desktop | iPhone |
|---|---|
| ![unblock not blocked on desktop](images/followers-and-invites/unblock-fatal-not-blocked-desktop.png) | ![unblock not blocked on iPhone](images/followers-and-invites/unblock-fatal-not-blocked-mobile.png) |

`$ block --show` lists the blocked addresses, in the order they were blocked, with an Unblock link for each. The heading is "<Name> has 1 blocked address:" or "<Name> has N blocked addresses:" (including "has 0 blocked addresses:" with an empty list). Each entry is `N. <display name> <address>` (the name from the address's last message if known, otherwise a name derived from the address). Host only ("block: Permission denied" for anyone else, including followers).

Example reply:
<!-- example:text block-show -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"block_response"}

$ block --show
Phil L has 1 blocked address:
1. Dave L          <dave@test.com>
   Unblock: mailto:phil@test.com?subject=Fm&body=%24%20unblock%20dave%40test.com

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/block-show.html](html/followers-and-invites/block-show.html)

| Desktop | iPhone |
|---|---|
| ![block --show on desktop](images/followers-and-invites/block-show-desktop.png) | ![block --show on iPhone](images/followers-and-invites/block-show-mobile.png) |

Example reply when the host tries to invite a blocked address:
<!-- example:text invite-fatal-blocked -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"invite"}

$ invite dave@test.com
invite: Fatal: dave@test.com is blocked. Use $ unblock dave@test.com first.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/invite-fatal-blocked.html](html/followers-and-invites/invite-fatal-blocked.html)

| Desktop | iPhone |
|---|---|
| ![invite blocked address on desktop](images/followers-and-invites/invite-fatal-blocked-desktop.png) | ![invite blocked address on iPhone](images/followers-and-invites/invite-fatal-blocked-mobile.png) |

### invite --revoke and invite --show
`$ invite --revoke <address>` withdraws an outstanding invitation. An invitation is outstanding when a successful `$ invite <address>` or `$ invite --addfollower <address>` exists with no later revoke, follower removal or block for that address, and the address is not currently a follower. After a revoke the invitee is simply an uninvited address: if they later use the invitation link (or send `$ follow`) it is treated like any other uninvited follow, that is a pending request that the host must approve (the host gets a New Follower Request notification), not an automatic acceptance. The invitee is not told that the invitation was revoked, and the invitation email already delivered is not recalled. Revoking does not remove a follower; use `follow --remove` for that.
- No outstanding invitation for the address (never invited, already revoked, or the address is already a follower) gets "invite: Fatal: no outstanding invitation for <address>."
- Host only ("invite: Permission denied"); a user account is required; a missing or invalid address gets "invite: Fatal: a valid email address is required."

Example reply:
<!-- example:text invite-revoke-reply -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"invite"}

$ invite --revoke kath@test.com
invite: Invitation to kath@test.com revoked.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/invite-revoke-reply.html](html/followers-and-invites/invite-revoke-reply.html)

| Desktop | iPhone |
|---|---|
| ![invite --revoke on desktop](images/followers-and-invites/invite-revoke-reply-desktop.png) | ![invite --revoke on iPhone](images/followers-and-invites/invite-revoke-reply-mobile.png) |

Example reply when there is no outstanding invitation:
<!-- example:text invite-revoke-fatal-none -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"invite"}

$ invite --revoke dave@test.com
invite: Fatal: no outstanding invitation for dave@test.com.

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/invite-revoke-fatal-none.html](html/followers-and-invites/invite-revoke-fatal-none.html)

| Desktop | iPhone |
|---|---|
| ![invite --revoke none on desktop](images/followers-and-invites/invite-revoke-fatal-none-desktop.png) | ![invite --revoke none on iPhone](images/followers-and-invites/invite-revoke-fatal-none-mobile.png) |

`$ invite --show` lists the outstanding invitations, in the order they were sent, with a Revoke link for each. The heading is "<Name> has 1 outstanding invitation:" or "<Name> has N outstanding invitations:" (including "has 0 outstanding invitations:" with an empty list). Each entry is the invited address (invitees have no display name until they send a message). Host only; a non-host gets "invite: Permission denied". An invitee who accepted and is a follower is not listed; if they later unfollow, the invitation is outstanding again (an invitation is not consumed by use, as under `follow` above).

Example reply:
<!-- example:text invite-show -->
```
From: friendlymail <phil@test.com>
Subject: Fm
To: Phil L <phil@test.com>
X-friendlymail: {"messageType":"invite"}

$ invite --show
Phil L has 1 outstanding invitation:
1. dave@test.com
   Revoke: mailto:phil@test.com?subject=Fm&body=%24%20invite%20--revoke%20dave%40test.com

friendlymail, an open-source, email-based, alternative social network

```
<!-- /example -->

**HTML part.** Source: [html/followers-and-invites/invite-show.html](html/followers-and-invites/invite-show.html)

| Desktop | iPhone |
|---|---|
| ![invite --show on desktop](images/followers-and-invites/invite-show-desktop.png) | ![invite --show on iPhone](images/followers-and-invites/invite-show-mobile.png) |

The permission denied, account-required and valid-address replies of the follower controls use the same text pattern as the existing commands ("follow: Permission denied", "block: Fatal: a friendlymail user account is required for this command.", and so on) and are rendered the same way as the examples above; each is sent with an HTML part.

### Interactions
- A blocked address gets no reply to any message, including `$ follow`, and is never a pending request. Messages it sent before the block do not create pending requests after an unblock.
- `follow --show` lists only current followers; removed and blocked followers are excluded. Notifications (new post, like, comment) go only to current followers.
- The New Follower Request notification is not sent for blocked addresses, and a request cancelled with `$ unfollow` simply disappears from `follow --pending`.
- Post follows (see "Following a post") exist only for current followers: they end when the follower unfollows the host, is removed with `follow --remove`, or is blocked, and are not restored if the address follows the host again. A blocked address's comments are dropped, so it neither follows posts nor is shown in comment threads. Comments the address made before it was removed or blocked remain in existing threads.
- Comment notifications to post followers go only to current followers who follow that post (see [notification-messages.md](notification-messages.md#followed-post-comment-notification)).
- The pending, invited and blocked states are all derived from the mailbox, so they persist across restarts like the existing invited check. Deleting the message that established a state removes the state (see [Storage](message-basics.md#storage-the-mailbox-is-the-only-storage)).

## Scenarios

```gherkin
Feature: invite command
  Background:
    Given the host is "phil@test.com" with display name "Phil L"
    And the footer text is "friendlymail, an open-source, email-based, alternative social network"

  Scenario: Host with a user account invites someone
    Given a friendlymail user exists for "phil@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ invite kath@test.com" to "phil@test.com"
    Then friendlymail sends a reply from "friendlymail <phil@test.com>" to "Phil L <phil@test.com>"
    And the reply has X-friendlymail messageType "invite"
    And the reply body contains "$ invite kath@test.com"
    And the reply body contains "invite: Invitation sent to kath@test.com"
    And the reply body contains the footer

  Scenario: Invite reply has an HTML part
    Given a friendlymail user exists for "phil@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ invite kath@test.com" to "phil@test.com"
    Then the reply is multipart/alternative with a text/plain part and a text/html part
    And the HTML part contains "$ invite kath@test.com"
    And the HTML part contains "Invitation sent to kath@test.com"
    And the HTML part contains the footer
    And the text/plain part is unchanged

  Scenario: An invitation message is sent to the invitee
    Given a friendlymail user exists for "phil@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ invite kath@test.com" to "phil@test.com"
    Then friendlymail sends a message to "kath@test.com"
    And its From is "Phil L (via friendlymail) <phil@test.com>"
    And its subject is "Phil L wants you to follow them on friendlymail"
    And its body contains "Phil L has invited you to follow them on friendlymail. Follow to receive their posts and photos:"
    And its body contains "Follow Phil L: mailto:phil@test.com?subject=Fm&body=%24%20follow"
    And its body contains the footer
    And it has an HTML part

  Scenario: The invitation shows the host's latest post
    Given a friendlymail user exists for "phil@test.com"
    And the host has created the posts "first post" and then "hello, world"
    When "phil@test.com" sends a message with subject "Fm" and body "$ invite kath@test.com" to "phil@test.com"
    Then the invitation to "kath@test.com" contains the host's name and address, "hello, world" and the date of that post after the follow link
    And the invitation does not contain "first post"
    And the invitation contains no Like or Comment link
    And the HTML part shows the same post text and date

  Scenario: The invitation shows the latest post's photo
    Given a friendlymail user exists for "phil@test.com"
    And the host's latest post is a photo with no text
    When "phil@test.com" sends a message with subject "Fm" and body "$ invite kath@test.com" to "phil@test.com"
    Then the invitation's plain text contains "[Photo attached]"
    And the HTML part shows the photo
    And the invitation carries the photo attachment

  Scenario: The invitation has no preview when the host has no posts
    Given a friendlymail user exists for "phil@test.com"
    And the host has created no posts
    When "phil@test.com" sends a message with subject "Fm" and body "$ invite kath@test.com" to "phil@test.com"
    Then the invitation contains the follow link and the footer
    And the invitation contains no post preview

  Scenario: The addfollower message does not show the latest post
    Given a friendlymail user exists for "phil@test.com"
    And the host has created the post "hello, world"
    When "phil@test.com" sends a message with subject "Fm" and body "$ invite --addfollower kath@test.com" to "phil@test.com"
    Then the message to "kath@test.com" does not contain "hello, world"

  Scenario: Invitee accepts by sending the follow link message
    Given a friendlymail user exists for "phil@test.com"
    And "phil@test.com" has invited "kath@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow" to "phil@test.com"
    Then "kath@test.com" is a follower of "phil@test.com"
    And friendlymail sends a New Follower notification to "phil@test.com"

  Scenario: Invitee follows without the invitation link
    Given a friendlymail user exists for "phil@test.com"
    And "kath@test.com" has not been invited
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow" to "phil@test.com"
    Then "kath@test.com" is not a follower of "phil@test.com"
    And "kath@test.com" has a pending follow request to "phil@test.com"

  Scenario: invite requires a friendlymail user account
    Given no friendlymail user exists for "phil@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ invite kath@test.com" to "phil@test.com"
    Then friendlymail sends a reply to "Phil L <phil@test.com>"
    And the reply has X-friendlymail messageType "invite"
    And the reply body contains "invite: Fatal: a friendlymail user account is required for this command."
    And no invitation message is sent to "kath@test.com"

  Scenario: Non-host cannot invite
    Given a friendlymail user exists for "phil@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ invite dave@test.com" to "phil@test.com"
    Then friendlymail sends a reply from "friendlymail <phil@test.com>" to "kath@test.com"
    And the reply body contains "invite: Permission denied"
    And no invitation message is sent to "dave@test.com"

  Scenario Outline: Invite with a missing or invalid address
    Given a friendlymail user exists for "phil@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "<command>" to "phil@test.com"
    Then the reply body contains "invite: Fatal: a valid email address is required."
    And no invitation message is sent

    Examples:
      | command           |
      | $ invite          |
      | $ invite not-mail |

  Scenario: Inviting an existing follower still sends the invitation
    Given a friendlymail user exists for "phil@test.com"
    And "kath@test.com" is a follower of "phil@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ invite kath@test.com" to "phil@test.com"
    Then friendlymail sends a message to "kath@test.com"
    And "phil@test.com" still has exactly 1 follower
```

```gherkin
Feature: invite --addfollower command
  Background:
    Given the host is "phil@test.com" with display name "Phil L"
    And a friendlymail user exists for "phil@test.com"

  Scenario: Host adds a follower without action from the invitee
    When "phil@test.com" sends a message with subject "Fm" and body "$ invite --addfollower kath@test.com" to "phil@test.com"
    Then "kath@test.com" is a follower of "phil@test.com"
    And friendlymail sends a reply to "Phil L <phil@test.com>"
    And the reply has X-friendlymail messageType "invite"
    And the reply body contains "invite: kath@test.com is now following you."
    And the reply has an HTML part
    And "kath@test.com" is not required to send any message

  Scenario: The added follower is informed
    When "phil@test.com" sends a message with subject "Fm" and body "$ invite --addfollower kath@test.com" to "phil@test.com"
    Then friendlymail sends a message to "kath@test.com" with X-friendlymail messageType "invite"
    And its body contains "phil@test.com"
    And its body explains that "kath@test.com" is now following Phil L

  Scenario: The host gets no New Follower notification for addfollower
    When "phil@test.com" sends a message with subject "Fm" and body "$ invite --addfollower kath@test.com" to "phil@test.com"
    Then no New Follower notification is sent to "phil@test.com"

  Scenario: Adding the same follower twice does not duplicate
    Given "phil@test.com" has added "kath@test.com" with "$ invite --addfollower kath@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ invite --addfollower kath@test.com" to "phil@test.com"
    Then "phil@test.com" has exactly 1 follower

  Scenario: Added follower receives notifications
    Given "phil@test.com" has added "kath@test.com" with "$ invite --addfollower kath@test.com"
    When "phil@test.com" creates a post with body "hello, world"
    Then "kath@test.com" receives a new post notification

  Scenario: Non-host cannot use --addfollower
    When "kath@test.com" sends a message with subject "Fm" and body "$ invite --addfollower dave@test.com" to "phil@test.com"
    Then "dave@test.com" is not a follower of "phil@test.com"
    And friendlymail replies from "friendlymail <phil@test.com>" to "kath@test.com" with "invite: Permission denied"

  Scenario: --addfollower requires a friendlymail user account
    Given no friendlymail user exists for "phil@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ invite --addfollower kath@test.com" to "phil@test.com"
    Then "kath@test.com" is not a follower of "phil@test.com"
    And the reply body contains "invite: Fatal: a friendlymail user account is required for this command."
```

```gherkin
Feature: follow command (invited and non-invited requesters)
  Background:
    Given the host is "phil@test.com" with display name "Phil L"
    And a friendlymail user exists for "phil@test.com"
    And the footer text is "friendlymail, an open-source, email-based, alternative social network"

  Scenario: A follow from an invited address is accepted automatically
    Given "phil@test.com" has sent "$ invite kath@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow" to "phil@test.com"
    Then "kath@test.com" is a follower of "phil@test.com"
    And friendlymail sends a reply from "friendlymail <phil@test.com>" to "Kath L <kath@test.com>"
    And the reply has X-friendlymail messageType "follow_response"
    And the reply body contains "$ follow"
    And the reply body contains "follow: You are now following phil@test.com."
    And the reply body contains the footer
    And the reply has an HTML part containing "$ follow", "follow: You are now following phil@test.com." and the footer
    And "phil@test.com" receives a New Follower notification for "Kath L"

  Scenario: A follow from an address added with --addfollower sends only the reply
    Given "phil@test.com" has sent "$ invite --addfollower kath@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow" to "phil@test.com"
    Then "kath@test.com" is a follower of "phil@test.com"
    And the reply body contains "follow: You are now following phil@test.com."
    And no New Follower notification is sent to "phil@test.com"

  Scenario: The invited check is case-insensitive
    Given "phil@test.com" has sent "$ invite Kath@Test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow" to "phil@test.com"
    Then "kath@test.com" is a follower of "phil@test.com"

  Scenario: The invite persists across restarts
    Given "phil@test.com" sent "$ invite kath@test.com" in an earlier run
    And a new MessageProcessor is created from the stored mailbox
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow" to "phil@test.com"
    Then "kath@test.com" is a follower of "phil@test.com"

  Scenario Outline: Invites that did not succeed do not count
    Given <failed invite>
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow" to "phil@test.com"
    Then "kath@test.com" is not a follower of "phil@test.com"
    And the reply body contains "follow: A follow request has been sent to phil@test.com."

    Examples:
      | failed invite                                                          |
      | "phil@test.com" sent "$ invite kath@test.com" before creating an account |
      | "dave@test.com" sent "$ invite kath@test.com" (a non-host)             |
      | "phil@test.com" invited "dave@test.com" only                           |

  Scenario: A follow from a non-invited address becomes a pending request
    Given "phil@test.com" has not invited "kath@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow" to "phil@test.com"
    Then "kath@test.com" is not a follower of "phil@test.com"
    And friendlymail sends a reply from "friendlymail <phil@test.com>" to "Kath L <kath@test.com>"
    And the reply has X-friendlymail messageType "follow_response"
    And the reply body contains "follow: A follow request has been sent to phil@test.com."
    And the reply has an HTML part containing "$ follow", "follow: A follow request has been sent to phil@test.com." and the footer
    And "phil@test.com" receives a New Follower Request notification for "Kath L"
    And no New Follower notification is sent

  Scenario: Duplicate follow request while pending
    Given "kath@test.com" has a pending follow request to "phil@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow" to "phil@test.com"
    Then the reply body contains "follow: A follow request has been sent to phil@test.com."
    And "phil@test.com" receives no second New Follower Request notification

  Scenario: Already following
    Given "kath@test.com" is a follower of "phil@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow" to "phil@test.com"
    Then the reply body contains "follow: You are now following phil@test.com."
    And "phil@test.com" has exactly 1 follower
    And no New Follower notification and no New Follower Request notification is sent

  Scenario: Re-request after a decline
    Given "kath@test.com" had a follow request that "phil@test.com" declined
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow" to "phil@test.com"
    Then "phil@test.com" receives a New Follower Request notification for "Kath L"

  Scenario: A friendlymail user account is not required to follow
    Given "kath@test.com" has no friendlymail user account
    And "phil@test.com" has invited "kath@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow" to "phil@test.com"
    Then "kath@test.com" is a follower of "phil@test.com"

  Scenario: The host cannot follow themself with the bare command
    When "phil@test.com" sends a message with subject "Fm" and body "$ follow" to "phil@test.com"
    Then "phil@test.com" has no followers
    And friendlymail sends no reply

  Scenario: Follow to a host without a user account gets no reply
    Given no friendlymail user exists for "phil@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow" to "phil@test.com"
    Then "kath@test.com" is not a follower of "phil@test.com"
    And friendlymail sends no reply

  Scenario: Follow with an address argument by a non-host is denied
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow dave@test.com" to "phil@test.com"
    Then "dave@test.com" is not a follower of "phil@test.com"
    And friendlymail sends no follow request to "dave@test.com"
    And friendlymail sends a reply from "friendlymail <phil@test.com>" to "Kath L <kath@test.com>"
    And the reply has X-friendlymail messageType "follow_response"
    And the reply body contains "$ follow dave@test.com"
    And the reply body contains "follow: Permission denied"
    And the reply body contains the footer
    And the reply has an HTML part containing the echoed command, "follow: Permission denied" and the footer
```

```gherkin
Feature: follow --approve and follow --decline
  Background:
    Given the host is "phil@test.com" with display name "Phil L"
    And a friendlymail user exists for "phil@test.com"
    And "kath@test.com" with display name "Kath L" has a pending follow request to "phil@test.com"

  Scenario: Host approves a pending request
    When "phil@test.com" sends a message with subject "Fm" and body "$ follow --approve kath@test.com" to "phil@test.com"
    Then "kath@test.com" is a follower of "phil@test.com"
    And friendlymail sends a reply from "friendlymail <phil@test.com>" to "Phil L <phil@test.com>"
    And the reply has X-friendlymail messageType "follow_response"
    And the reply body contains "$ follow --approve kath@test.com"
    And the reply body contains "follow: kath@test.com is now following you."
    And the reply has an HTML part
    And friendlymail sends a Now Following notification to "kath@test.com"
    And no New Follower notification is sent to "phil@test.com"

  Scenario: Approved followers receive posts
    Given "phil@test.com" has approved "kath@test.com"
    When "phil@test.com" creates a post with body "hello, world"
    Then "kath@test.com" receives a new post notification

  Scenario: Host declines a pending request
    When "phil@test.com" sends a message with subject "Fm" and body "$ follow --decline kath@test.com" to "phil@test.com"
    Then "kath@test.com" is not a follower of "phil@test.com"
    And the reply body contains "follow: Follow request from kath@test.com declined."
    And the reply has an HTML part
    And no message is sent to "kath@test.com"

  Scenario: The request is no longer pending after approval
    Given "phil@test.com" has approved "kath@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ follow --approve kath@test.com" to "phil@test.com"
    Then the reply body contains "follow: Fatal: no pending follow request from kath@test.com."

  Scenario Outline: Approve or decline with no pending request
    When "phil@test.com" sends a message with subject "Fm" and body "$ follow --<action> dave@test.com" to "phil@test.com"
    Then the reply body contains "follow: Fatal: no pending follow request from dave@test.com."

    Examples:
      | action  |
      | approve |
      | decline |

  Scenario Outline: A non-host cannot approve or decline
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow --<action> kath@test.com" to "phil@test.com"
    Then "kath@test.com" is not a follower of "phil@test.com"
    And the reply body contains "follow: Permission denied"

    Examples:
      | action  |
      | approve |
      | decline |

  Scenario: Approve with a missing or invalid address
    When "phil@test.com" sends a message with subject "Fm" and body "$ follow --approve" to "phil@test.com"
    Then the reply body contains "follow: Fatal: a valid email address is required."

  Scenario: Approve requires a friendlymail user account
    Given no friendlymail user exists for "phil@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ follow --approve kath@test.com" to "phil@test.com"
    Then the reply body contains "follow: Fatal: a friendlymail user account is required for this command."
```

```gherkin
Feature: host follows another friendlymail user (follow <address>)
  Background:
    Given the host is "phil@test.com" with display name "Phil L"
    And a friendlymail user exists for "phil@test.com"

  Scenario: Host sends a follow request to a remote user
    When "phil@test.com" sends a message with subject "Fm" and body "$ follow kath@test.com" to "phil@test.com"
    Then friendlymail sends a message From "phil@test.com" To "kath@test.com" with subject "Fm" and body "$ follow"
    And that message has no X-friendlymail header
    And friendlymail sends a reply from "friendlymail <phil@test.com>" to "Phil L <phil@test.com>"
    And the reply has X-friendlymail messageType "follow_response"
    And the reply body contains "follow: A follow request has been sent to kath@test.com."
    And the reply has an HTML part
    And "phil@test.com" is not yet following "kath@test.com"

  Scenario: The remote host auto-accepts because it invited this host
    Given "phil@test.com" has sent "$ follow kath@test.com"
    When "phil@test.com" receives a follow_response from "kath@test.com" saying "follow: You are now following kath@test.com."
    Then "phil@test.com" is following "kath@test.com"

  Scenario: The remote host approves the request
    Given "phil@test.com" has sent "$ follow kath@test.com"
    When "phil@test.com" receives a now_following_notification from "kath@test.com"
    Then "phil@test.com" is following "kath@test.com"

  Scenario: The remote host has not answered or declined
    Given "phil@test.com" has sent "$ follow kath@test.com"
    And the remote host sends nothing back
    Then "phil@test.com" is not following "kath@test.com"

  Scenario: Pending reply from the remote host does not count as following
    Given "phil@test.com" has sent "$ follow kath@test.com"
    When "phil@test.com" receives a follow_response from "kath@test.com" saying "follow: A follow request has been sent to kath@test.com."
    Then "phil@test.com" is not following "kath@test.com"

  Scenario Outline: Invalid targets
    When "phil@test.com" sends a message with subject "Fm" and body "<command>" to "phil@test.com"
    Then no message is sent to a remote address
    And the reply body contains "<result>"

    Examples:
      | command           | result                                         |
      | $ follow not-mail | follow: Fatal: a valid email address is required. |
      | $ follow phil@test.com | follow: Fatal: you cannot follow yourself. |

  Scenario: Host follow requires a user account
    Given no friendlymail user exists for "phil@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ follow kath@test.com" to "phil@test.com"
    Then the reply body contains "follow: Fatal: a friendlymail user account is required for this command."
    And no message is sent to "kath@test.com"
```

```gherkin
Feature: follow --show command
  Background:
    Given the host is "phil@test.com" with display name "Phil L"
    And a friendlymail user exists for "phil@test.com"

  Scenario: A follower lists the followers
    Given "kath@test.com" with display name "Kath L" is a follower of "phil@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow --show" to "phil@test.com"
    Then friendlymail sends a reply from "friendlymail <phil@test.com>" to "Kath L <kath@test.com>"
    And the reply has X-friendlymail messageType "follow_response"
    And the reply body contains "$ follow --show"
    And the reply body contains "Phil L has 1 follower:"
    And the reply body contains "1. Kath L          <kath@test.com>"
    And the reply has an HTML part

  Scenario: The host lists their followers
    Given "kath@test.com" with display name "Kath L" is a follower of "phil@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ follow --show" to "phil@test.com"
    Then the reply body contains "Phil L has 1 follower:"

  Scenario: The host has no followers
    When "phil@test.com" sends a message with subject "Fm" and body "$ follow --show" to "phil@test.com"
    Then the reply body contains "Phil L has 0 followers:"

  Scenario: A non-host non-follower is denied
    Given "kath@test.com" is not a follower of "phil@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow --show" to "phil@test.com"
    Then the reply body contains "$ follow --show"
    And the reply body contains "follow: Permission denied"
    And the reply body does not list any follower
    And the reply has an HTML part

  Scenario: Plural follower count and order
    Given "kath@test.com" and "dave@test.com" became followers of "phil@test.com" in that order
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow --show" to "phil@test.com"
    Then the reply body contains "Phil L has 2 followers:"
    And the follower lines are numbered "1." for "kath@test.com" and "2." for "dave@test.com"
```

```gherkin
Feature: unfollow command
  Background:
    Given the host is "phil@test.com" with display name "Phil L"
    And a friendlymail user exists for "phil@test.com"

  Scenario: A follower unfollows
    Given "kath@test.com" is a follower of "phil@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ unfollow" to "phil@test.com"
    Then "kath@test.com" is not a follower of "phil@test.com"
    And friendlymail sends a reply from "friendlymail <phil@test.com>" to "Kath L <kath@test.com>"
    And the reply has X-friendlymail messageType "unfollow_response"
    And the reply body contains "$ unfollow"
    And the reply body contains "unfollow: You are no longer following phil@test.com."
    And the reply has an HTML part

  Scenario: Unfollow reply is sent even if the sender is not a follower
    Given "kath@test.com" is not a follower of "phil@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ unfollow" to "phil@test.com"
    Then the reply body contains "unfollow: You are no longer following phil@test.com."

  Scenario: A friendlymail user account is not required to unfollow
    Given "kath@test.com" has no friendlymail user account
    When "kath@test.com" sends a message with subject "Fm" and body "$ unfollow" to "phil@test.com"
    Then the reply body contains "unfollow: You are no longer following phil@test.com."

  Scenario: Unfollowed users stop receiving notifications
    Given "kath@test.com" has sent "$ unfollow" to "phil@test.com"
    When "phil@test.com" creates a post with body "hello, world"
    Then no new post notification is sent to "kath@test.com"

  Scenario: Unfollow with an address argument by a non-host is denied
    Given "dave@test.com" is a follower of "phil@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ unfollow dave@test.com" to "phil@test.com"
    Then "dave@test.com" is still a follower of "phil@test.com"
    And the reply has X-friendlymail messageType "unfollow_response"
    And the reply body contains "$ unfollow dave@test.com"
    And the reply body contains "unfollow: Permission denied"
    And the reply has an HTML part
    And the HTML part contains "unfollow: Permission denied" and the footer

  Scenario: Host stops following a remote user
    Given "phil@test.com" is following "kath@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ unfollow kath@test.com" to "phil@test.com"
    Then "phil@test.com" is not following "kath@test.com"
    And friendlymail sends a message From "phil@test.com" To "kath@test.com" with subject "Fm" and body "$ unfollow"
    And that message has no X-friendlymail header
    And friendlymail sends a reply from "friendlymail <phil@test.com>" to "Phil L <phil@test.com>"
    And the reply has X-friendlymail messageType "unfollow_response"
    And the reply body contains "unfollow: You are no longer following kath@test.com."
    And the reply has an HTML part

  Scenario: Host unfollow reply is sent even if the host was not following
    Given "phil@test.com" is not following "kath@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ unfollow kath@test.com" to "phil@test.com"
    Then the reply body contains "unfollow: You are no longer following kath@test.com."

  Scenario: Host unfollow with an invalid address
    When "phil@test.com" sends a message with subject "Fm" and body "$ unfollow not-mail" to "phil@test.com"
    Then the reply body contains "unfollow: Fatal: a valid email address is required."
    And no message is sent to a remote address

  Scenario: The remote host processes the unfollow like any other
    Given "kath@test.com" is the host of a friendlymail user and "phil@test.com" follows them
    When "kath@test.com" receives "$ unfollow" from "phil@test.com"
    Then "phil@test.com" is not a follower of "kath@test.com"
    And "kath@test.com" replies "unfollow: You are no longer following kath@test.com."
```

```gherkin
Feature: follow --pending and follow --remove
  Background:
    Given the host is "phil@test.com" with display name "Phil L"
    And a friendlymail user exists for "phil@test.com"

  Scenario: Host lists pending requests with approve and decline links
    Given "kath@test.com" with display name "Kath L" has a pending follow request to "phil@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ follow --pending" to "phil@test.com"
    Then friendlymail sends a reply from "friendlymail <phil@test.com>" to "Phil L <phil@test.com>"
    And the reply has X-friendlymail messageType "follow_response"
    And the reply body contains "Phil L has 1 pending follow request:"
    And the reply body contains "1. Kath L          <kath@test.com>"
    And the reply body contains "Approve: mailto:phil@test.com?subject=Fm&body=%24%20follow%20--approve%20kath%40test.com"
    And the reply body contains "Decline: mailto:phil@test.com?subject=Fm&body=%24%20follow%20--decline%20kath%40test.com"
    And the reply has an HTML part

  Scenario: No pending requests
    When "phil@test.com" sends a message with subject "Fm" and body "$ follow --pending" to "phil@test.com"
    Then the reply body contains "Phil L has 0 pending follow requests:"

  Scenario Outline: Requests that are no longer pending are not listed
    Given "kath@test.com" has a pending follow request to "phil@test.com"
    And <resolution>
    When "phil@test.com" sends a message with subject "Fm" and body "$ follow --pending" to "phil@test.com"
    Then the reply body contains "has 0 pending follow requests:"

    Examples:
      | resolution                                           |
      | "phil@test.com" has approved "kath@test.com"         |
      | "phil@test.com" has declined "kath@test.com"         |
      | "phil@test.com" has blocked "kath@test.com"          |
      | "kath@test.com" has sent "$ unfollow" to "phil@test.com" |

  Scenario: Requests are listed in the order received
    Given "kath@test.com" and "dave@test.com" sent follow requests to "phil@test.com" in that order
    When "phil@test.com" sends a message with subject "Fm" and body "$ follow --pending" to "phil@test.com"
    Then the reply body contains "Phil L has 2 pending follow requests:"
    And the request lines are numbered "1." for "kath@test.com" and "2." for "dave@test.com"

  Scenario: A requester cancels their own pending request
    Given "kath@test.com" has a pending follow request to "phil@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ unfollow" to "phil@test.com"
    Then the reply body contains "unfollow: You are no longer following phil@test.com."
    And "kath@test.com" has no pending follow request to "phil@test.com"
    And no message is sent to "phil@test.com"

  Scenario: A cancelled request cannot be approved
    Given "kath@test.com" cancelled their pending follow request with "$ unfollow"
    When "phil@test.com" sends a message with subject "Fm" and body "$ follow --approve kath@test.com" to "phil@test.com"
    Then the reply body contains "follow: Fatal: no pending follow request from kath@test.com."

  Scenario: Only the host may list pending requests
    Given "kath@test.com" is a follower of "phil@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow --pending" to "phil@test.com"
    Then the reply body contains "follow: Permission denied"
    And the reply body does not list any request

  Scenario: --pending requires a friendlymail user account
    Given no friendlymail user exists for "phil@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ follow --pending" to "phil@test.com"
    Then the reply body contains "follow: Fatal: a friendlymail user account is required for this command."

  Scenario: Host removes a follower
    Given "kath@test.com" is a follower of "phil@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ follow --remove kath@test.com" to "phil@test.com"
    Then "kath@test.com" is not a follower of "phil@test.com"
    And the reply has X-friendlymail messageType "follow_response"
    And the reply body contains "$ follow --remove kath@test.com"
    And the reply body contains "follow: kath@test.com is no longer following you."
    And the reply has an HTML part
    And no message is sent to "kath@test.com"

  Scenario: A removed follower stops receiving notifications
    Given "phil@test.com" has removed the follower "kath@test.com"
    When "phil@test.com" creates a post with body "hello, world"
    Then no new post notification is sent to "kath@test.com"

  Scenario: A removed follower is not listed
    Given "phil@test.com" has removed the follower "kath@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ follow --show" to "phil@test.com"
    Then the reply body contains "Phil L has 0 followers:"

  Scenario: A removed follower must ask again and is not auto-accepted
    Given "phil@test.com" has invited "kath@test.com"
    And "kath@test.com" is a follower of "phil@test.com"
    And "phil@test.com" has removed the follower "kath@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow" to "phil@test.com"
    Then "kath@test.com" is not a follower of "phil@test.com"
    And the reply body contains "follow: A follow request has been sent to phil@test.com."
    And "phil@test.com" receives a New Follower Request notification for "Kath L"

  Scenario: Removing a non-follower
    When "phil@test.com" sends a message with subject "Fm" and body "$ follow --remove dave@test.com" to "phil@test.com"
    Then the reply body contains "follow: Fatal: dave@test.com is not a follower."

  Scenario: Removal matches the address case-insensitively
    Given "kath@test.com" is a follower of "phil@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ follow --remove Kath@Test.com" to "phil@test.com"
    Then "kath@test.com" is not a follower of "phil@test.com"

  Scenario: Remove with a missing or invalid address
    When "phil@test.com" sends a message with subject "Fm" and body "$ follow --remove" to "phil@test.com"
    Then the reply body contains "follow: Fatal: a valid email address is required."

  Scenario: A non-host cannot remove a follower
    Given "dave@test.com" is a follower of "phil@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow --remove dave@test.com" to "phil@test.com"
    Then "dave@test.com" is still a follower of "phil@test.com"
    And the reply body contains "follow: Permission denied"
    And the reply has an HTML part

  Scenario: --remove requires a friendlymail user account
    Given no friendlymail user exists for "phil@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ follow --remove kath@test.com" to "phil@test.com"
    Then the reply body contains "follow: Fatal: a friendlymail user account is required for this command."
```

```gherkin
Feature: block, unblock and block --show
  Background:
    Given the host is "phil@test.com" with display name "Phil L"
    And a friendlymail user exists for "phil@test.com"

  Scenario: Host blocks an address
    When "phil@test.com" sends a message with subject "Fm" and body "$ block dave@test.com" to "phil@test.com"
    Then friendlymail sends a reply from "friendlymail <phil@test.com>" to "Phil L <phil@test.com>"
    And the reply has X-friendlymail messageType "block_response"
    And the reply body contains "$ block dave@test.com"
    And the reply body contains "block: dave@test.com is now blocked."
    And the reply has an HTML part
    And no message is sent to "dave@test.com"

  Scenario: Blocking removes an existing follower silently
    Given "dave@test.com" is a follower of "phil@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ block dave@test.com" to "phil@test.com"
    Then "dave@test.com" is not a follower of "phil@test.com"
    And no message is sent to "dave@test.com"

  Scenario: Blocking drops a pending request and revokes an invitation
    Given "dave@test.com" has a pending follow request to "phil@test.com"
    And "phil@test.com" has invited "kath@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ block dave@test.com" to "phil@test.com"
    And "phil@test.com" sends a message with subject "Fm" and body "$ block kath@test.com" to "phil@test.com"
    And "phil@test.com" sends a message with subject "Fm" and body "$ follow --pending" to "phil@test.com"
    Then the reply body contains "has 0 pending follow requests:"
    And "kath@test.com" has no outstanding invitation from "phil@test.com"

  Scenario Outline: A blocked sender gets no reply and has no effect
    Given "phil@test.com" has blocked "dave@test.com"
    When "dave@test.com" sends a message with subject "Fm" and body "<body>" to "phil@test.com"
    Then friendlymail sends no reply
    And "phil@test.com" receives no notification
    And "dave@test.com" is not a follower of "phil@test.com"
    And "dave@test.com" has no pending follow request to "phil@test.com"

    Examples:
      | body                |
      | $ follow            |
      | $ follow --show     |
      | $ unfollow          |
      | $ help              |
      | $ block kath@test.com |

  Scenario: Likes and comments from a blocked address are dropped
    Given "phil@test.com" has blocked "dave@test.com"
    When "dave@test.com" sends a like for a post by "phil@test.com"
    And "dave@test.com" sends a comment on a post by "phil@test.com"
    Then no like or comment notification is sent to "phil@test.com"
    And friendlymail sends no reply to "dave@test.com"

  Scenario: A blocked address receives no posts
    Given "phil@test.com" has blocked "dave@test.com"
    When "phil@test.com" creates a post with body "hello, world"
    Then no new post notification is sent to "dave@test.com"

  Scenario: The host cannot invite a blocked address
    Given "phil@test.com" has blocked "dave@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ invite dave@test.com" to "phil@test.com"
    Then the reply body contains "invite: Fatal: dave@test.com is blocked. Use $ unblock dave@test.com first."
    And no invitation message is sent to "dave@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ invite --addfollower dave@test.com" to "phil@test.com"
    Then "dave@test.com" is not a follower of "phil@test.com"

  Scenario: Blocking twice
    Given "phil@test.com" has blocked "dave@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ block dave@test.com" to "phil@test.com"
    Then the reply body contains "block: dave@test.com is already blocked."

  Scenario: Blocking matches the address case-insensitively
    When "phil@test.com" sends a message with subject "Fm" and body "$ block Dave@Test.com" to "phil@test.com"
    Then "dave@test.com" is blocked by "phil@test.com"

  Scenario: The host cannot block themself
    When "phil@test.com" sends a message with subject "Fm" and body "$ block phil@test.com" to "phil@test.com"
    Then the reply body contains "block: Fatal: you cannot block yourself."

  Scenario Outline: Block and unblock with a missing or invalid address
    When "phil@test.com" sends a message with subject "Fm" and body "<command>" to "phil@test.com"
    Then the reply body contains "<result>"

    Examples:
      | command         | result                                            |
      | $ block         | block: Fatal: a valid email address is required.   |
      | $ block not-mail | block: Fatal: a valid email address is required.  |
      | $ unblock       | unblock: Fatal: a valid email address is required. |

  Scenario Outline: A non-host cannot block or unblock
    When "kath@test.com" sends a message with subject "Fm" and body "<command>" to "phil@test.com"
    Then the reply body contains "<result>"
    And nothing is blocked or unblocked

    Examples:
      | command                 | result                     |
      | $ block dave@test.com   | block: Permission denied   |
      | $ unblock dave@test.com | unblock: Permission denied |
      | $ block --show          | block: Permission denied   |

  Scenario: block requires a friendlymail user account
    Given no friendlymail user exists for "phil@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ block dave@test.com" to "phil@test.com"
    Then the reply body contains "block: Fatal: a friendlymail user account is required for this command."
    And "dave@test.com" is not blocked by "phil@test.com"

  Scenario: Host unblocks an address
    Given "phil@test.com" has blocked "dave@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ unblock dave@test.com" to "phil@test.com"
    Then the reply has X-friendlymail messageType "block_response"
    And the reply body contains "unblock: dave@test.com is no longer blocked."
    And the reply has an HTML part
    And no message is sent to "dave@test.com"

  Scenario: An unblocked address starts with a clean slate
    Given "dave@test.com" was a follower of "phil@test.com" and "phil@test.com" blocked then unblocked "dave@test.com"
    When "dave@test.com" sends a message with subject "Fm" and body "$ follow" to "phil@test.com"
    Then "dave@test.com" is not a follower of "phil@test.com"
    And the reply body contains "follow: A follow request has been sent to phil@test.com."

  Scenario: Messages sent while blocked are not reprocessed after unblocking
    Given "phil@test.com" has blocked "dave@test.com"
    And "dave@test.com" sent "$ follow" while blocked
    When "phil@test.com" sends a message with subject "Fm" and body "$ unblock dave@test.com" to "phil@test.com"
    Then "dave@test.com" has no pending follow request to "phil@test.com"

  Scenario: Unblocking an address that is not blocked
    When "phil@test.com" sends a message with subject "Fm" and body "$ unblock kath@test.com" to "phil@test.com"
    Then the reply body contains "unblock: Fatal: kath@test.com is not blocked."

  Scenario: The block persists across restarts
    Given "phil@test.com" blocked "dave@test.com" in an earlier run
    And a new MessageProcessor is created from the stored mailbox
    When "dave@test.com" sends a message with subject "Fm" and body "$ follow" to "phil@test.com"
    Then friendlymail sends no reply

  Scenario: Host lists blocked addresses
    Given "phil@test.com" has blocked "dave@test.com" with display name "Dave L"
    When "phil@test.com" sends a message with subject "Fm" and body "$ block --show" to "phil@test.com"
    Then the reply has X-friendlymail messageType "block_response"
    And the reply body contains "Phil L has 1 blocked address:"
    And the reply body contains "1. Dave L          <dave@test.com>"
    And the reply body contains "Unblock: mailto:phil@test.com?subject=Fm&body=%24%20unblock%20dave%40test.com"
    And the reply has an HTML part

  Scenario: No blocked addresses
    When "phil@test.com" sends a message with subject "Fm" and body "$ block --show" to "phil@test.com"
    Then the reply body contains "Phil L has 0 blocked addresses:"

  Scenario: A follower cannot list blocked addresses
    Given "kath@test.com" is a follower of "phil@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ block --show" to "phil@test.com"
    Then the reply body contains "block: Permission denied"
```

```gherkin
Feature: invite --revoke and invite --show
  Background:
    Given the host is "phil@test.com" with display name "Phil L"
    And a friendlymail user exists for "phil@test.com"

  Scenario: Host revokes an outstanding invitation
    Given "phil@test.com" has invited "kath@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ invite --revoke kath@test.com" to "phil@test.com"
    Then the reply has X-friendlymail messageType "invite"
    And the reply body contains "$ invite --revoke kath@test.com"
    And the reply body contains "invite: Invitation to kath@test.com revoked."
    And the reply has an HTML part
    And no message is sent to "kath@test.com"

  Scenario: A revoked invitation no longer auto-accepts
    Given "phil@test.com" has invited "kath@test.com"
    And "phil@test.com" has revoked the invitation to "kath@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow" to "phil@test.com"
    Then "kath@test.com" is not a follower of "phil@test.com"
    And the reply body contains "follow: A follow request has been sent to phil@test.com."
    And "phil@test.com" receives a New Follower Request notification for "Kath L"
    And no New Follower notification is sent

  Scenario: Using the invitation link after a revoke is treated as uninvited
    Given "phil@test.com" has invited "kath@test.com"
    And "phil@test.com" has revoked the invitation to "kath@test.com"
    When "kath@test.com" sends the message from the invitation link "mailto:phil@test.com?subject=Fm&body=%24%20follow"
    Then "kath@test.com" has a pending follow request to "phil@test.com"

  Scenario: Inviting again after a revoke counts
    Given "phil@test.com" invited, revoked, and invited "kath@test.com" again
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow" to "phil@test.com"
    Then "kath@test.com" is a follower of "phil@test.com"

  Scenario: Revoking an addfollower invitation does not remove the follower
    Given "phil@test.com" has added "kath@test.com" with "$ invite --addfollower kath@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ invite --revoke kath@test.com" to "phil@test.com"
    Then the reply body contains "invite: Fatal: no outstanding invitation for kath@test.com."
    And "kath@test.com" is still a follower of "phil@test.com"

  Scenario Outline: Revoking when there is no outstanding invitation
    Given <state>
    When "phil@test.com" sends a message with subject "Fm" and body "$ invite --revoke dave@test.com" to "phil@test.com"
    Then the reply body contains "invite: Fatal: no outstanding invitation for dave@test.com."

    Examples:
      | state                                                 |
      | "phil@test.com" has never invited "dave@test.com"     |
      | "phil@test.com" has already revoked "dave@test.com"   |

  Scenario: Revoke matches the address case-insensitively
    Given "phil@test.com" has invited "kath@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ invite --revoke Kath@Test.com" to "phil@test.com"
    Then the reply body contains "invite: Invitation to Kath@Test.com revoked."

  Scenario: Revoke with a missing or invalid address
    When "phil@test.com" sends a message with subject "Fm" and body "$ invite --revoke" to "phil@test.com"
    Then the reply body contains "invite: Fatal: a valid email address is required."

  Scenario: A non-host cannot revoke or list invitations
    Given "phil@test.com" has invited "kath@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ invite --revoke kath@test.com" to "phil@test.com"
    Then the reply body contains "invite: Permission denied"
    And "phil@test.com" still has an outstanding invitation to "kath@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ invite --show" to "phil@test.com"
    Then the reply body contains "invite: Permission denied"

  Scenario: Revoke and show require a friendlymail user account
    Given no friendlymail user exists for "phil@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ invite --show" to "phil@test.com"
    Then the reply body contains "invite: Fatal: a friendlymail user account is required for this command."

  Scenario: Host lists outstanding invitations
    Given "phil@test.com" has invited "dave@test.com"
    When "phil@test.com" sends a message with subject "Fm" and body "$ invite --show" to "phil@test.com"
    Then the reply has X-friendlymail messageType "invite"
    And the reply body contains "Phil L has 1 outstanding invitation:"
    And the reply body contains "1. dave@test.com"
    And the reply body contains "Revoke: mailto:phil@test.com?subject=Fm&body=%24%20invite%20--revoke%20dave%40test.com"
    And the reply has an HTML part

  Scenario: No outstanding invitations
    When "phil@test.com" sends a message with subject "Fm" and body "$ invite --show" to "phil@test.com"
    Then the reply body contains "Phil L has 0 outstanding invitations:"

  Scenario Outline: Invitations that are not outstanding are not listed
    Given <state>
    When "phil@test.com" sends a message with subject "Fm" and body "$ invite --show" to "phil@test.com"
    Then the reply body contains "has 0 outstanding invitations:"

    Examples:
      | state                                                       |
      | "phil@test.com" invited "kath@test.com" and then revoked it |
      | "phil@test.com" invited "kath@test.com" and then blocked them |
      | "kath@test.com" is a follower who accepted an invitation    |
      | "phil@test.com" removed the follower "kath@test.com" who had been invited |
```

```gherkin
Feature: follow --post, follow --posts and unfollow --post
  Background:
    Given the host is "phil@test.com" with display name "Phil L"
    And a friendlymail user exists for "phil@test.com"
    And "kath@test.com" with display name "Kath L" is a follower of "phil@test.com"
    And "phil@test.com" has a post "hello, world" with refId "261"
    And "phil@test.com" has a post "lunch at noon?" with refId "263"

  Scenario: A follower follows a post
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow --post 261" to "phil@test.com"
    Then friendlymail sends a reply from "friendlymail <phil@test.com>" to "Kath L <kath@test.com>"
    And the reply has X-friendlymail messageType "follow_response"
    And the reply body contains "$ follow --post 261"
    And the reply body contains 'follow: You are now following post 261: "hello, world"'
    And the reply body contains the footer
    And the reply has an HTML part
    And "kath@test.com" follows post "261"
    And no message is sent to "phil@test.com"

  Scenario: The post preview is truncated after 20 characters
    Given "phil@test.com" has a post "this is a very long post that keeps going" with refId "264"
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow --post 264" to "phil@test.com"
    Then the reply body contains 'follow: You are now following post 264: "this is a very long ..."'

  Scenario: Following a post that is already followed gives the same reply
    Given "kath@test.com" follows post "261"
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow --post 261" to "phil@test.com"
    Then the reply body contains 'follow: You are now following post 261: "hello, world"'
    And "kath@test.com" follows post "261" once

  Scenario: The post ID is case-insensitive
    Given "phil@test.com" has a post "second hex post" with refId "26C"
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow --post 26c" to "phil@test.com"
    Then the reply body contains "follow: You are now following post 26C:"

  Scenario: Following by a comment ID follows the post
    Given "dave@test.com" has commented on post "261" with refId "262"
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow --post 262" to "phil@test.com"
    Then the reply body contains 'follow: You are now following post 261: "hello, world"'
    And "kath@test.com" follows post "261"

  Scenario Outline: A missing, malformed or unknown post ID is a fatal reply
    When "kath@test.com" sends a message with subject "Fm" and body "<command>" to "phil@test.com"
    Then the reply has X-friendlymail messageType "follow_response"
    And the reply body contains "<result>"
    And "kath@test.com" follows no posts

    Examples:
      | command                | result                                                                                  |
      | $ follow --post        | follow: Fatal: a post ID is required. To list the posts you follow, use $ follow --posts. |
      | $ follow --post 2FFF   | follow: Fatal: no post with ID 2FFF.                                                    |
      | $ follow --post zzz    | follow: Fatal: no post with ID zzz.                                                     |

  Scenario: A non-follower cannot follow a post
    When "dave@test.com" with display name "Dave K" sends a message with subject "Fm" and body "$ follow --post 261" to "phil@test.com"
    Then the reply body contains "follow: Permission denied"
    And "dave@test.com" follows no posts

  Scenario: A pending requester cannot follow a post
    Given "dave@test.com" has a pending follow request to "phil@test.com"
    When "dave@test.com" sends a message with subject "Fm" and body "$ follow --post 261" to "phil@test.com"
    Then the reply body contains "follow: Permission denied"

  Scenario: A blocked address gets no reply
    Given "phil@test.com" has blocked "dave@test.com"
    When "dave@test.com" sends a message with subject "Fm" and body "$ follow --post 261" to "phil@test.com"
    Then friendlymail sends no reply

  Scenario: The host cannot follow their own post
    When "phil@test.com" sends a message with subject "Fm" and body "$ follow --post 261" to "phil@test.com"
    Then the reply body contains "follow: Fatal: the host receives every comment on their own posts."

  Scenario: follow --post with no host account gets no reply
    Given no friendlymail user exists for "phil@test.com"
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow --post 261" to "phil@test.com"
    Then friendlymail sends no reply

  Scenario: Bare follow and follow <address> are unchanged
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow dave@test.com" to "phil@test.com"
    Then the reply body contains "follow: Permission denied"
    And "kath@test.com" follows no posts

  Scenario: A follower lists the posts they follow
    Given "kath@test.com" follows post "261"
    And "kath@test.com" follows post "263"
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow --posts" to "phil@test.com"
    Then the reply has X-friendlymail messageType "follow_response"
    And the reply body contains "You are following 2 posts by Phil L:"
    And the reply body contains '1. 261  "hello, world"'
    And the reply body contains "Unfollow: mailto:phil@test.com?subject=Fm&body=%24%20unfollow%20--post%20261"
    And the reply body contains '2. 263  "lunch at noon?"'
    And the reply has an HTML part

  Scenario Outline: The post list heading follows the count
    Given "kath@test.com" follows <count> posts
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow --posts" to "phil@test.com"
    Then the reply body contains "<heading>"

    Examples:
      | count | heading                              |
      | 0     | You are following 0 posts by Phil L: |
      | 1     | You are following 1 post by Phil L:  |

  Scenario: A post followed by commenting is listed
    Given "kath@test.com" has commented on post "261"
    When "kath@test.com" sends a message with subject "Fm" and body "$ follow --posts" to "phil@test.com"
    Then the reply body contains '1. 261  "hello, world"'

  Scenario: follow --posts is limited to followers
    When "dave@test.com" sends a message with subject "Fm" and body "$ follow --posts" to "phil@test.com"
    Then the reply body contains "follow: Permission denied"
    When "phil@test.com" sends a message with subject "Fm" and body "$ follow --posts" to "phil@test.com"
    Then the reply body contains "follow: Fatal: the host receives every comment on their own posts."

  Scenario: A follower unfollows a post
    Given "kath@test.com" follows post "261"
    When "kath@test.com" sends a message with subject "Fm" and body "$ unfollow --post 261" to "phil@test.com"
    Then the reply has X-friendlymail messageType "unfollow_response"
    And the reply body contains "unfollow: You are no longer following post 261."
    And the reply has an HTML part
    And "kath@test.com" follows no posts
    And "kath@test.com" is still a follower of "phil@test.com"
    And no message is sent to "phil@test.com"

  Scenario: Unfollowing a post that is not followed gives the same reply
    When "kath@test.com" sends a message with subject "Fm" and body "$ unfollow --post 261" to "phil@test.com"
    Then the reply body contains "unfollow: You are no longer following post 261."

  Scenario Outline: unfollow --post with a missing or unknown post ID
    When "kath@test.com" sends a message with subject "Fm" and body "<command>" to "phil@test.com"
    Then the reply body contains "<result>"

    Examples:
      | command                  | result                                   |
      | $ unfollow --post        | unfollow: Fatal: a post ID is required.  |
      | $ unfollow --post 2FFF   | unfollow: Fatal: no post with ID 2FFF.   |

  Scenario: unfollow --post is limited to followers
    When "dave@test.com" sends a message with subject "Fm" and body "$ unfollow --post 261" to "phil@test.com"
    Then the reply body contains "unfollow: Permission denied"
    When "phil@test.com" sends a message with subject "Fm" and body "$ unfollow --post 261" to "phil@test.com"
    Then the reply body contains "unfollow: Fatal: the host receives every comment on their own posts."

  Scenario: Commenting again after unfollowing a post follows it again
    Given "kath@test.com" has unfollowed post "261"
    When "kath@test.com" sends a message with subject "Fm Comment 💬:261" and body "one more thing" to "phil@test.com"
    Then "kath@test.com" follows post "261"

  Scenario: Unfollowing the host ends all post follows
    Given "kath@test.com" follows post "261"
    When "kath@test.com" sends a message with subject "Fm" and body "$ unfollow" to "phil@test.com"
    Then "kath@test.com" follows no posts

  Scenario: Removing a follower ends their post follows
    Given "kath@test.com" follows post "261"
    When "phil@test.com" sends a message with subject "Fm" and body "$ follow --remove kath@test.com" to "phil@test.com"
    Then "kath@test.com" follows no posts

  Scenario: Blocking an address ends its post follows
    Given "kath@test.com" follows post "261"
    When "phil@test.com" sends a message with subject "Fm" and body "$ block kath@test.com" to "phil@test.com"
    Then "kath@test.com" follows no posts

  Scenario: Post follows are not restored when a removed follower follows the host again
    Given "kath@test.com" follows post "261"
    And "phil@test.com" has removed the follower "kath@test.com"
    And "kath@test.com" is a follower of "phil@test.com" again
    Then "kath@test.com" follows no posts
```
