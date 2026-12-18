> **Dec 2026:** start at `http://localhost:8765/` to choose a situation (sea survival or starship captain). See `HANDOFF_THREEJS.md` and `STARSHIP_DESIGN.md`.

> **Update:** The current plan is the browser version: **[HANDOFF_THREEJS.md](HANDOFF_THREEJS.md)**. To play the prototype, double-click `start.bat`. The rest of this file is the older Godot/Python spec, kept for reference.

# Realistic AI-Driven 3D Survival Game — Handoff

This package contains the project handoff/specification for a 3D survival game controlled through natural language, with a local LLM proposing actions and an authoritative simulation validating them.

## Core principle

**The player controls what they attempt. The AI interprets the intention. The simulation determines what actually happens.**

The LLM must never directly create objects, alter inventory, change the environment, or declare an outcome authoritative. It submits structured action proposals; deterministic simulation code validates and applies permitted changes.

## Recommended stack

- **Godot 4** — 3D world, first-person controller, UI, object interaction.
- **Python** — simulation backend, world state, action validation, hardware detection, model management.
- **Ollama** — local model runtime and model downloads.
- **HTTP/JSON** — communication between Godot and Python.

## Suggested first playable prototype

A small fiberglass boat in the Pacific Ocean. The player wakes wearing ordinary clothes. A partially empty beer can is on the boat. The player can walk, look around, inspect objects, and type natural-language actions.

Start with a small environment and a handful of real objects. Prioritize simulation integrity over graphics.

## Package contents

- `HANDOFF.md` — full design and implementation handoff.
- `ARCHITECTURE.md` — system boundaries and action-validation flow.
- `AI_RULES.md` — model behavior contract and anti-hallucination requirements.
- `MILESTONES.md` — staged implementation plan and acceptance criteria.
- `TEST_CASES.md` — hallucination, continuity, and simulation tests.
- `PROJECT_STRUCTURE.md` — suggested repository layout.
- `schemas/action_proposal.schema.json` — example JSON Schema for LLM proposals.
- `schemas/world_object.example.json` — example authoritative object record.
- `prompts/system_prompt.txt` — starter system prompt.

This is a development handoff, not a playable game or a complete implementation.
