# ORBIT 14 technical handoff

Prepared 22 December 2026, Asia/Bangkok. This review candidate adds shared **fictional demonstration** records to the preserved applications. It is not a production installation. The implementation described here is `server14.mjs`, `service14/` and `shared14/`; the older `aquaverse/connected-source/` scaffold is not the active service. Execution results belong in the release verification ledger.

## 1. Run the complete package

Use **Node.js 22 or later**, as declared in `package.json`. Extract the entire source package and run from its root:

```bash
node server14.mjs
```

The default address is `http://127.0.0.1:8765/`. The command attempts to open a browser. For a terminal-only launch, use `node server14.mjs --no-open` or `npm start`. `HOST` and `PORT` override the defaults; `--host` and `--port` override those environment values. An occupied port fails explicitly rather than silently selecting another origin. Stop with Ctrl+C. No external package installation is required by this server's imports.

| Included view | Local path |
|---|---|
| Website / entry | `/` |
| Hotel management | `/owner/` |
| Hotel employee | `/team/` |
| Park management | `/aquaverse/management.html` |
| Park employee | `/aquaverse/team.html` |
| Four-demo directory | `/demos/` |

The server provides static files, native media byte-range responses and `/orbit-api/`. Its unauthenticated `GET /orbit-api/health` reports `fictional-demo` and `productionReady:false`. Port 8765 is the documented default, not a claim that a service is already running or publicly reachable. [Source: server14.mjs](../../server14.mjs)

## 2. Two configuration modes and joining a workspace

**Static/local mode:** the packaged `shared14/config.js` has an empty `apiBase` and `autoConnect:false`. With no remembered shared connection, hotel records remain in browser storage and park work uses its existing IndexedDB adapter. Different devices and hostnames do not share those records. A previously saved service connection can still reconnect; `autoConnect:false` does not erase it.

**Shared fictional-demo mode:** the Node service intercepts `/shared14/config.js` and supplies `apiBase:"/orbit-api"` with `autoConnect:true`. The browser creates or resumes a server session. For a separately hosted frontend, configure the static file's `apiBase` to the authorized HTTPS service ending in `/orbit-api`, or enter that address in the shared-workspace panel. No production credentials belong in that file.

To collaborate, open the status button, use **Show workspace code**, and enter the **same service address and workspace code** in the other browser. A blank code creates a different workspace. Sharing a hostname, opening two role previews, or copying a local backup does not itself join a session. Keep the code inside the fictional review group. The code grants access to the session; it does not authenticate an employee.

Connection identity is saved per browser origin. A successful switch backs up the former known-key cache; pending saves block switching. A failed switch preserves the active workspace. Same-origin first-load tabs coordinate through Web Locks where available; independent clients must explicitly join the same code. [Sources: config](../../shared14/config.js), [client](../../shared14/client.js)

## 3. Domains, keys and API coverage

The adapter accepts ten named snapshot keys, with structural validation shared between browser and service:

| Domain | Shared representation |
|---|---|
| Hospitality workspace | `orbit-hospitality-workspace-v6`: created records, patches, attachment metadata, activity, meetings, drafts and non-display preferences |
| Park operating registers | `orbit-aquaverse-11-operations` |
| Park financial plan | `orbit-aquaverse-finance-v11` |
| Hotel benefits / service charge | `orbit12-financial-hotel-{city,azure,grand}` and separately retained `orbit12-financial-hospitality-{city,azure,grand}` keys |
| Park benefits / service charge | `orbit12-financial-park-aquaverse` |
| Park workflow and evidence | Session `park` state and `files`, accessed through command/file APIs rather than snapshot keys |

Hotel language, role, scope, text size and actor-selection preferences remain local. Fixture seeds are still packaged examples. Unsupported browser keys do not automatically become shared. The hotel/hospitality prefixes are accepted separately, without an automatic merge. Park commands reuse the current model, operations migration, assignment/review rules and visible-state selector. Membership provisioning is disabled. [Sources: schema](../../shared14/schema.js), [store](../../service14/store.mjs), [park adapter](../../service14/park.mjs)

The API uses a bearer workspace code and a demonstration actor header:

| Endpoint under `/orbit-api` | Purpose |
|---|---|
| `POST /sessions` | Create a fictional workspace |
| `GET /keys`; `PUT /keys/:key` | Read snapshots; save with `expectedRevision` |
| `GET /park/state`; `POST /park/command` | Read role-preview state; execute existing workflow commands |
| `POST /files`; `POST /park/upload`; `GET /files/:id` | Store/retrieve session evidence |
| `GET /audit` | Inspect retained session events |

JSON requests are limited to 6 MiB. General evidence uploads allow 20 MiB; park uploads allow 5 MiB, with an explicit MIME allowlist. Evidence bytes are stored as base64 inside the session file, not an external object store. [Source: API](../../service14/api.mjs)

## 4. Persistence, concurrency and recovery

