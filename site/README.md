# AI RPG

**Play it: https://ed-slopper.github.io/ai-rpg/**

Describe any world and play in it. An AI is the game master: it tells the story, draws up maps of every place you go, and answers whatever you type or click. The dice are real, and your health, hunger, injuries and bag are kept by the game, not by the AI.

- A rough map of the whole world at the start, with regions, peoples, towns, mountains and seas; the small details appear when you travel there
- Walk around inside buildings in 3D
- Crafting, stealing, levelling up, saved games, your own worlds and picture styles

## The story AI

- **In the browser:** pick a size and press *Download and play*. It is downloaded once (1 to 4.6 GB) and runs on your graphics card with WebGPU. Works best in the newest Chrome or Edge on a computer.
- **Your own Ollama:** allow the site once with `setx OLLAMA_ORIGINS "https://ed-slopper.github.io"`, restart Ollama, then press *Connect*.

Nothing you type is sent to a server. Saved games stay in your browser; *Save a copy* gives you a file.

The [full version for Windows](https://github.com/ed-slopper/survival-sim) also paints a picture of every scene and makes its own sound effects and music.

The files here are made from that repository by `site/build.ps1`; change them there.
