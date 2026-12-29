'use strict';
/**
 * Example data for every message friendlymail sends that the requirements docs show.
 * Each entry: { dir, name, template, data, headers }
 *   - docs/<dir>/<name>.html is rendered from docs/templates/html/<template>.html with `data` (skipped when dir is null);
 *   - the plain-text example block marked `<!-- example:text <name> -->` in docs/**.md is rendered from
 *     docs/templates/text/<template>.txt with the same `data`, under the message `headers`.
 * The data mirrors the example messages in the docs (host phil@test.com, follower kath@test.com).
 */
const HOST = 'phil@test.com';
const HOST_NAME = 'Phil L';
const WHEN = 'Jun 1 at 9:15 AM';
const BLUE = '#3b82f6';
const GREEN = '#10b981';

const COMMANDS = ['help', 'adduser', 'invite', 'invite --addfollower', 'invite --revoke', 'invite --show', 'follow', 'follow --show',
  'follow --pending', 'follow --approve', 'follow --decline', 'follow --remove', 'follow --post', 'follow --posts', 'unfollow',
  'unfollow --post', 'block', 'block --show', 'unblock', 'usermod --profile-pic'];

/** Placeholder profile picture (inline SVG), used for the usermod example. */
const AVATAR = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"><rect width="128" height="128" fill="#30363d"/><circle cx="64" cy="48" r="22" fill="#8b949e"/><rect x="24" y="78" width="80" height="50" rx="25" fill="#8b949e"/></svg>');

/** Placeholder photo (inline SVG), used for the photo post example. */
const PHOTO = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="520" height="347" viewBox="0 0 520 347"><rect width="520" height="347" fill="#d1d5db"/>' +
  '<circle cx="390" cy="95" r="34" fill="#f9fafb"/><path d="M0 347 L170 150 L290 270 L360 200 L520 347 Z" fill="#9ca3af"/>' +
  '<text x="260" y="330" font-family="Helvetica,Arial,sans-serif" font-size="16" fill="#4b5563" text-anchor="middle">placeholder photo</text></svg>');

const PHIL = `${HOST_NAME} <${HOST}>`;
const KATH = 'Kath L <kath@test.com>';
const DAVE = 'Dave K <dave@test.com>';
const xfm = (messageType, extra) => `X-friendlymail: ${JSON.stringify(Object.assign({ messageType }, extra))}`;
/** Headers of a reply or notification sent by friendlymail: From friendlymail <host>, subject Fm unless given. */
const reply = (to, messageType, subject = 'Fm') => [`From: friendlymail <${HOST}>`, `Subject: ${subject}`, `To: ${to}`].concat(messageType ? [xfm(messageType)] : []);
/** Headers of a message sent on behalf of a person ("<name> (via friendlymail)"); `x` is the raw X-friendlymail value. */
const via = (name, subject, to, x) => [`From: ${name} (via friendlymail) <${HOST}>`, `Subject: ${subject}`, `To: ${to}`, `X-friendlymail: ${x}`];
/** Reply token of the example post, create message <post-261@test.com> (derivation: message-basics.md, "Tagged reply addresses"). */
const POST_TOKEN = require('crypto').createHash('sha256').update('fm-reply-v1:post-261@test.com').digest();
const base32 = bytes => BigInt('0x' + bytes.toString('hex')).toString(32).padStart(16, '0')
  .replace(/./g, c => 'abcdefghijklmnopqrstuvwxyz234567'[parseInt(c, 32)]);
/** Like `via`, for a notification about that post: adds the tagged Reply-To address. */
const replyable = (name, subject, to, x) => {
  const token = base32(POST_TOKEN.subarray(0, 10));
  const [from, ...rest] = via(name, subject, to, x);
  return [from, `Reply-To: friendlymail <phil+fm-${token}@test.com>`, ...rest];
};

