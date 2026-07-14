# Budget model

Reactor is an explanatory heuristic, not a billing calculator. Its purpose is to expose direction and uncertainty before execution.

## Inputs

- `task_summary`: short task description used for complexity and parallelism signals;
- `model`: Luna, Terra, or Sol project profile;
- `level`: Light, Medium, High, XHigh, Max, or Ultra;
- `scope`: tiny, small, medium, or large;
- `files_count`: bounded estimate of touched files;
- `context_tokens`: optional context-size signal;
- `parallelizable`: explicit override or conservative inference.

## Time midpoint

At a high level:

```text
midpoint = scope baseline
         × profile time factor
         × mode time factor
         × text factor
         × file factor
         × context factor
         × complexity factor
         × Ultra parallel benefit
         × Ultra coordination overhead
         × local calibration factor
```

The displayed range widens when little task information is available. Longer summaries reduce the uncertainty band but do not create high confidence by themselves.

## Relative quota

Quota pressure is a dimensionless multiplier against Reactor's Terra/High baseline:

```text
relative quota = profile factor
               × mode factor
               × complexity adjustment
               × file-count adjustment
               × optional calibration
```

It is deliberately labeled “relative.” It is not currency, token billing, account credits, subscription usage, or a prediction from an OpenAI billing endpoint.

## Fit

Task fit starts from a profile baseline and mode adjustment, then applies transparent penalties. Examples:

- Luna is penalized for large or highly complex work;
- Sol is slightly penalized for tiny tasks;
- Max is penalized for tiny work;
- Ultra is strongly penalized when the task is not meaningfully divisible.

Fit is guidance, not a benchmark result.

## Max versus Ultra

Max increases the depth allocated to one task. Ultra includes three conceptual parallel agents plus coordination overhead. When work is divisible, Ultra may reduce the wall-clock midpoint while increasing the relative quota multiplier. When work is serial, Reactor recommends Max instead.

## Calibration

Only outcomes explicitly recorded with `consent: true` enter the local JSONL ledger. The task summary is used for that estimate but is not retained in the row. Reactor uses the median ratio between actual duration and predicted midpoint across recent valid samples, clamped to a conservative range. This calibration affects local timing only and is not uploaded.

## Known limits

- Runtime depends on environment, task ambiguity, tools, network, and human review.
- Text keyword signals are language-limited heuristics.
- File count and context size are imperfect proxies for work.
- The project profiles are not official model benchmarks.
- No estimate is a promise of completion, cost, or reliability.
