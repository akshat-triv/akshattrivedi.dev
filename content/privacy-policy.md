---
title: Privacy Policy
description: Learn how this website handles visitor information, optional Google sign-in, article engagement, newsletter subscriptions, advertising, and privacy-focused analytics.
---

**Last updated: December 14, 2026**

I respect your privacy. This website is my personal portfolio and technical blog, operated by Akshat Trivedi in India. Its purpose is to share my work, technical articles, projects, and professional experience.

This Privacy Policy explains what information is processed when you visit this website, why it is used, and the choices available to you.

## 1. Website analytics

This website uses [Umami](https://umami.is/), a privacy-focused web analytics platform, to understand how visitors discover and interact with its content.

Depending on the analytics configuration, Umami may collect:

- Pages visited and page titles.
- Visit timestamps, session duration, and navigation patterns.
- Referring websites and campaign information, such as UTM parameters.
- Browser, operating system, device type, screen size, and language.
- Approximate geographical information, such as country, region, or city.
- Basic interaction events, such as clicks on links or buttons, where enabled.

I use this information to understand which articles are useful, measure website traffic, identify content and usability improvements, and evaluate the effectiveness of content shared on other platforms.

Umami's standard analytics tracker does not use tracking cookies. It may process your IP address and browser information to estimate location and generate a pseudonymous visitor or session identifier. Raw IP addresses are not stored as fields in standard Umami analytics records, although infrastructure providers may process or log them for operational and security purposes.

I do not use analytics to build advertising profiles, track you across unrelated websites, or intentionally collect your name, email address, or other directly identifying information. Google Analytics is no longer used on this website.

For further information, see [Umami's documentation](https://docs.umami.is/docs/faq), [metric definitions](https://docs.umami.is/docs/metric-definitions), and [Privacy Policy](https://umami.is/privacy).

## 2. Website security and content delivery (Cloudflare)

This website uses Cloudflare, a third-party service provider, for website security, DNS, and content delivery. This includes protection against malicious traffic, automated bots, and distributed denial-of-service (DDoS) attacks, and improvements to website performance and availability.

Cloudflare may process certain technical information when you access this website, including:

- IP address.
- Browser and device information.
- HTTP request information and headers.
- Approximate geographical location.
- Access timestamps and security-related events.

This information may be processed for the following purposes:

- Detecting and preventing malicious activity.
- Protecting the website against security threats and abuse.
- Providing DNS for the website.
- Improving website performance through caching and content delivery.
- Maintaining website availability and reliability.

Cloudflare may use strictly necessary security cookies or browser verification mechanisms to distinguish legitimate visitors from malicious or automated traffic. These mechanisms are not used by this website for advertising or personalised marketing.

As Cloudflare operates a global network, technical information may be processed outside your country of residence, subject to applicable data protection requirements.

For more information about Cloudflare's data processing practices, please refer to:

- [Cloudflare Privacy Policy](https://www.cloudflare.com/privacypolicy/)
- [Cloudflare Cookie Policy](https://www.cloudflare.com/cookie-policy/)

## 3. Cookies and local storage

This website does not use analytics cookies. Cloudflare may set strictly necessary security cookies, as described in section 2. Browser storage may be used for functional preferences and, when you choose to sign in, session continuity. When article advertising is enabled, Google AdSense and Google's consent messaging may also use cookies or similar local storage, as described in section 8.

Specifically, the browser may store:

- Your selected light or dark theme preference (local storage).
- A Supabase Auth session after you sign in with Google, so you remain signed in across visits until you sign out or the session expires (local storage managed by the Supabase client).
- A short-lived, single-use return intent in `sessionStorage` when you start sign-in from a specific action (for example returning to an article after Google redirects). That intent records only a safe internal path and action type such as signup, like, or comment. It does **not** store access tokens, refresh tokens, or passwords.
- A short-lived newsletter opt-in flag in `sessionStorage` when the sign-in dialog offers a newsletter checkbox and you continue with Google, so the site can complete that preference after the OAuth redirect. It does **not** store your email address in that flag.
- When advertising is active, cookies or similar technologies set by Google for consent messaging, ad delivery, measurement, and (where permitted) personalisation, as described in section 8.

Functional preferences and session values are intended to improve your browsing experience and complete the action you started. Advertising-related storage is governed by your consent choices where required. You can clear locally stored data through your browser settings, and you can sign out from the site header when signed in.

## 4. Website hosting and security

This website is hosted on GitHub Pages. GitHub may collect technical information, including IP addresses and request logs, to deliver the website, maintain its infrastructure, and protect its services against abuse and security threats.

GitHub handles this information in accordance with its own [Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement). Its [GitHub Pages documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) also explains its visitor IP logging practices.

## 5. Community chess feature

When the optional **Your Move** section is enabled, your browser may request the current shared game and cumulative results, and may submit Black moves, through a Supabase-hosted API (Edge Function and Postgres database).

That service processes the technical information needed to operate the shared game, such as request metadata and move payloads (for example the selected squares and revision checks). The public site does not create a chess account for you, and **chess does not require Google sign-in**. Infrastructure providers such as [Supabase](https://supabase.com/) may also process IP addresses and request logs for delivery, security, and abuse prevention, according to their own policies. I do not intentionally store visitor IP addresses in the chess game database for profiling.

I do not use chess feature requests to build advertising profiles, track you across unrelated websites, or intentionally collect your name, email address, or other directly identifying information through this feature. No account is required to view the board or attempt a community move.

For further information, see [Supabase's Privacy Policy](https://supabase.com/privacy).

## 6. Google accounts, article likes, and comments

Reading articles, viewing like totals, and reading comments does **not** require an account. Sign-in is optional and is used only when you choose to like or comment.

### What happens when you sign in

If you continue with Google:

- Authentication is handled by [Google](https://policies.google.com/privacy) and [Supabase Auth](https://supabase.com/privacy).
- I receive identity information needed to operate your account, typically including a stable user identifier and profile metadata such as your display name and profile picture URL provided by Google.
- Your email address may be available to the authentication system for account administration. **Email addresses are not shown publicly** next to likes or comments on this website.

Continuing with Google creates an account on first successful sign-in if one does not already exist. There is no separate registration form on this site.

### Public profile information

When you like or comment while signed in:

- Your **display name** and **profile picture** (when available from Google profile metadata) may appear publicly next to your comments.
- If no profile picture is available, the site may show initials derived from your display name.
- Aggregate like counts are public. Individual like ownership is not listed as a public directory of users.

Comments are stored as plain text. They are displayed as escaped text and are not rendered as HTML.

### Processors

Google (identity provider) and Supabase (authentication, database, and Edge Functions) process information for this feature. Their own privacy policies apply to their services.

### Account deletion and Google access

- You may request deletion of your account and related personal information by emailing the contact address in section 16. Like ownership records are removed when the Auth user is deleted. Comments you posted may remain visible with the author shown as **Deleted user** rather than your previous display name.
- You can also revoke this site's access to your Google account from your Google Account permissions settings. Revoking access does not by itself delete engagement records already stored for this website; contact me if you also want those records removed.

## 7. Newsletter subscriptions

When the optional newsletter is enabled on this website, you may voluntarily submit your email address from the homepage Contact section or the blog index to receive a notification when a new article is published. **No account or Google sign-in is required** to subscribe. When the newsletter is enabled, the Google sign-in dialog may also show a newsletter checkbox (checked by default). If you leave it checked and complete sign-in, your Google account email may be used to subscribe. You can uncheck it before continuing. Subscribing is single opt-in: your address becomes active when the subscribe request succeeds. There is no separate confirmation email in the current version.

### What is collected

- The email address you enter on a newsletter form, or — when you opt in from the Google sign-in dialog — the email address associated with your Google account (normalized for storage and comparison).
- Operational metadata needed to run the feature, such as subscription status, timestamps, and an opaque unsubscribe token.
- Technical request metadata processed by the newsletter API for delivery, security, and abuse prevention (for example rate limiting). Infrastructure providers may process IP addresses and request logs according to their own policies.

I do not intentionally collect your name or other profile fields through the newsletter form alone. Sign-in opt-in uses only the Google account email for the subscription request.

### How it is used and stored

- Your email is stored in a Supabase Postgres database and is accessible to an owner-deployed Supabase Edge Function that handles subscribe, unsubscribe, and article notification requests.
- When a newly published article is detected after a successful site deploy, the Edge Function may send you an email through [Resend](https://resend.com/) from `newsletter@mail.akshattrivedi.dev` (displayed as Akshat Trivedi).
- Notification emails include article preview content (such as title, description, date, tags, cover image, and a short excerpt), a link to read the article on this website, links to this Privacy Policy and the Terms of Use, and an unsubscribe link.
- I do **not** sell or rent newsletter email addresses, or share them for targeted advertising.

### Unsubscribe and choices

- Every notification email includes an unsubscribe link that opens a confirmation page on this website (`/newsletter/unsubscribe`) and deactivates your subscription without requiring you to sign in.
- After you unsubscribe, the row may be retained in a deactivated state (soft delete) for operational integrity; you will not receive further article notifications unless you subscribe again.
- You may also request deletion or other assistance by emailing the contact address in section 16.

### Processors

Supabase (database and Edge Function) and Resend (email delivery) process information for this feature. Their own privacy policies apply to their services. See [Supabase's Privacy Policy](https://supabase.com/privacy) and [Resend's Privacy Policy](https://resend.com/legal/privacy-policy).

<h2 id="advertising">8. Advertising (Google AdSense)</h2>

When advertising is enabled on this website, I may show a single display advertisement in the left sidebar of selected individual article pages on sufficiently wide desktop viewports. Advertisements are **not** shown on the homepage, blog listing, mobile or narrow layouts, or other non-article pages in the current design.

Advertising is provided by [Google AdSense](https://www.google.com/adsense/start/). Google and participating advertisers or ad technology partners may process information to deliver, measure, and (where permitted) personalise ads. This may include:

- Online identifiers such as cookie IDs or similar device/browser storage.
- IP address and approximate location.
- Browser and device information.
- Information about the page where an ad is shown and whether an ad was viewed or interacted with.
- Consent and preference signals collected through Google's Privacy & messaging tools (including the IAB Transparency and Consent Framework where required).

Ads may be personalised or non-personalised depending on your choices, applicable law, and Google's configuration. **I do not claim that all ads are anonymous**, and I do not invent specific retention periods for Google's advertising systems.

### Consent and choices

Where required (including for visitors in the European Economic Area, the United Kingdom, and Switzerland for personalised ads), Google's certified consent messaging is used to present choices and record consent under the IAB Transparency and Consent Framework. Reading articles does **not** require consent to advertising. If you decline or withdraw advertising consent where required, I will not request live ads under this site's fail-closed rules; the article remains readable.

You may review or change advertising/privacy choices using the **Privacy choices** control in the site footer when Google's consent messaging is available, or by adjusting your browser settings and Google ad settings. See also [How Google uses information from sites or apps that use our services](https://policies.google.com/technologies/partner-sites) and [Google's advertising privacy resources](https://policies.google.com/technologies/ads).

### What I do not send to ad requests

I do not intentionally send your email address, account identifiers, comment text, or other directly identifying account content as part of AdSense ad requests from this website.

### Processors

Google (AdSense, consent messaging, and related advertising services) processes information for this feature. Google's own policies apply. Official references include [Google Privacy Policy](https://policies.google.com/privacy) and [Google advertising technologies](https://policies.google.com/technologies/ads).

Advertising may remain disabled in production until I explicitly enable it. Until then, this section describes how advertising is intended to operate when active.

## 9. Contact and communications

If you voluntarily contact me by email or through a linked professional platform, I may receive information you choose to share, such as your name, email address, and message.

I use that information to respond to your enquiry and, where relevant, continue the conversation. I do not intentionally add your contact information to marketing lists without your permission. Newsletter subscription is separate from general correspondence and is described in section 7.

## 10. Legal bases for processing

Where applicable data protection law requires a legal basis, I rely on:

- **Legitimate interests** for necessary website operation, security, privacy-conscious audience measurement, and operating the optional shared chess feature, where permitted and where those interests are not overridden by your rights.
- **Consent / contract performance** (as applicable) when you choose to create an account with Google and use authenticated features such as likes and comments.
- **Consent** (as applicable) when you voluntarily subscribe to the newsletter with your email address.
- **Consent** (as applicable) for advertising cookies/local storage and personalised advertising where required by law, collected through Google's Privacy & messaging tools as described in section 8.
- Processing correspondence to respond to your requests, and processing information where needed to comply with legal obligations.

Where consent is required by applicable law, processing that requires consent will take place only after it has been obtained. You may withdraw that consent at any time, including by signing out, requesting account deletion, unsubscribing from the newsletter, revoking Google access as described above, or using the advertising privacy choices described in section 8.

## 11. Sharing and international processing

I do not sell or rent visitor information. I do not share newsletter email addresses for targeted advertising.

When advertising is enabled, information may be processed by Google and participating advertising partners for the advertising purposes described in section 8, including measurement and (where permitted) personalisation. That processing is distinct from selling your email address or account profile as a marketing list.

Information may also be processed by hosting, DNS, content delivery, security, analytics, authentication, email delivery, and feature service providers — including GitHub, Cloudflare (website security, DNS, and content delivery), Umami, Google, Supabase, and Resend — for the purposes described in this policy, or disclosed where necessary to comply with a legal obligation or protect the security of the website.

The website and its service providers may process information outside your country of residence. Where applicable, international transfers of personal information are subject to the safeguards required by relevant data protection law.

## 12. Data retention

Analytics records are retained for **6 months**, subject to the configured retention settings and any applicable backup or legal retention requirements.

Auth accounts and engagement data (like ownership and comments) are retained while your account remains active and for as long as reasonably necessary to operate the feature, address abuse or security issues, or comply with legal obligations. After account deletion, like ownership is removed; comments may remain in anonymized form as described in section 6.

Active newsletter subscriptions are retained while you remain subscribed. After you unsubscribe, deactivated records and related operational send logs may be retained as reasonably necessary to prevent duplicate sends, maintain security, or comply with legal obligations. You may request deletion of your newsletter record by contacting me.

Advertising-related retention by Google and ad partners follows their own policies; I do not control those retention periods and do not state fixed durations for them here.

Information received through correspondence is retained for as long as reasonably necessary to address the enquiry, maintain relevant records, or comply with legal obligations. Infrastructure logs and chess-feature operational data are retained according to the relevant provider's policies and the technical needs of the shared game.

## 13. External links

This website may contain links to external websites, including GitHub, LinkedIn, Medium, X (formerly Twitter), Chess.com, Google (for sign-in and, when enabled, advertising), Resend (for newsletter delivery documentation), and technical documentation.

Once you follow an external link, the destination website's own privacy practices apply. I do not control the information collected by those websites and encourage you to review their respective privacy policies.

## 14. Your privacy choices and rights

You can use browser privacy settings or content-blocking extensions to prevent analytics requests and clear locally stored website preferences and sessions. If you do not want the chess feature to send requests from your browser, leave the section unused or avoid enabling a live chess build. You can read articles without signing in; like and comment only if you choose to create an account. You can decline the newsletter by not subscribing, and you can unsubscribe at any time using the link in a newsletter email or by contacting me. When advertising is enabled, you can use the footer **Privacy choices** control (where Google's messaging is available), Google ad settings, and browser controls as described in section 8. Declining advertising consent does not prevent you from reading articles.

Depending on the laws applicable to you, you may also have the right to request access to, correction of, or deletion of personal information; restrict or object to certain processing; withdraw consent; request portability of eligible data; or raise a complaint with the relevant data protection authority.

Because standard website analytics are not linked to your name or email address, I may not be able to identify individual analytics records associated with you. I will not collect additional identifying information solely to identify an otherwise unidentifiable analytics record unless required by law.

To exercise your applicable rights or raise a privacy concern, please use the contact details below.

## 15. Changes to this policy

I may update this Privacy Policy as the website, its features, or applicable privacy requirements change. The latest version will be available on this page, with the date of the most recent update shown at the top.

## 16. Contact

If you have questions about this Privacy Policy, how information is handled, or your privacy rights — including account deletion, newsletter deletion requests, or advertising privacy questions — please contact:

**Akshat Trivedi**  
Email: **akshattriv.iit@gmail.com**
