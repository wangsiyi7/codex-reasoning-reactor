---
name: reasoning-budget
description: Estimate, compare, visualize, or calibrate Codex model and reasoning budgets across Luna, Terra, Sol and Light, Medium, High, Extra High, Max, Ultra.
---

# Reasoning Budget

Use this skill when the user asks which Codex model or reasoning level to use, asks about speed or quota trade-offs, or wants the interactive reasoning-budget panel.

## Workflow

1. Summarize the task in one concise sentence without inventing scope.
2. Infer `scope` conservatively:
   - `tiny`: one narrow answer or edit.
   - `small`: a focused change in a few files.
   - `medium`: a feature, diagnosis, or multi-step analysis.
   - `large`: broad migration, research, or cross-project work.
3. Call `estimate_reasoning_budget` for analysis or `show_reasoning_budget` when the user wants to compare, see, choose, or interact with the budget.
4. Explain that time and quota are local estimates, not OpenAI billing or a guarantee.
5. Treat Ultra as multi-agent parallel work, not merely a stronger single-agent reasoning level. Prefer Max when a hard task is not meaningfully divisible.
6. Do not claim the plugin changed Codex's native model picker. The separate local native adapter owns that unsupported host-UI bridge.
7. Call `record_reasoning_outcome` only when the user explicitly asks to record/calibrate an actual outcome, and pass `consent: true`. The ledger intentionally does not retain the task summary.

## Model guidance

- Luna: clear, repeatable, high-volume tasks.
- Terra: everyday engineering and balanced tool use.
- Sol: ambiguous, complex, high-value work requiring judgment and polish.

When recommending, state the chosen model and level first, then give estimated time, relative quota, and the main trade-off in one compact paragraph.