/** Message headers of each example, by name. */
const HEADERS = {
  'invite-reply': reply(PHIL, 'invite'),
  'invite-fatal-no-account': reply(PHIL, 'invite'),
  'invite-permission-denied': reply(KATH, 'invite'),
  'invite-fatal-invalid-address': reply(PHIL, 'invite'),
  'invite-addfollower-reply': reply(PHIL, 'invite'),
  'invite-addfollower-permission-denied': reply(KATH, 'invite'),
  'invite-addfollower-fatal-no-account': reply(PHIL, 'invite'),
  'follow-accepted': reply(KATH, 'follow_response'),
  'follow-pending': reply(KATH, 'follow_response'),
  'follow-permission-denied': reply(KATH, 'follow_response'),
  'follow-approve': reply(PHIL, 'follow_response'),
  'follow-decline': reply(PHIL, 'follow_response'),
  'follow-approve-no-pending': reply(PHIL, 'follow_response'),
  'follow-approve-permission-denied': reply(KATH, 'follow_response'),
  'follow-approve-fatal-invalid-address': reply(PHIL, 'follow_response'),
  'follow-address-reply': reply(PHIL, 'follow_response'),
  'follow-address-fatal-self': reply(PHIL, 'follow_response'),
  'follow-address-fatal-invalid-address': reply(PHIL, 'follow_response'),
  'follow-show': reply(KATH, 'follow_response'),
  'follow-show-permission-denied': reply(KATH, 'follow_response'),
  'unfollow': reply(KATH, 'unfollow_response'),
  'unfollow-permission-denied': reply(KATH, 'unfollow_response'),
  'unfollow-address-reply': reply(PHIL, 'unfollow_response'),
  'unfollow-address-fatal-invalid-address': reply(PHIL, 'unfollow_response'),
  'follow-post-reply': reply(KATH, 'follow_response'),
  'follow-post-fatal-unknown': reply(KATH, 'follow_response'),
  'follow-post-fatal-missing': reply(KATH, 'follow_response'),
  'follow-post-fatal-host': reply(PHIL, 'follow_response'),
  'follow-post-permission-denied': reply(DAVE, 'follow_response'),
  'follow-posts-list': reply(KATH, 'follow_response'),
  'follow-posts-permission-denied': reply(DAVE, 'follow_response'),
  'unfollow-post-reply': reply(KATH, 'unfollow_response'),
  'unfollow-post-fatal-unknown': reply(KATH, 'unfollow_response'),
  'unfollow-post-permission-denied': reply(DAVE, 'unfollow_response'),
  'follow-pending-list': reply(PHIL, 'follow_response'),
  'follow-remove-reply': reply(PHIL, 'follow_response'),
  'follow-remove-fatal-not-follower': reply(PHIL, 'follow_response'),
  'follow-remove-permission-denied': reply(KATH, 'follow_response'),
  'block-reply': reply(PHIL, 'block_response'),
  'block-already': reply(PHIL, 'block_response'),
  'block-fatal-self': reply(PHIL, 'block_response'),
  'block-permission-denied': reply(KATH, 'block_response'),
  'unblock-reply': reply(PHIL, 'block_response'),
  'unblock-fatal-not-blocked': reply(PHIL, 'block_response'),
  'block-show': reply(PHIL, 'block_response'),
  'invite-fatal-blocked': reply(PHIL, 'invite'),
  'invite-revoke-reply': reply(PHIL, 'invite'),
  'invite-revoke-fatal-none': reply(PHIL, 'invite'),
  'invite-show': reply(PHIL, 'invite'),
  'adduser-success': reply(PHIL, 'adduser_response'),
  'adduser-permission-denied': reply(KATH, 'adduser_response'),
  'adduser-fatal': reply(PHIL, 'adduser_response'),
  'command-not-found': reply(PHIL, 'command_not_found'),
  'help-adduser': reply(KATH, 'help'),
  'help-unknown-topic': reply(KATH, 'help'),
  'usermod-success': reply(PHIL, 'usermod_response'),
  'usermod-permission-denied': reply(KATH, 'usermod_response'),
  'usermod-no-attachment': reply(PHIL, 'usermod_response'),
  'usermod-no-account': reply(PHIL, 'usermod_response'),
  'invite-message': via(HOST_NAME, `${HOST_NAME} wants you to follow them on friendlymail`, '<kath@test.com>', '{"messageType":"invite"}'),
  'invite-addfollower-follower-message': via(HOST_NAME, `${HOST_NAME} has added you as a follower on friendlymail`, '<kath@test.com>', '{"messageType":"invite"}'),
  'post-notification': replyable(HOST_NAME, 'New post: "hello, world"', KATH, '{"messageType":"new_post_notification","postData":{"refId":"261","author":"phil@test.com","content":"hello, world","type":"text", ...},"replyPost":"<post-261@test.com>"}'),
  'post-photo-notification': via(HOST_NAME, 'New post from Phil L', KATH, '{"messageType":"new_post_notification","postData":{"refId":"261","type":"image", ...}}'),
  'invite-message-no-posts': via(HOST_NAME, `${HOST_NAME} wants you to follow them on friendlymail`, '<kath@test.com>', '{"messageType":"invite"}'),
  'like-notification': via('Kath L', 'Kath L liked your post...', PHIL, '{"messageType":"new_like_notification"}'),
  'comment-notification': replyable('Kath L', 'New comment: "hello, universe!"', PHIL, '{"messageType":"new_comment_notification","postData":{"refId":"262","type":"text", ...},"replyPost":"<post-261@test.com>"}'),
  'followed-comment-notification': replyable('Kath L', 'New comment: "hello, universe!"', DAVE, '{"messageType":"followed_post_comment_notification","postData":{"refId":"263","type":"text", ...},"replyPost":"<post-261@test.com>"}'),
  'new-follower-notification': reply(PHIL, 'new_follower_notification', 'friendlymail: Kath L is now following you'),
  'new-follower-request-notification': reply(PHIL, 'new_follower_request_notification', 'friendlymail: Kath L wants to follow you'),
  'now-following-notification': reply(KATH, 'now_following_notification', 'friendlymail: Phil L accepted your follow request'),
  'help': [`From: friendlymail <${HOST}>`, 'Subject: Fm', `To: ${PHIL}`, xfm('help', { inReplyTo: '<id of the help command message>' })],
  'welcome': reply(PHIL, 'welcome', 'Welcome to friendlymail!'),
};

