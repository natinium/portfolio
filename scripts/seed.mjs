/**
 * Seeds the portfolio with the full content set from the approved design:
 * profile/site settings, 4 case studies, 4 technical writeups, 1 sample
 * contact message, and (only if the users table is empty) an admin user.
 *
 * Identity fields are personalized to Natnael Mesele; everything else is
 * the design's placeholder content, fully editable in the admin afterwards.
 *
 * Run:  bash scripts/payload-cli.sh generate:importmap   (creates .payload-build)
 *       node --env-file=.env scripts/seed.mjs
 */
import { getPayload } from "payload";
import config from "../.payload-build/payload.config.mjs";

const payload = await getPayload({ config });

// ---------- Profile / Site settings ----------
const profile = {
  name: "Natnael Mesele",
  initials: "NM",
  role: "Full Stack & Mobile Engineer",
  bio: "I architect and ship end-to-end software—from offline-first iOS & Android apps to low-latency Go and TypeScript APIs. Focused on local-first sync engines, 60fps gesture mechanics, and infrastructure that stays quiet under load.",
  email: "nmesele5@gmail.com",
  location: "Remote · GMT+3",
  availability: "Available Q1/Q2",
  heroTitlePlain: "Engineering resilient",
  heroTitleAccent: "full-stack systems",
  heroTitleRest: "and fluid mobile software.",
  contactHeadline:
    "Available for select mobile builds, architecture reviews & engineering advisory.",
  yearsExperience: "6+ yrs",
  appsShipped: "14 shipped",
  focus: "iOS / Android & Distributed APIs",
  craft: "Local-first sync · 60fps UI",
  socials: [
    {
      label: "GitHub",
      handle: "@natinium",
      icon: "github-logo",
      url: "https://github.com/natinium",
    },
    { label: "X", handle: "@natinium", icon: "x-logo", url: "#" },
    { label: "LinkedIn", handle: "in/natinium", icon: "linkedin-logo", url: "#" },
  ],
  stack: [
    {
      area: "Mobile",
      items: [
        "React Native",
        "Expo SDK",
        "Flutter & Dart",
        "SwiftUI Widgets",
        "SQLite / WatermelonDB",
      ],
    },
    {
      area: "Backend & Web",
      items: ["TypeScript", "Next.js", "Go (Golang)", "PostgreSQL", "Redis & WebSockets"],
    },
    {
      area: "Cloud & Telemetry",
      items: ["Docker", "Fly.io / AWS", "Cloudflare Workers", "GitHub Actions", "OpenTelemetry"],
    },
  ],
};

await payload.updateGlobal({
  slug: "site-settings",
  data: profile,
});
console.log("✓ site-settings");

