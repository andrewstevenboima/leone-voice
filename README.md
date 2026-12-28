# Leone Voice

The voice of the silent majority. Inform, educate, empower. A blog and online TV page for the Sierra Leone community.

Plain HTML, CSS and JavaScript with no build step. Stories, photos and messages are kept in Supabase.

| Page | What it does |
|---|---|
| `#home` | Front page |
| `#about` `#what-we-do` | Who Leone Voice is, and its work. The text is in `app.js` |
| `#news` | Every post: news, announcements, culture and voices, with filters. Readers can like, comment and share |
| `#tv` | Live show, next show and recordings |
| `#send` | Anyone can send a story, with or without a name |
| `#studio` | Editors write stories, switch the live show on, approve comments, and read what was sent in |

With `config.js` empty the site runs in preview mode: starter stories, and anything added stays in that one browser. **Do not share it as a public site in that state**, because messages sent in reach nobody.

## Make it real

1. Create a project at supabase.com. Use one that belongs to Leone Voice, not one shared with another product.
2. In **SQL Editor**, paste all of `setup.sql` and run it.
3. In **Authentication**, turn off new sign-ups, then add the editor under **Users** with an email and a strong password.
4. Copy that user's ID and run this in the SQL Editor: `insert into public.editors values ('PASTE-USER-ID');`
5. In `config.js`, paste the project URL and the **publishable** key. Never the secret or `service_role` key.
6. Host the folder on GitHub Pages, Vercel or Netlify.
7. When the site is ready for the public, remove the `robots` line from `index.html` and the `X-Robots-Tag` line from `vercel.json`. They keep the preview out of search engines.

Then open `#studio`, sign in, and write the first story. The starter stories can be added as drafts from there. Check their facts and put them in your own words before publishing.

## Post an update

Open `#studio`, write the headline and text, add a photo, audio or video if there is one, then tap **Publish**. It appears at the top of the front page straight away.

Paste a YouTube, Facebook or TikTok link for most videos. Uploaded audio and clips are limited to 25 MB each, and every play uses the Supabase plan's monthly data allowance.

Until the database is connected, posts everyone can see are added in `starters.js` with a `published_at` date. For a WhatsApp preview of one post, copy `ncra-id-costs.html`, change its words, picture and link, and name it in the post as `share`.

## Likes and comments

Visitors need no account. A comment appears after an editor approves it in **Studio > Comments**, which keeps out spam, insults and private details. Likes count once per browser, so treat the number as a guide, not a vote. In preview both stay on the visitor's own device.

## Go live on YouTube, Facebook and TikTok together

The website does not send video itself. A streaming tool (Restream, StreamYard, or OBS Studio with a multi-stream plugin) sends one camera to every app. Then paste the YouTube or Facebook live link in **Studio > Go live**.

- Facebook and YouTube lives play inside the TV page. The video must be public.
- TikTok blocks its LIVE pages from being shown inside other websites (checked on @leonevoice), so the page shows a button that opens the live. Recorded TikTok videos do play on the site.
- YouTube needs a phone-verified channel, and the first live can take 24 hours to be allowed. Embedding must be allowed on the video.
- Facebook requires an account at least 60 days old, and 100 followers for Pages and professional profiles.
- TikTok decides which accounts get LIVE and a stream key. Check in TikTok LIVE Center.
- Check the current plan of the streaming tool: sending to several places at once is often a paid feature.

## The next show

`event.js` holds the next show. It appears on the front page and TV page, and disappears two hours after it starts. Share `ncra.html`, not the front page: WhatsApp and Facebook then show the poster. Copy that file for each new show. `#tv-demo` shows a sample live show while the site is in preview.

## Changing files

After changing a script or `styles.css`, raise the `?v=` number in `index.html` (and in `app.js` for `studio.js`), so visitors do not get a mix of old and new files.

## Brand

The official logo is in `brand/`. `logo.png` is the largest copy, cut out on a clear background; the others are smaller copies for the header, the studio set, browser tabs and link previews (`share.jpg`). Colours and the studio set in `brand.js` follow the backdrop used on the TikTok lives. After moving to a new domain, change the web address of the preview pictures in `index.html` and `ncra.html`.

## Known limit

Links to a story shared on WhatsApp or Facebook show the general Leone Voice preview, not that story's headline and photo. Fixing it needs a small server function on the host.
