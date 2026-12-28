---
title: 'Your Frontend Deployment Shouldn’t Break a User’s Ongoing Work'
description: 'How I tackled stale JavaScript chunks, deployment-induced failures, and version-aware updates in a Vue.js application.'
date: '2026-12-28'
tags:
  - Vuejs
  - Web Development
  - JavaScript
  - Software Architecture
  - Frontend Engineering
featured: true
draft: false
image:
  src: '/images/blog/your-frontend-deployment-shouldnt-break-a-users-ongoing-work-cover.jpg'
  alt: 'Cover illustration of a laptop protected by a shield while a refreshed version of the application appears behind it, with the Vue logo in the background'
---

Imagine this.

A user opens your application at 10 AM. They spend the next 15 minutes filling out a complicated form. Everything works perfectly.

Meanwhile, your team deploys a new release.

The deployment succeeds. The new application is live, and the previous deployment has been replaced.

The user, completely unaware of what just happened, clicks on another page.

Suddenly, nothing works.

The application appears stuck. There is no obvious indication of what went wrong. The user refreshes the browser, and everything starts working again.

This is an interesting frontend problem because your deployment pipeline is green, your application works perfectly after a fresh load, and your automated tests pass.

Yet, users who already had the application open are experiencing something entirely different.

I encountered exactly this problem while working on a Vue.js-based Enterprise Master Data Portal. What started as a relatively small deployment issue eventually led me to implement a combination of dynamic import error handling, service worker caching, and a version-aware update mechanism.

Here’s how I approached it.

## 1. Understanding the problem: Code splitting meets continuous deployment

Modern frontend applications rarely ship as one enormous JavaScript file.

Frameworks and bundlers such as Vue and Vite encourage code splitting, allowing applications to load JavaScript only when a particular route or feature is needed.

For example:

```js
const routes = [
  {
    path: '/dashboard',
    component: () => import('./pages/Dashboard.vue')
  },
  {
    path: '/materials/:id',
    component: () => import('./pages/MaterialDetails.vue')
  },
  {
    path: '/materials/create',
    component: () => import('./pages/CreateMaterial.vue')
  }
]
```

Instead of downloading every page upfront, the application loads individual chunks on demand.

This is great for performance, but it introduces an interesting deployment consideration.

Vite generates hashed filenames for production assets. For example:

```text
assets/Dashboard-a81f92.js
assets/MaterialDetails-b72e31.js
assets/CreateMaterial-c93d42.js
```

Whenever the content changes, the corresponding hash changes too. This allows browsers and CDNs to cache assets efficiently.

Now consider this sequence:

1. A user opens version 1.0 of the application.
2. The browser downloads the application entry point and the chunks required for the initial route.
3. The user continues working without visiting other routes.
4. The development team deploys version 1.1.
5. The previous deployment is replaced, and its assets are no longer available at the origin.
6. The user navigates to another route.

The browser attempts to download a chunk belonging to version 1.0:

```text
/assets/MaterialDetails-b72e31.js
```

But the new deployment contains:

```text
/assets/MaterialDetails-d44f81.js
```

The old file no longer exists.

The dynamic import fails, and the application might display an error, a blank page, or simply appear unresponsive.

The important distinction is that the browser is still executing the old application, even though the server is already serving a new release.

This is a deployment lifecycle problem that conventional frontend development workflows don’t always account for.

## 2. First line of defence: Detecting failed dynamic imports

My first approach was to make the application aware of this failure instead of allowing it to happen silently.

Vite provides an event called `vite:preloadError`, which is dispatched when a dynamically imported module or a dependency preload fails.

We can listen for it globally:

```js
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault()
  // Notify the application about the failure
})
```

Calling `preventDefault()` prevents the preload error from propagating as an unhandled error, allowing the application to implement its own recovery experience.

I used this listener to dispatch a custom application-level event.

The detection mechanism remained separate from the UI responsible for handling it.

