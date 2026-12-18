# Project Handoff: Realistic AI-Driven 3D Survival Simulation

## 1. Project overview

Build a 3D survival game in which the player interacts with the world primarily through natural language. The player can attempt almost anything they can reasonably describe. A local AI model interprets the player's intention and proposes a course of action. An authoritative simulation validates the proposal against the actual world state, physical constraints, and available resources.

This is not a conventional crafting game built around a fixed list of recipes. Players should be able to improvise, dismantle, combine, modify, and repurpose objects in ways the developers did not individually anticipate.

The AI is a reasoning assistant and simulation referee—not an unrestricted storyteller.

### Starting scenario

The player wakes in a small boat somewhere in the Pacific Ocean, with no memory of how they got there. They are wearing ordinary clothes. A partially empty beer can is in the boat. The player must survive.

Example player actions:
- Inspect the boat.
- Pick up the beer can.
- Try to remove the can tab.
- Pull thread or fabric from clothing.
- Try to attach materials together.
- Attempt to fish using improvised equipment.

Each action is evaluated separately. Outcomes can be successful, partially successful, unsuccessful, or uncertain. The game should explain why.

## 2. Core design principles

1. **Reality over compliance:** The AI must not agree with impossible player claims or requests.
2. **World state is authoritative:** Only the simulation defines what exists and where it is.
3. **Natural-language freedom:** Players are not limited to predefined command phrases or recipes.
4. **Persistent consequences:** Damage, consumption, movement, injury, and transformations persist.
5. **No free resources:** Materials must come from real objects and be accounted for.
6. **Uncertainty is allowed:** A plausible attempt can fail or produce an unreliable result.
7. **Replaceable models:** The game must not depend on one specific LLM vendor or model family.

## 3. Recommended technology

### Godot 4
Use Godot for the 3D world, first-person movement, camera, interaction raycasts, UI, object visuals, and environmental presentation.

### Python backend
Use Python for:
- World-state storage and updates.
- Object/material definitions.
- Action validation and simulation rules.
- AI provider adapters.
- Hardware detection.
- Model selection and setup.
- Action history and persistence.

### Ollama
Use Ollama as the initial local inference runtime. Check whether it is installed, discover available models, pull the chosen model, and verify inference. Keep the runtime behind an adapter so another local or remote inference provider can be added later.

### Communication
Use a local HTTP API with JSON payloads between Godot and Python. Keep requests asynchronous so the 3D game never freezes while inference is running.

## 4. Critical architecture: proposal versus authority

**Never let the LLM directly modify world state.**

Recommended flow:

1. Player submits natural-language intent.
2. Backend reads the current authoritative world state.
3. Relevant context is assembled: inventory, nearby objects, player condition, environment, and relevant history.
4. LLM returns a structured action proposal.
5. Backend validates schema, object IDs, reachability, resources, prerequisites, and physical constraints.
6. Deterministic simulation resolves the action.
7. Only validated operations update world state.
8. Godot receives the authoritative result and updates visuals/UI.
9. The event is recorded in the action log.

The LLM's claimed outcome is never treated as proof.

### Example

Player: "I pull thread from my shirt and tie it to the beer tab."

The model might propose:
- Remove a small amount of thread from the shirt.
- Attach the thread to the tab.
- Produce a weak improvised line.

The simulation checks:
- Does the shirt exist and is it accessible?
- Is it made from a material that can plausibly yield thread?
- Does the player have a suitable way to extract it?
- Does the thread quantity and condition support the proposed operation?
- Does the tab exist and can it be attached?
- Is the resulting connection strong enough for the intended use?

The result may be partial: the player extracts a few fibers, but cannot make a dependable line. The shirt and inventory are updated only for what actually occurred.

## 5. World-state model

Maintain a persistent structured database of entities. Each entity has a stable ID and only the properties relevant to it.

Potential properties:
- ID and display name.
- Entity type.
- Material composition.
- Mass and dimensions.
- Shape and structural integrity.
- Condition and damage.
- Sharpness, flexibility, hardness.
- Flammability and water resistance.
- Temperature and wetness.
- Contents and quantities.
- Location and accessibility.
- Ownership/containment relationships.
- Modification history.
- Visual representation key.

Do not rely on display names as identifiers. Use stable IDs.

### Object transformations

Actions should update or consume source entities. If a strip is cut from a shirt, the shirt's condition/available material changes and the strip becomes a separate entity only if the operation genuinely produced one. Do not add a crafted output while leaving all input materials unchanged.

## 6. Physical simulation

Use a hybrid system:
- Deterministic rules for quantities, object existence, inventory, time, resource consumption, and known material constraints.
- Carefully scoped physical approximations for force, strength, leverage, friction, buoyancy, heat, moisture, and structural integrity.
- LLM reasoning for interpreting intent, suggesting steps, and explaining outcomes—not for overriding deterministic constraints.

