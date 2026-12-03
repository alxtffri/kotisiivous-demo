# Home-cleaning substitute demo

A one-page schedule for a home-cleaning day. One cleaner is absent, and you assign a substitute only when they are free. The availability rule lives in one TypeScript function, used both to list candidates and to confirm the assignment. Choices stay in the browser until you restore the example data.

## Try it

Aino is absent from the 10:00–12:00 visit in Kallio. Open Add substitute: Eeva is free, and Sari is busy from 11:00. Assign Eeva. The 12:30 visit has no free cleaner and stays marked Pick a worker. Refresh the page — your choice remains. Return example data puts the sample day back.

You can also mark another cleaner absent. Their visits then need a substitute, and they disappear from every candidate list with the reason “Absent today”.

## Development ideas

In the future, the app could support switching shifts to cover more clients if there are multiple people absent and the schedules don't quite match.

In case cleaners have strengths or specialities, they could be mentioned in the app, so choosing the correct worker is faster.

## Run locally

```bash
npm install
npm run dev
```

## Deploy

Netlify deploys from `main`.

- Build command: `npm run build`
- Publish directory: `dist`

Those settings are in `netlify.toml`.