In `App.vue`, I registered a listener for that custom event during the component's mounted lifecycle.

When the event arrives, I display a confirmation modal informing the user that the application has encountered a loading issue and needs to be refreshed.

Something along these lines:

> A newer version of the application may be available, or your current session may have become outdated. Please refresh the application to continue.

This was already an improvement. Instead of leaving users wondering why the application had stopped responding, we were giving them an explanation and a recovery path.

However, I quickly realised that this was only a fallback, not a complete solution.

Think about someone who has spent 15 minutes filling out a complicated form.

Asking them to refresh the application because a JavaScript chunk failed is not particularly helpful. They could lose everything they have entered.

I didn’t just want to tell users that their application had broken. I wanted to prevent the application from breaking in the first place.

## 3. Making the application resilient with a service worker

This led me to the next part of the solution: service workers.

A service worker runs independently of the application’s main JavaScript execution context and can intercept network requests made by the application.

One of its most useful capabilities is caching resources using the Cache API.

I decided to use a service worker to preserve the JavaScript chunks belonging to the version of the application currently running in the user’s browser.

The objective was straightforward:

> If a user opens version 1.0, the assets required by version 1.0 should remain available to that session, even after version 1.1 has been deployed.

The conceptual flow looks like this:

1. The user opens the application.
2. The service worker caches the assets belonging to that release.
3. A new deployment happens.
4. The user continues working with the existing application.
5. When the application requests an older JavaScript chunk, the service worker serves it from its cache rather than depending on the old origin deployment.

This is an important distinction: simply registering a service worker doesn’t accomplish this automatically.

The caching strategy must explicitly account for lazy-loaded chunks. One reliable approach is to use a build-generated asset manifest to precache the production assets belonging to each release.

This ensures that chunks the user hasn’t visited yet are also available.

I also wanted to avoid retaining outdated application assets indefinitely.

For that reason, I used session-scoped version tracking, with the intention of associating the cached assets with the version running in the current session.

The responsibilities are different:

- The Cache API stores the actual JavaScript and other static assets.
- `sessionStorage` tracks the application version associated with the current tab.
- The service worker manages asset retrieval and cache lifecycle.

This approach gave me something I was looking for: deployment resilience without forcing an immediate application refresh.

But there was still another problem.

How would users know that a newer version was available?

## 4. Making the application version-aware with releases.json

Caching solved the immediate problem of missing chunks, but it introduced another consideration.

What if a user kept the application open for several hours?

They could continue using an older version even though the latest release was already available.

For an enterprise application, this isn’t always desirable. New releases can contain important bug fixes, improvements, and changes to business workflows.

I wanted a mechanism that would detect new releases without interrupting the user’s work.

My solution was surprisingly simple: a `releases.json` file.

I added a JSON file to the application’s public directory:

```json
{
  "version": "1.1.0"
}
```

Because this file is a public asset, the application can request it directly from its origin without depending on the currently loaded application’s JavaScript modules.

The next step was version tracking.

When the application initially loads, I store its current version in `sessionStorage`.

```js
sessionStorage.setItem('app-version', '1.0.0')
```

I then introduced a periodic check in `App.vue`.

Every five minutes, the application requests the latest `releases.json` file and compares its version with the version stored in the current session.

Conceptually:

```js
setInterval(async () => {
  const response = await fetch('/releases.json', {
    cache: 'no-store'
  })
  if (!response.ok) return
  const release = await response.json()
  const currentVersion =
    sessionStorage.getItem('app-version')
  if (release.version !== currentVersion) {
    // A newer release is available
  }
}, 5 * 60 * 1000)
```

The production implementation should also handle network failures, clean up the interval when appropriate, and ensure the version metadata is not served stale by an intermediary cache.

But the underlying idea is simple.

The application now has a lightweight mechanism to continuously check whether it is running the latest release.

## 5. Letting users decide when to update

Detecting a new release is one thing. Deciding what to do about it is another.

I didn’t want to automatically reload the application as soon as a new version became available.