const button = cmd => ({ label: `$ ${cmd}`, cmd });
const helpButtons = [button('help')];
COMMANDS.slice(1).forEach(c => { helpButtons.push(button(c)); helpButtons.push(button(`help ${c}`)); });

const entries = [];
const add = (dir, name, template, data) => {
  if (!HEADERS[name]) throw new Error(`example-data: no headers for ${name}`);
  entries.push({ dir, name, template, headers: HEADERS[name], data: Object.assign({ host_email: HOST }, data) });
};

// ── Welcome message (docs/welcome-message.md; no HTML example) ───────────────
add(null, 'welcome', 'welcome', { version: '0.0.1' });

// ── Command replies (docs/commands) ──────────────────────────────────────────
const CMD = 'commands/html';
add(CMD, 'help', 'help', { title: 'friendlymail help', version_line: 'friendlymail: friendlymail, version 0.0.1', buttons: helpButtons });
add(CMD, 'help-adduser', 'help_topic', {
  title: 'friendlymail help', request: '$ help adduser', topic: 'adduser', usage: '$ adduser',
  description: 'Create the friendlymail user account for this host. An account is required for posting.',
  permission: 'Only the host may use this command. An account can be created only once.', buttons: [button('adduser')],
});
add(CMD, 'help-unknown-topic', 'help_unknown_topic', { title: 'friendlymail help', request: '$ help bogus', text: "help: no help topics match `bogus'." });
add(CMD, 'adduser-success', 'adduser_success', { title: 'friendlymail adduser', name: HOST_NAME, email: HOST, create_post_query: 'Hello%2C+world' });
add(CMD, 'adduser-permission-denied', 'command_reply', { title: 'friendlymail adduser', command: '$ adduser', lines: [{ text: 'adduser: Permission denied' }] });
add(CMD, 'adduser-fatal', 'command_reply', { title: 'friendlymail adduser', command: '$ adduser', lines: [{ text: `adduser: Fatal: a friendlymail user already exists for ${HOST}` }] });
add(CMD, 'command-not-found', 'command_reply', { title: 'friendlymail command not found', lines: [{ text: 'friendlymail: command not found: hello, world' }] });
add(CMD, 'usermod-success', 'usermod_success', { title: 'friendlymail usermod', result: 'usermod: Profile pic set to linus.jpeg.', profile_pic_src: AVATAR });
add(CMD, 'usermod-permission-denied', 'command_reply', { title: 'friendlymail usermod', command: '$ usermod --profile-pic', lines: [{ text: 'usermod: Permission denied' }] });
add(CMD, 'usermod-no-attachment', 'command_reply', { title: 'friendlymail usermod', command: '$ usermod --profile-pic', lines: [{ text: 'usermod: Fatal: a photo attachment is required.' }] });
add(CMD, 'usermod-no-account', 'command_reply', { title: 'friendlymail usermod', command: '$ usermod --profile-pic', lines: [{ text: 'usermod: Fatal: a friendlymail user account is required for this command.' }] });

