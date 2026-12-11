# Diagram layout

The stage is an SVG with a fixed `viewBox="0 0 1000 560"`, scaled to fit the centre column (about
0.7× to 0.9× on a laptop). On phones the diagram keeps a 660 px minimum width and scrolls sideways,
so lay it out for the laptop. `validate.mjs` checks the rules below and names the node to move.

## Canvas grid

Think in four columns and five rows. Data flows left to right, like the reader's eye.

| Column | Centre x | Typical nodes |
|---|---|---|
| A | 80–130 | client, producer, entry service |
| B | 340–440 | API, router / exchange, broker, edge |
| C | 610–660 | queues, databases, middle services |
| D | 860–890 | consumers, workers, third parties, analytics |

| Row | Centre y | Use |
|---|---|---|
| top | 80–140 | first branch; keep x away from 500 if a step shows a pill |
| upper | 170–200 | |
| middle | 260–300 | the main path; put the story's spine here |
| lower | 380–420 | |
| bottom | 440–490 | last branch, DLQ, failure sink |

Keep 30 px or more of empty space between node boxes. Rows 110–140 px apart fit three branches; 100 px
apart fit four small consumers.

## Node sizes

Default width × height by kind (height grows to 62–64 when there is a `sub`):

| kind | width | height |
|---|---|---|
| client, api, ext, db, consumer, dlq, bin, note | 150 | 52 (64 with sub) |
| queue | 190 | 80 (+ sub below the box) |
| exchange (hexagon) | 190 | 70 |
| log | 290 | 86 |

Text widths in JetBrains Mono (about 0.6 em per character):

- node label, 17 px: about 10.3 px per character, plus 22 px padding (44 px for the hexagon)
- node sub, 13 px: about 7.9 px per character
- edge label, 13.5 px: about 8.2 px per character, plus 12 px
- pill, 16 px: about 9.6 px per character, plus 56 px

So a 150-wide node fits a 12-character label; `'Order Service'` (13) needs `w: 170`;
`'email.order-created'` (19) needs `w: 220`. Pass the width as the 6th argument of `N()`.

## Edge labels need room

An edge label sits above the middle of a horizontal arrow. If the gap between two nodes is shorter than
the label, the label runs into the node borders. For horizontal neighbours:

```
gap = (xB − wB/2) − (xA + wA/2) − 12   ≥   label length × 8.2 + 12
```

Fixes, in order of preference: move the nodes apart, narrow a node with a short label, shorten the
label (`'publish'` instead of `'order.created'`; put the full name in the pill or the step text), or
leave the label empty. Diagonal edges have plenty of room.

## The pill

The pill is centred at (500, 30), 38 px tall, up to 940 px wide. In steps that use one, keep nodes whose
box comes within about 60 px of the top away from x = 500 (columns A and D are fine). Lessons with a
pill on most steps start their top row at y ≥ 110.

## Recipes

Request / response chain (one row):

```js
client:N(80,280,'Client','web / mobile','client',130), api:N(335,280,'Order API','','api',160),
db:N(610,90,'Database','PostgreSQL','db'), email:N(880,170,'Email','provider','ext'),
push:N(880,320,'Push','service','ext')
```

Fan-out through a router to three queues and three workers:

```js
P:N(110,280,'Producer','','api'), X:N(380,280,'orders.events','topic','exchange'),
q1:N(655,140,'email','','queue'), q2:N(655,280,'notification','','queue'), q3:N(655,420,'alerts','','queue'),
c1:N(890,140,'Email','','consumer',150), c2:N(890,280,'Notify','','consumer',150), c3:N(890,420,'On-call','','consumer',150)
```

Competing consumers on one queue:

```js
P:N(100,280,'Producer','','api',140), Q:N(430,280,'task queue','','queue'),
W1:N(790,170,'Worker 1','','consumer'), W2:N(790,390,'Worker 2','','consumer')
```

Queue versus log (two lanes):

```js
P:N(130,170,'Producer','','api'), Q:N(450,170,'queue','','queue'), C:N(810,170,'Consumer','','consumer',170),
P2:N(130,420,'Producer','','api'), Lg:N(470,420,'event log','','log'),
G1:N(860,350,'billing','consumer group','consumer',170), G2:N(860,490,'analytics','consumer group','consumer',170)
```

Failure modes (main path, a "dropped" bin above, a DLQ below):

```js
P:N(130,300,'Producer','','api'), B:N(440,300,'Broker','exchange + queue','exchange',200),
T:N(440,90,'dropped','','bin',130), C:N(770,300,'Consumer','','consumer',170), D:N(770,480,'DLQ','','dlq',130)
```

## Timing the packets

- One hop takes about 1.05 s. Chain hops with delays 0, 1, 2, 3…
- Parallel copies (fan-out) share a delay. Competing consumers alternate with delays 0, .6, 1.2, 1.8.
- A burst (load spike) uses delays .25 apart from the same source.
- An `err` packet stops at about 60 % of its path and fades: use it for timeouts, crashes and drops.
- The step loops about 1.4 s after its last packet arrives, so keep a step under about 6 s of flow.