`ORBIT_DATA_DIR` selects the store directory; the default is `.orbit14-data/` beside the source. Each session has a JSON file. A single-process queue serializes operations, writes a temporary file and renames it into place. This is a small demonstration store, without multi-process locking, database transactions across services, automatic backups or a high-availability guarantee. Do not run multiple service instances against the same directory.

Snapshot saves use compare-and-swap: `expectedRevision` must equal the saved revision. Successful saves increment it; stale saves receive HTTP 409. Hospitality conflicts concern the whole workspace snapshot, not an automatically merged field. Audit entries record collection/action, actor and revision, retaining up to 2,000 session events; they are not a production immutable audit trail.

The browser writes a durable, workspace-and-writer-specific outbox before sending snapshot changes. Unsent or failed drafts survive a reload in that browser tab context. Polling approximately every 3.5 seconds applies newer records while a tab is visible; older responses cannot replace acknowledged writes, and responses from an old connection generation are ignored. Open forms are guarded rather than forcibly redrawn.

On failure, the status distinguishes local drafts, pending saves and saved server state. Recovery offers **Download my draft**, **Keep draft copy and load saved version**, and **Retry pending saves**. Retry does not overwrite a newer revision. Retain draft copies before resolving a conflict; the adapter does not perform automatic semantic merging. A full browser-storage failure is surfaced explicitly.

Park commands follow their own reducer's command-ID and task-revision checks. When a configured shared service is unavailable, park actions are not silently submitted to a separate local workspace. The snapshot outbox is not an offline queue for every command or upload. [Sources: store](../../service14/store.mjs), [client](../../shared14/client.js), [workflow model](../../aquaverse/work/model.mjs)

## 5. Hosted setup still required

No hosted shared service is deployed by this handoff. A review deployment needs a managed Node process, HTTPS termination, a persistent volume and an explicit browser-origin policy. Example environment setup behind an HTTPS reverse proxy:

```bash
ORBIT_DATA_DIR=/var/lib/orbit14 \
ORBIT_ALLOWED_ORIGINS=https://review.example \
HOST=127.0.0.1 PORT=8765 \
node server14.mjs --no-open
```

`ORBIT_ALLOWED_ORIGINS` is a comma-separated list replacing the defaults. The API also permits its own HTTP/HTTPS origin. Allow the exact frontend origins actually used, and forward `/orbit-api/` to the Node process. The browser adapter permits remote HTTPS or loopback HTTP; an HTTPS frontend should use an HTTPS API. CORS determines browser access, not employee authorization.

Include the root `/shared14/` assets in each frontend hosting package. Place `ORBIT_DATA_DIR` outside the public web root and retain it across process restarts and deploys. **Exclude `.orbit14-data/`, session files and temporary store files from every public archive, static publish directory and source commit.** The supplied server rejects dot-path static requests; this does not protect files mistakenly copied to another host's public output. Establish and rehearse separate server backups before relying on retained work.

The five public Release 13 URLs remain unchanged and are not upgraded by local work:

- https://orbit-tech.netlify.app/
- https://orbit-hospitality.netlify.app/
- https://orbit-hospitality-team.netlify.app/
- https://orbit-aquaverse-demo.netlify.app/
- https://orbit-aquaverse-team.netlify.app/

Their configured addresses appear in [orbit-links.js](../../orbit-links.js). Publishing replacement static files and hosting/configuring the API are separate actions.

## 6. Verification, rollback and claim boundaries

Run `npm run test:shared` for the supplied service/client suites. Independent HTTP clients exercise assignment → employee start/upload/submit → reviewer acceptance → refreshed evidence/outcome, stale concurrent snapshots, session isolation and store reopening. The browser-adapter harness covers retained drafts, failed switches, delayed polling, stale-form protection, first-load coordination and invalid snapshots. These tests do not prove multi-device network reliability or production security; consult the verification ledger for actual execution and browser results. [API/persistence tests](../../service14/shared.test.mjs), [browser-adapter tests](../../service14/client.test.mjs)

For application rollback, retain the unchanged `ORBIT_13_Website.zip`. Restore that static baseline using a clean browser profile to verify it independently. Export local work and pending drafts first; Release 13 does not consume the new server session automatically. For a shared-service rollback, stop writes, preserve the entire data directory, restore the matching reviewed service build and verify it against a copy before reopening clients. Changing a port or hostname creates another browser-storage origin and does not migrate local records. A browser backup is not a server-store backup.

The role selector and `X-Orbit-Actor` are fictional previews, **not authentication or production RBAC**. A workspace code exposes its session's shared records; this is not a tenant/property permission system for real company data. No live PMS, accounting, payroll, bank, meter or CCTV connector is established here. No worker or scheduler automatically runs recurring work, approvals, releases, messages or financial postings. Do not claim production readiness, unattended automation, live source freshness or cross-device synchronization unless that exact configured deployment has been separately verified.
