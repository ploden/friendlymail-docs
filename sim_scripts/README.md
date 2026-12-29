# Sample sims

A sim is a script of friendlymail actions, such as creating an account, inviting someone or commenting on a post. The local simulator plays it on disk, with no mail server, and writes every message to a mailbox folder you can read afterwards.

Each participant in a sim has a role:

- `host`: the host user, who runs friendlymail.
- `fm-user-N`: someone else who runs their own friendlymail.
- `non-fm-user-N`: someone else who only has a mailbox and an ordinary mail program.

The rules for roles, commands, waits and step numbers are in [simulator-and-tools.md](../simulator-and-tools.md#participants-and-roles).

The people in these sims are:

| Person | Address | Roles |
|---|---|---|
| Phil L | `phil@test.com` | `host` |
| Alice Johnson (user 1) | `alice@test.com` | `fm-user-1` or `non-fm-user-1` |
| Bob Smith (user 2) | `bob@test.com` | `fm-user-2` or `non-fm-user-2` |

## How to run a sim

Run every command from the project root of the code, where this folder is `friendlymail-docs/sim_scripts/`. Each role reads `local_sim_config_<role>.txt` in the project root.

> **WARNING: at startup the `host` role deletes `--data-dir` and everything in it, recursively and without asking.** Only point it at a directory used for sim output.

### One role

```bash
OUT=sim_output/help

npx tsx run-live-sim.ts --local --host-config local_sim_config_host.txt \
  --role host --data-dir "$OUT" friendlymail-docs/sim_scripts/help/help.sim
```

### Two roles

Run one instance per role, at the same time, with the same `--data-dir`. Start `host` first.

```bash
SIM=friendlymail-docs/sim_scripts/accept_invite/accept_invite.sim
OUT=sim_output/accept_invite

npx tsx run-live-sim.ts --local --host-config local_sim_config_host.txt \
  --role host --data-dir "$OUT" "$SIM" &
sleep 1
npx tsx run-live-sim.ts --local --host-config local_sim_config_fm-user-1.txt \
  --role fm-user-1 --data-dir "$OUT" "$SIM" &
wait
```

### Three roles

```bash
SIM=friendlymail-docs/sim_scripts/comment_thread/comment_thread.sim
OUT=sim_output/comment_thread

npx tsx run-live-sim.ts --local --host-config local_sim_config_host.txt \
  --role host --data-dir "$OUT" "$SIM" &
sleep 1
npx tsx run-live-sim.ts --local --host-config local_sim_config_fm-user-1.txt \
  --role fm-user-1 --data-dir "$OUT" "$SIM" &
npx tsx run-live-sim.ts --local --host-config local_sim_config_non-fm-user-2.txt \
  --role non-fm-user-2 --data-dir "$OUT" "$SIM" &
wait
```

Each instance prints `Sim complete.` when it finishes. With several roles their lines are mixed together.

### Read the results

The messages are in `<data-dir>/<address>/Inbox/` and `Sent/`. To browse them, build a viewer page after the run and open `<data-dir>/index.html`:

```bash
node .claude/skills/run-live-sim/build-viewer.mjs "$OUT"
```

### The interactive simulator

`interactive_basics` has no roles and does not use the local simulator. Run it like this:

```bash
npm run process -- --host-email phil@test.com --host-name "Phil L" \
  --script friendlymail-docs/sim_scripts/interactive_basics/interactive_basics.sim
```

It prints what it sends and saves it under `simulator/`. It empties `simulator/sent/` and `simulator/received/` at startup.

## Pick a sim

| Sim | Use case | Roles |
|---|---|---|
| [`help`](#help) | Ask for help | `host` |
| [`interactive_basics`](#interactive_basics) | Tour of the interactive simulator | none (interactive) |
| [`adduser_set_profile_pic`](#adduser_set_profile_pic) | Set up an account with a profile pic and post a photo | `host` |
| [`accept_invite`](#accept_invite) | Invite a friend who runs friendlymail | `host`, `fm-user-1` |
| [`add_follower_directly`](#add_follower_directly) | Add a follower with nothing for them to accept | `host`, `non-fm-user-1` |
| [`approve_follow_request`](#approve_follow_request) | Approve an uninvited follow | `host`, `fm-user-1` |
| [`decline_follow_request`](#decline_follow_request) | Decline an uninvited follow | `host`, `fm-user-1`, `non-fm-user-2` |
| [`follow_each_other`](#follow_each_other) | Two friends follow each other | `host`, `fm-user-1` |
| [`adduser_send_invite_create_post`](#adduser_send_invite_create_post) | Invite, follow, post and comment | `host`, `non-fm-user-1` |
| [`share_photo_post`](#share_photo_post) | Share a photo | `host`, `fm-user-1`, `non-fm-user-2` |
| [`like_post`](#like_post) | Like a post (2026 only) | `host`, `non-fm-user-1`, `fm-user-2` |
| [`comment_thread`](#comment_thread) | Talk in the comments | `host`, `fm-user-1`, `non-fm-user-2` |
| [`unfollow_host`](#unfollow_host) | A follower leaves | `host`, `fm-user-1`, `non-fm-user-2` |
| [`block_follower`](#block_follower) | Block someone | `host`, `fm-user-1`, `non-fm-user-2` |
| [`view_follower_list`](#view_follower_list) | See who follows | `host`, `fm-user-1`, `non-fm-user-2` |

The expected outcomes below leave out what every sim has in common:

- The host and each `fm-user` get a Welcome Message from their own friendlymail. A `non-fm-user` never does.
- Whoever runs `$ adduser` gets a reply saying the account was added.
- The host gets their own copy of each new post notification.

"Hello" mails are ordinary emails between the participants. friendlymail ignores them. A script sends one so that another participant waits until the moment is right.

## Getting started

### help

1. The host asks `$ help`, then `$ help adduser`. No account is created.

**Expected:** the host gets the two help replies.

### interactive_basics

1. The host creates an account.
2. The host adds Alice as a follower and posts "hello, world".
3. A reply from Alice comments on the post.
4. The script shows the drafts and quits.

**Expected:** Alice gets the "added you as a follower" message and the post. Phil gets the command replies, his copy of the post and a comment notification. The drafts list is empty.

### adduser_set_profile_pic

1. The host creates an account.
2. The host sets a profile pic with `$ usermod --profile-pic`.
3. The host posts "look at this" with a photo.

**Expected:** the host gets the profile pic reply and their copy of the post, with the photo and the profile pic. There is nobody else to notify. The picture used is a plain blue rectangle.

## Gaining followers

### accept_invite

1. The host creates an account and invites Alice.
2. Alice creates her own account, waits for the invitation and sends `$ follow`.

**Expected:** Alice gets the invitation and "You are now following". Phil gets "Invitation sent" and a new follower notification. No approval is asked, because Alice was invited.

### add_follower_directly

1. The host creates an account and runs `$ invite --addfollower` for Alice.
2. The host posts.

**Expected:** Alice gets "Phil L has added you as a follower" and then the post, without sending anything. Phil gets the confirmation and no new follower notification.

### approve_follow_request

1. The host creates an account and sends Alice a "Hello" mail.
2. Alice, who was not invited, sends `$ follow`.
3. The host approves with `$ follow --approve`, then posts.

**Expected:** Alice gets "A follow request has been sent", then "accepted your follow request", then the post. Phil gets a follow request notification and the approval confirmation. He gets no new follower notification.

### decline_follow_request

1. The host creates an account, adds Alice as a follower and sends Bob a "Hello" mail.
2. Bob sends `$ follow`.
3. The host declines with `$ follow --decline`, then posts.

**Expected:** Bob gets "A follow request has been sent" and no other friendlymail message: no notice of the decline and no post. Alice gets the post. Phil gets the request notification and the decline confirmation.

### follow_each_other

1. The host invites Alice, and Alice, who runs friendlymail, follows.
2. The host sends `$ follow alice@test.com` and then a "Hello" mail.
3. Alice approves the request.
4. The host posts. Alice waits for that post, then posts too.

**Expected:** Phil gets a new follower notification, "A follow request has been sent", "Alice Johnson accepted your follow request" and later Alice's post. Alice gets the invitation, "You are now following", a follow request notification, the approval confirmation and Phil's post.

**Known defect:** the `$ follow` that Phil's friendlymail sends to Alice has no display name, so her request notification calls him "Phil" instead of "Phil L".

## Posting and reacting

### adduser_send_invite_create_post

1. The host creates an account, sets a profile pic and invites Alice.
2. Alice sends `$ follow`.
3. The host posts "hello, world".
4. Alice replies to the notification, which makes a comment.

**Expected:** Alice gets the invitation, "You are now following" and the post. The invitation and the post show Phil's profile pic. She gets no Welcome Message and runs no `$ adduser`. Phil gets a new follower notification and a comment notification.

### share_photo_post

1. The host adds Alice and Bob as followers and posts a photo with "look at this".
2. Alice replies with a comment.

**Expected:** Alice and Bob each get the post with the photo (a plain blue rectangle). Phil is notified of the comment. Bob is not, because he does not follow the post.

### like_post

1. The host adds Alice and Bob as followers and posts.
2. Alice sends the Like message for the post.

**Expected:** Phil gets "Alice Johnson liked your post...". Alice gets no reply, and Bob hears nothing about the like.

**Works in 2026 only.** A like names the post by refId, and `like_post_261.txt` holds `261`, the first post of 2026. In another year the like should be dropped, and the host's last wait should time out after 5 minutes.

### comment_thread

1. The host adds Alice and Bob as followers and posts.
2. Alice comments by replying, then mails Bob "I commented on the post".
3. Bob waits for that mail, then comments by replying to the post.
4. The host replies to the latest comment notification.

**Expected:** Phil gets both comment notifications. Alice is notified of Bob's comment and of Phil's answer. Bob is notified of Phil's answer only, not of Alice's earlier comment. Commenting is what makes each of them follow the post.

## Managing followers

### unfollow_host

1. The host adds Alice and Bob as followers and posts.
2. Alice sends `$ unfollow`.
3. The host posts "lunch at noon?".

**Expected:** Alice gets the first post and "You are no longer following", and not the second post. Bob gets both. Phil is not notified of the unfollow.

### block_follower

1. The host adds Alice and Bob as followers and posts.
2. Bob comments.
3. The host runs `$ block` for Bob and sends him a "Hello" mail.
4. Bob comments again and sends `$ follow`.
5. The host posts "lunch at noon?".

**Expected:** Phil is notified of Bob's first comment only, gets the block confirmation and gets no follow request. After the block, friendlymail sends Bob nothing: no notice, no reply and no second post. Alice gets both posts.

### view_follower_list

1. The host adds Alice as a follower and sends Bob a "Hello" mail.
2. Bob, who does not follow, sends `$ follow --show`.
3. Alice sends `$ follow --show`.

**Expected:** Alice gets "Phil L has 1 follower:" listing her. Bob gets "follow: Permission denied". Phil is sent no notification.

## Adding or editing a sim

A sim lives at `sim_scripts/<name>/<name>.sim`. Start it with a comment saying what it shows, which roles to run and what to expect, and add it to this page.

**Step numbers and waits**

- `wait-for-inbound step=N` cannot name a role. N is the sender's step number, so it must be unique among the messages that other roles send to the waiting mailbox. Adding or removing a line changes later numbers, so check every `wait-for-inbound`.
- `wait-for-message` is satisfied by any message of that type already in the Inbox, including an earlier one. The host's copy of its own post counts as a `new_post_notification`.
- The host's friendlymail acts only when the host runs a command. After a `wait-for-inbound`, add `start` so that it processes what arrived.
- A command can arrive before the host has an account or has added a follower. If another role acts first, make it wait for something the host sends afterwards, such as a "Hello" mail.

**Paths**

- In a script, write `friendlymail-docs/sim_messages/<file>`. Paths are relative to the directory the sim is run from.
- An `Attachment` path in a message file is relative to that message file.

**Message files**

- Reuse a file in [`sim_messages/`](../sim_messages/) where one fits. Files for user 2 end in `_user_2`.
- A file used with `reply` needs only `From` and a body.
- Use [placeholders](../simulator-and-tools.md#placeholders) for names and addresses. `approve_host_follow_request.txt` writes `phil@test.com` out, because `[host-email]` includes angle brackets.
- Avoid refIds where you can: they depend on the year.