// ---------- Projects ----------
const projects = [
  {
    slug: "pulsepay",
    number: "01",
    title: "PulsePay",
    subtitle: "Offline-First P2P Wallet & Merchant POS",
    category: "Mobile Apps",
    year: "2026",
    role: "Lead Mobile & Backend Architect",
    timeline: "5 Months",
    platform: "iOS, Android & Go Ledger",
    mockupType: "mobile",
    repoUrl: "#",
    liveUrl: "#",
    stack: ["React Native", "Expo", "Go", "PostgreSQL", "SQLite"],
    summary:
      "Peer-to-peer wallet and merchant checkout engineered for unreliable mobile networks, featuring encrypted local outbox queues and zero-conflict ledger reconciliation.",
    metrics: [
      { label: "Crash-free", value: "99.98%" },
      { label: "API p95", value: "42ms" },
      { label: "Monthly Active", value: "180k+" },
    ],
    caseStudy: {
      problem:
        "Small merchants in dense markets frequently lost transactions during 3G dropouts. Standard request-response checkout flows either timed out mid-flight or forced users to tap 'Pay' twice, triggering duplicate ledger debits and manual support reconciliation.",
      architecture:
        "Designed an append-only SQLite outbox queue directly inside React Native. Every transfer intent generates a deterministic UUIDv7 idempotency key on-device before hitting the network. On the backend, a lightweight Go service validates signed payloads using PostgreSQL advisory locks and a unique idempotency index.",
      mermaid: `sequenceDiagram
    autonumber
    participant UI as Mobile UI (60fps)
    participant DB as SQLite Outbox
    participant Sync as Sync Worker
    participant API as Go Ledger API
    participant PG as PostgreSQL

    UI->>DB: BEGIN TX: Insert ledger + outbox(UUIDv7)
    DB-->>UI: Commit (3.2ms optimistic UI update)
    Sync->>DB: Poll pending mutations
    Sync->>API: POST /v1/transfers (Idempotency-Key)
    API->>PG: INSERT ON CONFLICT DO NOTHING
    alt Network drops before 200 OK
        Sync--xAPI: Connection reset
        Sync->>API: Retry with SAME Idempotency-Key
        API-->>Sync: 200 OK (Cached canonical receipt)
    else Clean response
        API-->>Sync: 200 OK (Signed receipt)
    end
    Sync->>DB: Mark outbox entry SYNCED`,
      codeSnippet: {
        filename: "ledger/idempotency.go",
        lang: "go",
        code: `func (s *LedgerService) CreateTransfer(ctx context.Context, key uuid.UUID, req TransferReq) (*Receipt, error) {
    tx, err := s.db.BeginTx(ctx, &sql.TxOptions{Isolation: sql.LevelReadCommitted})
    if err != nil {
        return nil, err
    }
    defer tx.Rollback()

    // Guarantee single execution even under concurrent mobile retries
    var existing []byte
    err = tx.QueryRowContext(ctx,
        "SELECT response_json FROM idempotency_keys WHERE key = $1", key,
    ).Scan(&existing)

    if err == nil {
        return unmarshalReceipt(existing)
    }

    receipt, err := s.applyDoubleEntry(ctx, tx, req)
    if err != nil {
        return nil, err
    }

    if err := s.saveIdempotencyRecord(ctx, tx, key, receipt); err != nil {
        return nil, err
    }
    return receipt, tx.Commit()
}`,
      },
      figure: {
        preset: "sync-telemetry",
        alt: "PulsePay outbox queue recovery telemetry across 3G outage",
        caption:
          "Fig 1.1 — Production telemetry showing outbox queue accumulation during a 110s cellular dead zone and clean FIFO drain upon reconnect.",
      },
      highlights: [
        {
          text: "Reduced failed checkout retries from 11.4% down to 0.08% across flaky 3G networks.",
        },
        {
          text: "Implemented Reanimated 3 worklets for instant swipe-to-pay tactile confirmation at 60fps.",
        },
        { text: "Encrypted local wallet state using hardware Keychain and Android Keystore keys." },
      ],
      outcome:
        "Scaled to 180,000+ monthly active users with zero duplicate ledger entries since launch and a 42ms p95 API response time.",
    },
  },
  {
    slug: "tracegrid",
    number: "02",
    title: "TraceGrid",
    subtitle: "Real-Time API & Mobile Crash Telemetry",
    category: "Full Stack Web",
    year: "2025",
    role: "Founder & Full Stack Engineer",
    timeline: "4 Months",
    platform: "Web Workspace, Go Ingest & Mobile SDK",
    mockupType: "web",
    repoUrl: "#",
    liveUrl: "#",
    stack: ["TypeScript", "Next.js", "Go", "ClickHouse", "Tailwind"],
    summary:
      "High-throughput observability workspace correlating backend distributed traces directly with mobile device frame drops and network errors.",
    metrics: [
      { label: "Daily Spans", value: "40M+" },
      { label: "Query Speed", value: "140ms" },
      { label: "Client Bundle", value: "38KB" },
    ],
    caseStudy: {
      problem:
        "Existing APM tools separated backend server traces from mobile app vitals, making it slow to debug whether a stalled checkout came from the phone's main thread or a slow SQL query.",
      architecture:
        "Created a unified OpenTelemetry ingest pipeline written in Go writing columnar batches into ClickHouse every 500ms, paired with a virtualized Next.js waterfall inspector.",
      mermaid: `flowchart LR
    Mob["Mobile SDK (iOS/Android)"] -->|Protobuf Batches| Edge["Go OTel Collector"]
    API["Backend Services"] -->|gRPC Spans| Edge
    Edge -->|500ms Columnar Flush| CH[("ClickHouse Cluster")]
    CH -->|Sub-150ms Aggregation| UI["Next.js Waterfall Inspector"]`,
      codeSnippet: {
        filename: "ingest/batcher.go",
        lang: "go",
        code: `func (b *SpanBatcher) Run(ctx context.Context) {
    ticker := time.NewTicker(500 * time.Millisecond)
    defer ticker.Stop()

    buf := make([]SpanRow, 0, maxBatchSize)
    for {
        select {
        case span := <-b.ch:
            buf = append(buf, span)
            if len(buf) >= maxBatchSize {
                b.flush(ctx, buf)
                buf = buf[:0]
            }
        case <-ticker.C:
            if len(buf) > 0 {
                b.flush(ctx, buf)
                buf = buf[:0]
            }
        case <-ctx.Done():
            b.flush(context.Background(), buf)
            return
        }
    }
}`,
      },
      figure: {
        preset: "latency-benchmark",
        alt: "TraceGrid query latency and memory footprint benchmark",
        caption:
          "Fig 2.1 — ClickHouse columnar batching kept query latency under 140ms even at 40M+ daily spans.",
      },
      highlights: [
        {
          text: "Designed a virtualized CSS waterfall renderer handling 10,000+ spans smoothly at 60fps.",
        },
        { text: "Compressed mobile SDK telemetry payloads by 68% using adaptive batching." },
        { text: "Built shareable permalink trace snapshots for faster pull-request debugging." },
      ],
      outcome: "Adopted by 24 engineering teams to cut mean-time-to-resolution (MTTR) by 52%.",
    },
  },
  {
    slug: "habitloop",
    number: "03",
    title: "HabitLoop",
    subtitle: "Tactile Focus & Habit Companion",
    category: "Mobile Apps",
    year: "2025",
    role: "Solo Creator (iOS & Android)",
    timeline: "3 Months",
    platform: "Flutter, WidgetKit & Android Glance",
    mockupType: "mobile-alt",
    repoUrl: "#",
    liveUrl: "#",
    stack: ["Flutter", "Dart", "SwiftUI Widgets", "Supabase", "SQLite"],
    summary:
      "Calm daily habit tracker focused on zero-friction gestures, interactive Lock Screen widgets, and end-to-end encrypted cloud sync.",
    metrics: [
      { label: "Store Rating", value: "4.9 / 5" },
      { label: "Frame Rate", value: "60fps" },
      { label: "Cold Start", value: "310ms" },
    ],
    caseStudy: {
      problem:
        "Most productivity apps feel like noisy spreadsheets filled with nagging badges and sluggish web-wrapped animations.",
      architecture:
        "Built natively in Flutter with custom physics-based spring curves and platform channels bridging encrypted state snapshots directly into Apple WidgetKit and Android Glance.",
      mermaid: `flowchart TD
    Gesture["User Completion Gesture"] --> Haptic["CoreHaptics Engine"]
    Gesture --> LocalDB["Local SQLite (310ms Cold Start)"]
    LocalDB --> Bridge["MethodChannel Snapshot"]
    Bridge --> WidgetKit["iOS Lock Screen Widget"]
    Bridge --> Glance["Android Glance Widget"]
    LocalDB -->|Optional E2E Encrypted| Cloud["Supabase Edge Sync"]`,
      codeSnippet: {
        filename: "lib/physics/spring_card.dart",
        lang: "dart",
        code: `void _onDragEnd(DragEndDetails details) {
  final velocity = details.velocity.pixelsPerSecond.dy;
  final shouldComplete = velocity < -550 || _offsetY.abs() > 96;

  final spring = SpringDescription(
    mass: 1.0,
    stiffness: 280.0,
    damping: 22.0,
  );

  final simulation = SpringSimulation(
    spring,
    _offsetY,
    shouldComplete ? -140.0 : 0.0,
    velocity / 1000.0,
  );

  _controller.animateWith(simulation);
  if (shouldComplete) HapticFeedback.mediumImpact();
}`,
      },
      figure: {
        preset: "frame-profiler",
        alt: "HabitLoop 120Hz frame timing trace",
        caption:
          "Fig 3.1 — Frame timing trace under Impeller confirming zero raster drops inside the 8.3ms ProMotion budget.",
      },
      highlights: [
        {
          text: "Zero-account onboarding: users start tracking in under 3 seconds with local SQLite.",
        },
        { text: "Optional passphrase-derived E2E cloud sync via Supabase Edge Functions." },
        { text: "Carefully calibrated haptic feedback patterns mapped to completion milestones." },
      ],
      outcome: "Featured in Indie App Spotlight with 4.9/5 average rating across 1,900+ reviews.",
    },
  },
  {
    slug: "shipkit",
    number: "04",
    title: "ShipKit CLI",
    subtitle: "Monorepo & Mobile OTA Release Studio",
    category: "DevTools",
    year: "2026",
    role: "Core Maintainer",
    timeline: "Ongoing",
    platform: "CLI, Edge CDN & Web Studio",
    mockupType: "terminal",
    repoUrl: "#",
    liveUrl: "#",
    stack: ["Node.js", "TypeScript", "React", "Docker", "Cloudflare R2"],
    summary:
      "Developer CLI and web dashboard that ships full-stack APIs and differential Expo OTA mobile updates from a single unified pipeline.",
    metrics: [
      { label: "GitHub Stars", value: "3.4k" },
      { label: "Avg Deploy", value: "18.2s" },
      { label: "License", value: "MIT" },
    ],
    caseStudy: {
      problem:
        "Teams running monorepos with both web APIs and React Native apps often juggle disjointed CI scripts and slow full-store binary rebuilds for minor JS fixes.",
      architecture:
        "Static AST dependency analyzer detects affected workspace packages, deploys containerized APIs, and pushes content-hashed differential OTA bundles to edge object storage.",
      mermaid: `flowchart LR
    Commit["git push main"] --> AST["AST Workspace Analyzer"]
    AST -->|API Changed| Docker["Build & Rollout Go Container"]
    AST -->|Mobile JS Changed| Diff["Compute Binary Diff Patch"]
    Docker --> Gate{"API Schema Compatible?"}
    Diff --> Gate
    Gate -->|Yes| R2["Publish Patch to Cloudflare R2"]
    Gate -->|No| Block["Abort & Flag Breaking Field"]`,
      codeSnippet: {
        filename: "cli/publish_ota.ts",
        lang: "typescript",
        code: `export async function publishDifferentialOTA(channel: string, prevHash: string) {
  const bundle = await compileHermesBytecode("apps/mobile/index.ts");
  const nextHash = sha256(bundle);

  if (nextHash === prevHash) {
    return log.info("Bytecode identical to active release. Skipping upload.");
  }

  const patch = createBsdiffPatch(await fetchManifestBundle(prevHash), bundle);
  await r2.put(\`ota/\${channel}/\${nextHash}.patch\`, patch);

  return {
    channel,
    patchBytes: patch.byteLength,
    savedPercent: Math.round((1 - patch.byteLength / bundle.byteLength) * 100),
  };
}`,
      },
      figure: {
        preset: "ota-diff-bundle",
        alt: "ShipKit differential OTA payload reduction chart",
        caption:
          "Fig 4.1 — Content-hashed differential patches reduce mobile OTA downloads from 4.8 MB to 112 KB.",
      },
      highlights: [
        {
          text: "Automatic schema compatibility checks prevent pushing mobile bundles that break older APIs.",
        },
        {
          text: "Instant one-command rollback across both API containers and mobile OTA channels.",
        },
        { text: "Clean web dashboard displaying live release diff trees and rollout percentages." },
      ],
      outcome: "Over 3,400 GitHub stars and used in production by dozens of indie studios.",
    },
  },
];

