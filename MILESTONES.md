# Implementation Milestones

Build a narrow vertical slice before expanding the world.

## Milestone 1 — 3D exploration
- Godot 4 project.
- First-person movement and mouse look.
- Small boat scene on an ocean.
- Sky, sun, basic waves, day/night.
- Beer can and player clothing represented in scene.
- Inspect target with raycast.
- No AI required yet.

Acceptance: player can walk/look around and inspect the beer can.

## Milestone 2 — command UI and backend
- Python service starts locally.
- Godot sends async HTTP requests.
- Text input and scrolling history.
- Mock AI response initially.
- Request IDs and clear processing state.

Acceptance: typed commands appear in history and receive a mock response without freezing the game.

## Milestone 3 — local model setup
- Detect CPU, RAM, GPU, VRAM, disk.
- Detect/install or guide setup for Ollama.
- Present recommended model and estimated download size.
- Require consent before installing software/downloading large models.
- Pull model, test inference, and support CPU fallback.
- Provider adapter so Ollama is not hardwired into game logic.

Acceptance: first-run setup identifies hardware and verifies a local model.

## Milestone 4 — authoritative world state
- Entity registry with stable IDs.
- Inventory and locations.
- Materials and object conditions.
- Strict action proposal schema.
- Entity and precondition validation.
- Deterministic state changes and event log.
- Save/load.

Acceptance: the model cannot spawn objects or change state directly; all changes pass through backend validation.

## Milestone 5 — general object operations
Start with inspect, pick up, put down, move, tear, cut, bend, break, open, pour, tie, attach, detach, combine, heat, wet, dry, consume, and wait.

Each operation has explicit preconditions, effects, costs, duration, and failure modes.

Acceptance: a novel combination can be reasoned about using general operations and material data, without a one-off recipe.

## Milestone 6 — survival
- Hunger and thirst.
- Health and injuries.
- Fatigue.
- Body temperature and exposure.
- Weather and elapsed time.

Acceptance: actions advance time and survival systems respond deterministically.

## Milestone 7 — expand scenario
- Marine life and fishing.
- Floating debris.
- More boat components.
- Islands and shore environments.
- Weather events and additional scenarios.

Acceptance: content expands without weakening world-state authority.

## Priority order
1. No hallucinated state changes.
2. Consistent world state and consequences.
3. Natural-language action interpretation.
4. Local model setup.
5. 3D exploration and presentation.
6. More simulation systems and content.
