# Angular Blog

[Firebase demo](https://ng-blog-01.firebaseapp.com/)

This portfolio demo uses Angular 20 and bundled sample articles. The previous Azure API is no longer needed. Comments and replies are local to the current browser and are not shared across visitors.

## Run locally

Use Node.js 22 or later.

```sh
npm ci --ignore-scripts
npm start
npm test
npm run build
npm audit
```

## Deploy

The Firebase Hosting configuration targets the existing `ng-blog-01` project, with SPA rewrites for article routes. After building, sign in with an authorized Firebase CLI account and run:

```sh
firebase deploy --only hosting --project ng-blog-01
```

No database or VPS is required.