for (const project of projects) {
  const existing = await payload.find({
    collection: "projects",
    where: { slug: { equals: project.slug } },
    limit: 1,
  });
  if (existing.docs.length > 0) {
    await payload.update({ collection: "projects", id: existing.docs[0].id, data: project });
    console.log(`✓ project updated: ${project.slug}`);
  } else {
    await payload.create({ collection: "projects", data: project });
    console.log(`✓ project created: ${project.slug}`);
  }
}

// ---------- Posts ----------
const posts = [
  {
    slug: "offline-first-mobile-sync",
    title: "Offline-First Mobile Sync Without Losing Your Mind (or User Data)",
    excerpt:
      "Designing an idempotent outbox pattern in SQLite + React Native that handles flaky 3G connections, retries, and schema migrations gracefully.",
    tag: "Mobile Architecture",
    date: "2026-11-18T09:00:00.000Z",
    readTime: "8 min",
    content: [
      {
        blockType: "paragraph",
        text: "Most mobile apps work great on office fiber Wi-Fi and quietly break the moment a user steps into an elevator or rides through a dead zone. Treating network connectivity as an always-on guarantee is the root cause of duplicate payments, lost form drafts, and frustrated users.",
      },
      { blockType: "heading", text: "Why naive retry loops fail in production" },
      {
        blockType: "paragraph",
        text: "A common instinct is wrapping `fetch()` in exponential backoff inside your UI layer. That breaks down immediately in two scenarios: first, if the OS kills your app while backgrounded, in-memory promises vanish. Second, if the server commits a transaction right before the cellular socket drops, a naive retry executes the mutation twice.",
      },
      {
        blockType: "mermaid",
        caption:
          "Figure 1 — Idempotent outbox flow ensuring at-most-once side effects across cellular drops.",
        code: `sequenceDiagram
    participant UI as Mobile App UI
    participant SQLite as Local SQLite Outbox
    participant Net as Sync Worker
    participant API as Go Backend API
    participant PG as PostgreSQL

    UI->>SQLite: Write local_ledger + outbox(UUIDv7)
    SQLite-->>UI: Committed (3ms optimistic update)
    Net->>SQLite: Read oldest PENDING item
    Net->>API: POST /transfers [Idempotency-Key: UUIDv7]
    API->>PG: BEGIN TX + Check unique key
    PG-->>API: Commit & save response snapshot
    Note over Net,API: Connection drops before response arrives!
    Net->>API: Retry POST /transfers [SAME UUIDv7]
    API->>PG: Key exists -> return cached receipt
    API-->>Net: 200 OK (Zero duplicate charge)
    Net->>SQLite: Mark outbox row SYNCED`,
      },
      { blockType: "heading", text: "1. Persist intent to a local SQLite outbox first" },
      {
        blockType: "paragraph",
        text: "Instead of awaiting a network call inside a button handler, write both your optimistic UI state and an outbox row inside a single atomic `SQLite` transaction. Using time-ordered `UUIDv7` keys guarantees strict FIFO ordering without relying on flaky device clocks.",
      },
      {
        blockType: "code",
        filename: "src/sync/outbox.ts",
        lang: "typescript",
        code: `import { uuidv7 } from "uuidv7";

export interface OutboxMutation {
  id: string;        // Client-generated UUIDv7 idempotency key
  endpoint: string;
  payload: string;   // Canonical JSON string
  attempts: number;
  createdAt: number;
}

export async function enqueueTransfer(db: SQLiteDB, tx: TransferInput) {
  const mutationId = uuidv7();

  await db.transaction(async (trx) => {
    // 1. Optimistic local state renders in < 4ms
    await trx.insert("local_ledger", {
      ...tx,
      client_id: mutationId,
      status: "pending",
    });

    // 2. Durable intent survives app force-quits & airplane mode
    await trx.insert("outbox", {
      id: mutationId,
      endpoint: "/v1/transfers",
      payload: JSON.stringify(tx),
      attempts: 0,
      createdAt: Date.now(),
    });
  });

  syncWorker.kick();
}`,
      },
      {
        blockType: "figure",
        preset: "sync-telemetry",
        alt: "Production outbox queue telemetry during 3G outage",
        caption:
          "Figure 2 — Live client telemetry during a 110-second cellular drop: mutations queue locally and drain cleanly on reconnect.",
      },
      { blockType: "heading", text: "2. Idempotency belongs on the server too" },
      {
        blockType: "paragraph",
        text: "Once your mobile client retries safely, the backend must uphold its half of the contract. Storing the `Idempotency-Key` in a unique PostgreSQL index lets your Go or Node handler return the exact original `200 OK` receipt without re-running ledger math.",
      },
      {
        blockType: "code",
        filename: "internal/http/idempotency.go",
        lang: "go",
        code: `func IdempotencyMiddleware(store KeyStore) func(http.Handler) http.Handler {
    return func(next http.Handler) http.Handler {
        return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
            key := r.Header.Get("Idempotency-Key")
            if key == "" {
                next.ServeHTTP(w, r)
                return
            }

            if cached, ok := store.Lookup(r.Context(), key); ok {
                w.Header().Set("X-Idempotent-Replay", "true")
                w.WriteHeader(cached.StatusCode)
                w.Write(cached.Body)
                return
            }

            rec := newResponseRecorder(w)
            next.ServeHTTP(rec, r)
            store.Save(r.Context(), key, rec.StatusCode, rec.Body)
        })
    }
}`,
      },
      {
        blockType: "table",
        headers: ["Approach", "App Force-Quit Safe", "Duplicate Risk", "Perceived UI Latency"],
        rows: [
          { cells: ["Direct fetch() in UI", "No", "High on timeout", "380ms – 2,400ms"] },
          { cells: ["In-memory Redux queue", "No", "Medium", "12ms"] },
          { cells: ["SQLite Outbox + UUIDv7", "Yes (ACID)", "Zero (Idempotent)", "3.2ms"] },
        ],
      },
      {
        blockType: "callout",
        text: "Rule of thumb: If your mobile app feels instant on Airplane Mode, it will feel effortless on 5G.",
      },
    ],
  },
  {
    slug: "boring-go-postgres-queues",
    title: "Why We Replaced 3 Microservices with One Boring Go Binary & Postgres",
    excerpt:
      "Consolidating distributed message brokers into PostgreSQL SKIP LOCKED cut p99 tail latency by 64% and eliminated an entire class of ops headaches.",
    tag: "Backend & Systems",
    date: "2026-10-29T09:00:00.000Z",
    readTime: "6 min",
    content: [
      {
        blockType: "paragraph",
        text: "Early on, it's tempting to mirror big-tech architecture diagrams: a message broker here, two worker services there, plus a cache invalidation daemon. Six months later, a tiny team spends half its week debugging network hops between services that share the exact same business domain.",
      },
      { blockType: "heading", text: "Before vs. After Consolidation" },
      {
        blockType: "paragraph",
        text: "Our original notification and billing pipeline passed events across three Node.js services via RabbitMQ and Redis. Whenever RabbitMQ backpressure hit, job state drifted out of sync with PostgreSQL.",
      },
      {
        blockType: "mermaid",
        caption: "Figure 1 — Moving from 5 moving network hops to a single ACID boundary.",
        code: `flowchart LR
    subgraph Before["Before: 5 Network Hops"]
        direction TB
        A1["API Node"] --> RMQ["RabbitMQ"]
        RMQ --> W1["Billing Worker"]
        RMQ --> W2["Webhook Worker"]
        W1 --> RD["Redis Locks"]
        W1 --> DB1[("Postgres")]
    end

    subgraph After["After: Modular Monolith"]
        direction TB
        GO["Single Go Binary (API + Worker Pool)"] --> DB2[("Postgres ACID + SKIP LOCKED")]
    end

    Before -. "64% lower p99" .-> After`,
      },
      { blockType: "heading", text: "The power of FOR UPDATE SKIP LOCKED" },
      {
        blockType: "paragraph",
        text: "Unless you are ingesting hundreds of thousands of events per second, PostgreSQL already gives you transactional job queues with zero extra moving parts. Workers claim jobs atomically inside the same `ACID` transaction as your business data.",
      },
      {
        blockType: "code",
        filename: "queries/claim_job.sql",
        lang: "sql",
        code: `WITH next_job AS (
  SELECT id
  FROM background_jobs
  WHERE status = 'queued'
    AND run_at <= NOW()
  ORDER BY run_at ASC
  FOR UPDATE SKIP LOCKED
  LIMIT 1
)
UPDATE background_jobs
SET status = 'processing',
    locked_at = NOW(),
    attempts = attempts + 1
FROM next_job
WHERE background_jobs.id = next_job.id
RETURNING background_jobs.*;`,
      },
      {
        blockType: "figure",
        preset: "latency-benchmark",
        alt: "k6 benchmark comparing microservices vs Go binary with Postgres SKIP LOCKED",
        caption:
          "Figure 2 — Load test results at 2,500 req/s: p99 latency dropped from 148ms to 53ms while RAM usage fell 90%.",
      },
      { blockType: "heading", text: "Graceful worker pool in 25 lines of Go" },
      {
        blockType: "paragraph",
        text: "Inside the single Go binary, a bounded pool of goroutines wakes up on `LISTEN/NOTIFY` (with a 1-second fallback poll) so jobs start within milliseconds while cleanly draining in-flight work on `SIGTERM`.",
      },
      {
        blockType: "code",
        filename: "internal/worker/pool.go",
        lang: "go",
        code: `func (p *Pool) Start(ctx context.Context, workers int) {
    var wg sync.WaitGroup
    for i := 0; i < workers; i++ {
        wg.Add(1)
        go func() {
            defer wg.Done()
            for {
                if ctx.Err() != nil {
                    return
                }
                if ok := p.processNextJob(ctx); !ok {
                    select {
                    case <-p.notifyCh:
                    case <-time.After(time.Second):
                    case <-ctx.Done():
                        return
                    }
                }
            }
        }()
    }
    wg.Wait()
}`,
      },
      {
        blockType: "callout",
        text: "Every network hop you eliminate removes an entire failure mode. Scale vertically with clean SQL before distributing across queues.",
      },
    ],
  },
  {
    slug: "60fps-gesture-physics",
    title: "60fps Scroll & Gesture Physics Across React Native and Flutter",
    excerpt:
      "Avoiding JS-bridge bottlenecks, understanding UI thread worklets, and tuning spring physics so cross-platform apps feel unmistakably native.",
    tag: "Mobile UI",
    date: "2026-09-14T09:00:00.000Z",
    readTime: "7 min",
    content: [
      {
        blockType: "paragraph",
        text: "Users don't inspect your bundle to see whether you wrote Swift, Kotlin, Dart, or TypeScript—they judge your craft in the first 300 milliseconds of dragging a bottom sheet or scrolling a list.",
      },
      { blockType: "heading", text: "Why the 8.3ms ProMotion budget changes everything" },
      {
        blockType: "paragraph",
        text: "At 60Hz you have `16.6ms` per frame; on 120Hz ProMotion displays that budget shrinks to `8.3ms`. Crossing the JavaScript thread on every `onScroll` or `onPanUpdate` tick guarantees dropped frames the moment your app also parses JSON in the background.",
      },
      {
        blockType: "mermaid",
        caption: "Figure 1 — Keeping gesture math pinned to the native UI thread.",
        code: `flowchart TD
    Touch["Finger Drag Event"] --> Router{"Worklet or JS State?"}
    Router -->|React setState| JS["JS Thread (Busy Parsing JSON)"]
    JS -->|Bridge Bottleneck| Drop["Frame > 16.6ms = Stutter"]
    Router -->|Reanimated Worklet| UI["UI Thread SharedValue"]
    UI -->|Direct Native Transform| Smooth["2.1ms Frame = 120fps"]`,
      },
      {
        blockType: "figure",
        preset: "frame-profiler",
        alt: "120Hz frame timing profiler comparison",
        caption:
          "Figure 2 — Frame render times captured during rapid sheet swipes: JS-thread callbacks spike past 16.6ms while worklets stay flat at ~2.1ms.",
      },
      { blockType: "heading", text: "Anchor spring curves to real release velocity" },
      {
        blockType: "paragraph",
        text: "Never use fixed-duration easing (`300ms ease-in-out`) for interactive gestures. If a user flicks a drawer fast, a slow 300ms animation feels sluggish; if they drag slowly, a fast snap feels jarring. Feed the gesture's real `velocityY` straight into `withSpring`.",
      },
      {
        blockType: "code",
        filename: "components/SheetGesture.tsx",
        lang: "typescript",
        code: `const pan = Gesture.Pan()
  .onUpdate((e) => {
    "worklet";
    // Rubber-band resistance above top edge
    translateY.value = e.translationY < 0
      ? e.translationY * 0.25
      : e.translationY;
  })
  .onEnd((e) => {
    "worklet";
    const shouldDismiss = e.velocityY > 650 || translateY.value > 140;
    translateY.value = withSpring(shouldDismiss ? 420 : 0, {
      velocity: e.velocityY,
      damping: 22,
      stiffness: 240,
      mass: 0.9,
    });
  });`,
      },
      {
        blockType: "callout",
        text: "Linear easing feels robotic. Slightly under-damped springs anchored to real release velocity feel physical.",
      },
    ],
  },
  {
    slug: "zero-downtime-ota-diffs",
    title: "Zero-Downtime Expo OTA & Monorepo Releases with Content-Hashed Diffs",
    excerpt:
      "Shipping 112 KB binary differential mobile updates alongside Go API deployments without breaking older client versions in the wild.",
    tag: "DevTools & Infra",
    date: "2026-08-05T09:00:00.000Z",
    readTime: "7 min",
    content: [
      {
        blockType: "paragraph",
        text: "App Store reviews take days, which makes over-the-air (OTA) JavaScript updates indispensable for fast-moving mobile teams. Yet pushing a 4.8 MB full bundle on cellular networks wastes bandwidth—and pushing an OTA bundle that expects a field your Go API hasn't rolled out yet crashes live users.",
      },
      { blockType: "heading", text: "The Monorepo Compatibility Gate" },
      {
        blockType: "paragraph",
        text: "Because both our Go API and React Native app live in the same workspace, CI computes an AST graph on every push to `main`. We never ship an OTA mobile patch until the new backend endpoints pass contract verification and reach 100% healthy readiness.",
      },
      {
        blockType: "mermaid",
        caption: "Figure 1 — Coordinated API + Differential OTA release pipeline.",
        code: `flowchart LR
    Push["Push to main"] --> Graph["AST Dependency Graph"]
    Graph --> API["Deploy Go Container"]
    API --> Health{"Health + Contract Check"}
    Health -->|Pass| Diff["bsdiff Hermes Bytecode"]
    Diff --> R2["Upload 112KB Patch to R2 Edge"]
    Health -->|Fail| Rollback["Hold Mobile OTA Channel"]`,
      },
      {
        blockType: "figure",
        preset: "ota-diff-bundle",
        alt: "OTA full bundle vs differential binary patch payload comparison",
        caption:
          "Figure 2 — Content-hashed binary diff patches shrink median user OTA downloads by 97%.",
      },
      {
        blockType: "code",
        filename: ".shipkit/pipeline.yaml",
        lang: "yaml",
        code: `version: 2
monorepo:
  api:
    dir: apps/ledger-api
    runtime: go1.24
    rollout: canary-then-promote
  mobile:
    dir: apps/mobile
    engine: hermes
    ota:
      strategy: bsdiff
      storage: cloudflare-r2
      wait_for: ["api.contract_verified"]`,
      },
      {
        blockType: "callout",
        text: "Treat mobile OTA patches like database migrations: always keep them backward-compatible with at least N-1 API contracts.",
      },
    ],
  },
];

