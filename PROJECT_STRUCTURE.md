# Suggested Repository Layout

```text
survival_game/
├── godot/
│   ├── scenes/
│   │   ├── main.tscn
│   │   ├── boat.tscn
│   │   └── player.tscn
│   ├── scripts/
│   │   ├── player_controller.gd
│   │   ├── camera_controller.gd
│   │   ├── interaction_controller.gd
│   │   ├── ai_client.gd
│   │   └── ui_controller.gd
│   ├── ui/
│   └── assets/
├── backend/
│   ├── main.py
│   ├── api/
│   ├── ai/
│   │   ├── provider.py
│   │   ├── ollama_client.py
│   │   ├── model_manager.py
│   │   ├── hardware_detection.py
│   │   └── prompt_manager.py
│   ├── simulation/
│   │   ├── world_state.py
│   │   ├── entity.py
│   │   ├── action_validator.py
│   │   ├── operations.py
│   │   ├── material_system.py
│   │   ├── inventory.py
│   │   ├── time_system.py
│   │   └── survival.py
│   ├── data/
│   │   ├── materials.json
│   │   ├── objects.json
│   │   └── scenarios/
│   └── tests/
├── schemas/
├── prompts/
├── config/
└── launcher/
```

Keep modules small and testable. The backend should be runnable without Godot so simulation tests can execute quickly.
