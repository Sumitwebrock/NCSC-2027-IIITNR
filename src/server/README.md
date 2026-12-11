# Backend (Express API)

```
src/server/
  app.js              builds the API app: security headers, CORS, JSON body, rate limit, /api router, /uploads
  routes/             one file per module; each line = path + who may call it + controller
    index.js          mounts every module under /api and answers unknown /api paths with 404
    auth · realtime · push · registration · mentor · students · evaluation
    events · volunteer · tickets · admin · superadmin · health
  controllers/        request handling for each module (read input, call Prisma/services, reply)
  services/           shared business logic (duplicate check, ID cards, panel allocation, push)
  middleware/
    guards.js         signedIn, allow(...roles) and role groups (ADMINS, DESK, ENTRY_STAFF)
    auth / rbac       JWT check and role check used by the guards
    security          CORS, security headers, rate limiters
    error             JSON 404 and the last-resort error handler
  realtime/hub.js     server-sent events for live updates
  config/             environment settings and the Prisma client
```

Where it runs:
- `server.js`: one long-running process (local dev, VM). Express answers `/api`, Next.js serves the pages.
- `pages/api/[...path].js`: the same app as a serverless function on Vercel.

Adding a route: add one line to the module's file in `routes/`, guarded with `signedIn` or `allow(...)`, and put the logic in that module's controller.