for (const post of posts) {
  const existing = await payload.find({
    collection: "posts",
    where: { slug: { equals: post.slug } },
    limit: 1,
  });
  if (existing.docs.length > 0) {
    await payload.update({ collection: "posts", id: existing.docs[0].id, data: post });
    console.log(`✓ post updated: ${post.slug}`);
  } else {
    await payload.create({ collection: "posts", data: post });
    console.log(`✓ post created: ${post.slug}`);
  }
}

// ---------- Admin user (only when the users table is empty) ----------
const users = await payload.find({ collection: "users", limit: 1 });
if (users.docs.length === 0) {
  const email = process.env.ADMIN_EMAIL || "nmesele5@gmail.com";
  const password = process.env.LOCAL_ADMIN_PASSWORD;
  if (!password) {
    console.log("⚠ no LOCAL_ADMIN_PASSWORD in .env — skipping admin user creation");
  } else {
    await payload.create({ collection: "users", data: { email, password } });
    console.log(`✓ admin user created: ${email}`);
  }
} else {
  console.log(`• users exist (${users.docs.length}) — skipping admin creation`);
}

// ---------- Sample contact message ----------
const messages = await payload.find({ collection: "messages", limit: 1 });
if (messages.docs.length === 0) {
  await payload.create({
    collection: "messages",
    data: {
      name: "Dana Whitfield",
      email: "dana@northloop.studio",
      message:
        "Hi! We're building an offline-first field-operations app for logistics teams and would love to discuss an architecture review for the sync layer. Are you taking new engagements this quarter?",
      read: false,
    },
  });
  console.log("✓ sample message created");
} else {
  console.log("• messages exist — skipping sample message");
}

console.log("\nSeed complete.");
process.exit(0);
