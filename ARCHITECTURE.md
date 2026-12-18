# Architecture and Trust Boundaries

## Components

### Godot client
Owns presentation and input:
- First-person controller and camera.
- Scene rendering and object visuals.
- Targeting/raycast inspection.
- Command entry and action history.
- Inventory/status display.
- Async API client.

Godot is not authoritative for inventory or simulation outcomes.

### Python simulation service
Owns truth:
- Entity registry and world state.
- Player state.
- Inventory and containment.
- Material and operation rules.
- Time and survival systems.
- Validation and action resolution.
- Event log and save/load.

### AI adapter
Calls a configured model runtime. It receives a limited, relevant context and returns a proposal. It has no direct database write access.

### Model manager
Detects hardware, checks runtime availability, selects a compatible model, downloads only with user approval, and verifies inference.

## Request lifecycle

`POST /action/propose` receives player text and current state version.

Backend:
1. Loads authoritative state.
2. Builds a scoped context.
3. Calls model adapter.
4. Parses and validates proposal schema.
5. Validates entity IDs and operation preconditions.
6. Resolves operations deterministically.
7. Commits state changes transactionally.
8. Returns authoritative outcome and updated state version.

Never pass an LLM-provided arbitrary JSON patch to the world-state store.

## Suggested API

- `GET /health` — backend and AI runtime status.
- `GET /world/state` — current state summary.
- `GET /world/entities/nearby` — nearby inspectable entities.
- `POST /action/propose` — submit player intent and receive validated result.
- `POST /world/inspect` — inspect a known entity.
- `POST /save` — save world state.
- `POST /load` — load a save.

Example action request:
```json
{
  "request_id": "client-generated-uuid",
  "state_version": 12,
  "player_text": "I try to remove the tab from the beer can"
}
```

Example authoritative response:
```json
{
  "request_id": "client-generated-uuid",
  "state_version": 13,
  "status": "partial",
  "narration": "You bend the tab upward, but it remains attached.",
  "events": [
    {
      "type": "entity_property_changed",
      "entity_id": "beer_can_01",
      "property": "tab_condition",
      "value": "bent"
    }
  ],
  "state_changes_applied": true
}
```

The event format above is illustrative. Implement a strict allowlist of event types and validate each event in backend code.

## Concurrency and stale state

Each proposal is tied to a state version. If the world changes before the proposal is resolved, discard or re-evaluate the proposal. Do not apply actions based on stale inventory or object condition.

For the first prototype, serialize player actions: one action resolves before the next begins. This is simpler and safer.

## Persistence

Store:
- Current world state.
- Entity records.
- Player state.
- Event/action log.
- Random seed and relevant simulation configuration.
- Selected model and runtime settings (not secrets).

Use SQLite for durable state once the prototype grows beyond simple JSON save files.