// ── Followers and invites (docs/followers-and-invites.md) ────────────────────
const FI = 'html/followers-and-invites';
// [file, command word, echoed command, result line(s)]
const replies = [
  ['invite-reply', 'invite', '$ invite kath@test.com', ['invite: Invitation sent to kath@test.com']],
  ['invite-permission-denied', 'invite', '$ invite dave@test.com', ['invite: Permission denied']],
  ['invite-fatal-invalid-address', 'invite', '$ invite not-mail', ['invite: Fatal: a valid email address is required.']],
  ['invite-fatal-no-account', 'invite', '$ invite kath@test.com', ['invite: Fatal: a friendlymail user account is required for this command.']],
  ['invite-addfollower-reply', 'invite', '$ invite --addfollower kath@test.com', ['invite: kath@test.com is now following you.']],
  ['invite-addfollower-permission-denied', 'invite', '$ invite --addfollower dave@test.com', ['invite: Permission denied']],
  ['invite-addfollower-fatal-no-account', 'invite', '$ invite --addfollower kath@test.com', ['invite: Fatal: a friendlymail user account is required for this command.']],
  ['follow-accepted', 'follow', '$ follow', ['follow: You are now following phil@test.com.']],
  ['follow-pending', 'follow', '$ follow', ['follow: A follow request has been sent to phil@test.com.']],
  ['follow-permission-denied', 'follow', '$ follow dave@test.com', ['follow: Permission denied']],
  ['follow-approve', 'follow', '$ follow --approve kath@test.com', ['follow: kath@test.com is now following you.']],
  ['follow-decline', 'follow', '$ follow --decline kath@test.com', ['follow: Follow request from kath@test.com declined.']],
  ['follow-approve-no-pending', 'follow', '$ follow --approve dave@test.com', ['follow: Fatal: no pending follow request from dave@test.com.']],
  ['follow-approve-permission-denied', 'follow', '$ follow --approve kath@test.com', ['follow: Permission denied']],
  ['follow-approve-fatal-invalid-address', 'follow', '$ follow --approve', ['follow: Fatal: a valid email address is required.']],
  ['follow-address-reply', 'follow', '$ follow kath@test.com', ['follow: A follow request has been sent to kath@test.com.']],
  ['follow-address-fatal-self', 'follow', '$ follow phil@test.com', ['follow: Fatal: you cannot follow yourself.']],
  ['follow-address-fatal-invalid-address', 'follow', '$ follow not-mail', ['follow: Fatal: a valid email address is required.']],
  ['follow-show', 'follow', '$ follow --show', ['Phil L has 1 follower:', { text: '1. Kath L          <kath@test.com>', pre: true }]],
  ['follow-show-permission-denied', 'follow', '$ follow --show', ['follow: Permission denied']],
  ['unfollow', 'unfollow', '$ unfollow', ['unfollow: You are no longer following phil@test.com.']],
  ['unfollow-permission-denied', 'unfollow', '$ unfollow dave@test.com', ['unfollow: Permission denied']],
  ['unfollow-address-reply', 'unfollow', '$ unfollow kath@test.com', ['unfollow: You are no longer following kath@test.com.']],
  ['unfollow-address-fatal-invalid-address', 'unfollow', '$ unfollow not-mail', ['unfollow: Fatal: a valid email address is required.']],
  ['follow-post-reply', 'follow', '$ follow --post 261', ['follow: You are now following post 261: "hello, world"']],
  ['follow-post-fatal-unknown', 'follow', '$ follow --post 2FFF', ['follow: Fatal: no post with ID 2FFF.']],
  ['follow-post-fatal-missing', 'follow', '$ follow --post', ['follow: Fatal: a post ID is required. To list the posts you follow, use $ follow --posts.']],
  ['follow-post-fatal-host', 'follow', '$ follow --post 261', ['follow: Fatal: the host receives every comment on their own posts.']],
  ['follow-post-permission-denied', 'follow', '$ follow --post 261', ['follow: Permission denied']],
  ['follow-posts-permission-denied', 'follow', '$ follow --posts', ['follow: Permission denied']],
  ['unfollow-post-reply', 'unfollow', '$ unfollow --post 261', ['unfollow: You are no longer following post 261.']],
  ['unfollow-post-fatal-unknown', 'unfollow', '$ unfollow --post 2FFF', ['unfollow: Fatal: no post with ID 2FFF.']],
  ['unfollow-post-permission-denied', 'unfollow', '$ unfollow --post 261', ['unfollow: Permission denied']],
  ['block-reply', 'block', '$ block dave@test.com', ['block: dave@test.com is now blocked.']],
  ['block-already', 'block', '$ block dave@test.com', ['block: dave@test.com is already blocked.']],
  ['block-fatal-self', 'block', '$ block phil@test.com', ['block: Fatal: you cannot block yourself.']],
  ['block-permission-denied', 'block', '$ block dave@test.com', ['block: Permission denied']],
  ['unblock-reply', 'unblock', '$ unblock dave@test.com', ['unblock: dave@test.com is no longer blocked.']],
  ['unblock-fatal-not-blocked', 'unblock', '$ unblock kath@test.com', ['unblock: Fatal: kath@test.com is not blocked.']],
  ['invite-fatal-blocked', 'invite', '$ invite dave@test.com', ['invite: Fatal: dave@test.com is blocked. Use $ unblock dave@test.com first.']],
  ['follow-remove-reply', 'follow', '$ follow --remove kath@test.com', ['follow: kath@test.com is no longer following you.']],
  ['follow-remove-fatal-not-follower', 'follow', '$ follow --remove dave@test.com', ['follow: Fatal: dave@test.com is not a follower.']],
  ['follow-remove-permission-denied', 'follow', '$ follow --remove kath@test.com', ['follow: Permission denied']],
  ['invite-revoke-reply', 'invite', '$ invite --revoke kath@test.com', ['invite: Invitation to kath@test.com revoked.']],
  ['invite-revoke-fatal-none', 'invite', '$ invite --revoke dave@test.com', ['invite: Fatal: no outstanding invitation for dave@test.com.']],
];
for (const [name, word, command, lines] of replies) {
  add(FI, name, 'command_reply', { title: `friendlymail ${word}`, command, lines: lines.map(l => (typeof l === 'string' ? { text: l } : l)) });
}
// Replies that list entries with action links: [file, command word, echoed command, heading, entries[{text, links[{label, cmd}]}]]
const lists = [
  ['follow-pending-list', 'follow', '$ follow --pending', 'Phil L has 1 pending follow request:',
    [{ text: '1. Kath L          <kath@test.com>', links: [{ label: 'Approve', cmd: 'follow --approve kath@test.com' }, { label: 'Decline', cmd: 'follow --decline kath@test.com' }] }]],
  ['invite-show', 'invite', '$ invite --show', 'Phil L has 1 outstanding invitation:',
    [{ text: '1. dave@test.com', links: [{ label: 'Revoke', cmd: 'invite --revoke dave@test.com' }] }]],
  ['follow-posts-list', 'follow', '$ follow --posts', 'You are following 2 posts by Phil L:',
    [{ text: '1. 261  "hello, world"', links: [{ label: 'Unfollow', cmd: 'unfollow --post 261' }] },
      { text: '2. 263  "lunch at noon?"', links: [{ label: 'Unfollow', cmd: 'unfollow --post 263' }] }]],
  ['block-show', 'block', '$ block --show', 'Phil L has 1 blocked address:',
    [{ text: '1. Dave L          <dave@test.com>', links: [{ label: 'Unblock', cmd: 'unblock dave@test.com' }] }]],
];
for (const [name, word, command, heading, ents] of lists) {
  add(FI, name, 'command_reply', { title: `friendlymail ${word}`, command, heading, entries: ents });
}
const inviteBase = { title: `${HOST_NAME} wants you to follow them on friendlymail`, host_name: HOST_NAME, initial: 'P' };
add(FI, 'invite-message', 'invite_message', Object.assign({ has_post: true, post_body: 'hello, world', post_date: WHEN }, inviteBase));
add(FI, 'invite-message-no-posts', 'invite_message', inviteBase);
add(FI, 'invite-addfollower-follower-message', 'follower_added', { title: `${HOST_NAME} has added you as a follower on friendlymail`, host_name: HOST_NAME, email: 'kath@test.com', initial: 'P' });