Start with a small set of supported operations:
- Inspect.
- Pick up / put down.
- Move / carry.
- Tear.
- Cut.
- Bend.
- Break.
- Open / close.
- Pour / drain.
- Tie / attach / detach.
- Combine.
- Heat / cool.
- Wet / dry.
- Consume.
- Wait.

Operations should have preconditions, effects, costs, and failure modes. Extend the operation library as the simulation grows.

Avoid pretending to have full real-world physics. Model the constraints needed for gameplay and clearly represent uncertainty.

## 7. Anti-hallucination safeguards

- Supply the LLM with relevant state, not unrestricted authority.
- Treat player statements as intentions, not facts.
- Require structured output matching a strict schema.
- Validate every referenced entity ID against the current world.
- Reject nonexistent items and impossible locations.
- Validate resource quantities and consume inputs.
- Never accept model-proposed world spawns or arbitrary state patches.
- Resolve outcomes in simulation code.
- Record before/after state and the reason for each accepted or rejected action.
- Treat model output as untrusted input; validate and sanitize all fields.
- Add regression tests for prompt injection, impossible requests, and repeated actions.

The model should be allowed to say:
- Impossible under the current conditions.
- You do not possess the required material.
- You cannot reach that object.
- The material is too weak for that purpose.
- You can attempt it, but success is uncertain.
- More information is needed; inspect the object first.

## 8. User interface

Main screen:
- 3D environment fills most of the display.
- First-person movement and mouse-look.
- Text command input at the bottom.
- Scrollable action/history panel.
- Optional inventory and status panels.
- Clear processing indicator while an action is evaluated.

Player can also click or target nearby objects to inspect them, but natural language remains the primary interaction method.

Use simple meshes and placeholder visuals initially. Emoji or text icons are acceptable in inventory and UI for objects without assets. A placeholder visual must correspond to a real entity in the world state; it must not imply an object exists when it does not.

## 9. Hardware detection and model setup

On first launch, inspect:
- OS and architecture.
- CPU model and logical/physical cores where available.
- Total and available system RAM.
- GPU vendor/model.
- Dedicated GPU memory / VRAM where available.
- Available disk space.
- Ollama installation and service availability.
- Existing local models.

Use NVIDIA `nvidia-smi` when available, but support AMD, Intel, and CPU-only systems through platform-specific detection and graceful fallback.

### Model selection

Choose based on actual memory budget, context length, runtime overhead, and expected concurrency—not just advertised model-weight size.

Initial broad guidelines (must be benchmarked and treated as estimates):
- 8 GB RAM, CPU-only: small 1B–3B quantized model.
- 16 GB RAM, CPU-only: 3B–7B quantized model, depending on context and available memory.
- 16 GB RAM with 6 GB VRAM: small/medium quantized model with partial CPU offload if needed.
- 32 GB RAM with 8–12 GB VRAM: often 7B–14B quantized models, depending on quantization and context.
- 64 GB RAM with 16–24 GB VRAM: larger models may be practical.

Prioritize instruction following, structured output reliability, reasoning, and speed. A smaller model that obeys the simulation contract is preferable to a larger model that fabricates results.

Use current model registry metadata rather than hardcoding outdated tags. Check disk space and obtain consent before large downloads. Show progress, allow cancellation, and verify the downloaded model with a test inference. CPU inference should be a fallback, not a fatal error.

Do not silently install system software or download multi-gigabyte models without clear user consent. Explain what will be installed and how much disk space is expected when known.

## 10. Survival systems

Implement gradually:
- Hunger.
- Thirst.
- Fatigue.
- Health and injuries.
- Body temperature.
- Sun exposure.
- Weather exposure.

Later:
- Infection and wound deterioration.
- Food spoilage.
- Dehydration progression.
- Heat exhaustion and hypothermia.
- Sleep deprivation.
- Nutrition.

These are simulation variables with explicit rules. The LLM may explain them but must not arbitrarily change them.

Time advances according to action duration. The simulation—not the LLM—calculates elapsed time and applies survival effects.

## 11. Performance

- Run inference asynchronously.
- Never block the Godot render/input loop.
- Keep the LLM context compact and relevant.
- Keep the complete authoritative world state outside the prompt.
- Cache static object/material definitions.
- Use an event log and summarized history for continuity.
- Add request IDs and state-version checks so stale AI responses cannot overwrite newer state.
- Prevent multiple simultaneous actions from applying against the same outdated world version.

## 12. Final vision

The player can think creatively and attempt almost anything. The game does not need a developer-authored recipe for every idea. The AI interprets intent and suggests plausible operations; the simulation enforces object existence, material properties, resources, time, and consequences.

**The player controls what they attempt. The AI evaluates what they intend. The simulation determines what actually happens.**