Imagine a user working on a large master data creation form. Automatically refreshing the page could destroy 15 minutes of unsaved work.

Instead, I introduced a confirmation modal with two options.

### Reload now

The user is ready to update. The application refreshes, loads the latest release, and starts a new session.

### Remind me later

The user is in the middle of something important and doesn’t want to interrupt their workflow.

In this case, I deliberately do not update the version stored in `sessionStorage`.

The application continues running its existing version, and because its required chunks are cached, it can continue operating without depending on the old deployment remaining available.

Five minutes later, the application checks `releases.json` again.

Since the stored version hasn’t changed, the application detects the mismatch and presents the update prompt again.

This creates a simple interaction model:

- Users are informed when a new release is available.
- They can update immediately if convenient.
- They can defer the update without interrupting their current work.
- The application periodically reminds them rather than silently keeping them on an outdated release.

Most importantly, the application doesn’t force a refresh in the middle of an important operation.

## 6. Bringing everything together

What started as a relatively small issue with dynamic imports eventually evolved into a three-layer approach to frontend deployment resilience.

::article-figure{src="/images/blog/your-frontend-deployment-shouldnt-break-a-users-ongoing-work/deployment-resilience-overview.jpg" alt="From deployment-induced chunk failures to resilient, version-aware application updates." caption="From broken JavaScript chunks to seamless application updates - preserving active user sessions with service worker caching and version-aware notifications." width="1024" height="576"}
::

Here’s how the pieces work together:

::article-figure{src="/images/blog/your-frontend-deployment-shouldnt-break-a-users-ongoing-work/resilience-layers-and-responsibilities.jpg" alt="Table summarising frontend deployment resilience: Vite preload error listener detects failed dynamic imports, service worker preserves cached assets, releases.json exposes the latest deployed version, sessionStorage tracks the current session’s version, periodic version checks detect newer releases, and a confirmation modal lets users decide when to update." caption="Key components and their responsibilities in a deployment-resilient, version-aware frontend." width="1024" height="512"}
::

Each layer solves a different problem.

The error listener remains a fallback. The service worker provides resilience. The version checker ensures users aren’t unknowingly stuck on an older release.

Together, they create a much more predictable experience.

There are also a few implementation considerations worth keeping in mind:

**Cache lifecycle matters.** A new service worker must not immediately delete caches that existing application sessions still depend on. Versioned caches and deliberate cleanup policies are essential.

**Release metadata must remain fresh.** Configure appropriate cache-control headers for `releases.json` so that periodic checks actually retrieve the latest deployed version.

**Not every chunk failure means a new deployment.** Network interruptions, incorrect asset paths, and infrastructure problems can also cause dynamic imports to fail. The error handler should provide a recovery path without assuming every failure is deployment-related.

**Consider retaining previous assets.** Keeping older hashed assets available on the server or CDN is another effective deployment strategy. Service worker caching provides an additional layer of resilience, but it should not be treated as a substitute for sound asset retention policies.

## Final thoughts: Deployments are not just a developer concern

One thing this implementation reinforced for me is that a successful deployment doesn’t necessarily mean a successful release from the user’s perspective.

We often think about deployments in terms of build pipelines, containers, Kubernetes, health checks, and application availability.

But there’s another dimension that’s easy to overlook: what happens to the people who are already using the application when a new version goes live?

A frontend application doesn’t stop existing just because a new deployment has replaced the previous one. There can be hundreds of active browser sessions still executing JavaScript from an older release.

We need to account for those sessions.

I particularly like this approach because it doesn’t attempt to solve everything with a forced page refresh. Instead, it recognises that users have their own workflows, and application updates should respect those workflows.

For me, that’s an important part of frontend engineering.

We shouldn’t just build applications that work when everything goes right. We should build applications that behave predictably when the environment around them changes.

And sometimes, the difference between a technically successful deployment and a good user experience is simply how gracefully your frontend handles that change.