// ── Create messages (docs/create-messages.md) ────────────────────────────────
const CM = 'html/create-messages';
const person = { host: { name: HOST_NAME, initial: 'P', color: '#1DA1F2' }, kath: { name: 'Kath L', initial: 'K', color: BLUE }, dave: { name: 'Dave K', initial: 'D', color: GREEN } };
const said = (p, text) => Object.assign({ text, avatar_src: '' }, p);
const postBase = { accepts_reply: true, host_name: HOST_NAME, name: HOST_NAME, email: HOST, initial: 'P', header: `${HOST_NAME} --> posted:`, date: WHEN, like_ref: '261', comment_ref: '261' };
add(CM, 'post-notification', 'post_notification', Object.assign({ title: 'New post: "hello, world"', body: 'hello, world' }, postBase));
add(CM, 'post-photo-notification', 'post_notification', Object.assign({ title: 'New post from Phil L', photo_src: PHOTO }, postBase));
add(CM, 'like-notification', 'like_notification', {
  title: 'Kath L liked your post...', header: 'Kath L --> liked your post.',
  thread: [said(person.host, 'hello, world'), said(person.kath, '❤️')],
});
add(CM, 'comment-notification', 'comment_notification', {
  accepts_reply: true, title: 'New comment: "hello, universe!"', header: 'Kath L --> commented on your post:', comment: 'hello, universe!', date: WHEN,
  like_ref: '262', comment_ref: '261',
  thread: [said(person.host, 'hello, world'), said(person.kath, 'hello, universe!')],
});
add(CM, 'followed-comment-notification', 'comment_notification', {
  accepts_reply: true, title: 'New comment: "hello, universe!"', header: "Kath L --> commented on Phil L's post:", comment: 'hello, universe!', date: WHEN,
  like_ref: '263', comment_ref: '261', unfollow_ref: '261',
  thread: [said(person.host, 'hello, world'), said(person.dave, 'nice!'), said(person.kath, 'hello, universe!')],
});

// ── Notification messages (docs/notification-messages.md) ────────────────────
const NM = 'html/notification-messages';
add(NM, 'new-follower-notification', 'new_follower', { title: 'friendlymail: Kath L is now following you', name: 'Kath L' });
add(NM, 'new-follower-request-notification', 'follower_request', {
  title: 'friendlymail: Kath L wants to follow you', name: 'Kath L', email: 'kath@test.com',
  actions: [{ label: 'Approve', cmd: 'follow --approve kath@test.com' }, { label: 'Decline', cmd: 'follow --decline kath@test.com' }],
});
add(NM, 'now-following-notification', 'now_following', { title: 'friendlymail: Phil L accepted your follow request', name: HOST_NAME });

module.exports = entries;
