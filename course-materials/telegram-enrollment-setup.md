# Telegram enrollment setup

The course Apply button can close automatically at 20 students. This feature is prepared but is not connected to a live group yet.

## Set up the group

1. Create a bot through Telegram's @BotFather. Keep its token private.
2. Add the bot to the course group.
3. Obtain the group's chat ID. Use a numeric ID for private groups; a public supergroup may use its @username.
4. Count every non-student member currently in the group: yourself, other teachers, and bots. Update this number when that membership changes. All other members will be counted as students.
5. Replace the example group invite URL in `data/course.ts`.

## Configure the server

In Cloudflare Workers → portfolio-0206 → Settings → Variables and Secrets, add:

| Setting | Value |
| --- | --- |
| `COURSE_TELEGRAM_BOT_TOKEN` | Bot token, stored as a Secret |
| `COURSE_TELEGRAM_CHAT_ID` | Course group chat ID |
| `COURSE_NON_STUDENT_MEMBERS` | Number of teachers, bots, and other non-students |

For local testing, put the same settings in the ignored `.dev.vars` file and restart Wrangler. Never put the token in browser code, `NEXT_PUBLIC_*`, or Git. Course settings are separate from the contact form's Telegram settings.

## Behavior

- No course token or chat ID configured: existing Apply flow stays available; no member count is displayed.
- Configured with fewer than 20 students: Apply is available and remaining spots are shown.
- At 20 or more students: Apply becomes disabled and says “Class full”; the join panel closes.
- Someone leaves: Apply reopens once the next check shows fewer than 20 students.
- Partial configuration or Telegram failure: applying is temporarily disabled rather than displaying an unverified count.

The page checks when opened, every 30 seconds while visible, and when its window regains focus. A teacher/bot exclusion count that is too large can undercount enrollment; keep it accurate.

This controls the website button. Already shared Telegram invite links still work, and simultaneous joins can exceed 20. Strict admission requires a separate Telegram join-request approval workflow.

## Verify after configuration

Use a separate test group. With a known non-student count, verify the API's student count, then test just below and at capacity. Open the join panel before reaching capacity and confirm the next refresh hides it. Remove a test student and confirm the button reopens. Verify that an invalid token yields “Check back soon” without exposing credentials.

Reference: [Telegram getChatMemberCount](https://core.telegram.org/bots/api#getchatmembercount).
