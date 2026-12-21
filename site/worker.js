// the story AI runs here, on the visitor's own graphics card, away from the page so the game stays smooth
import { WebWorkerMLCEngineHandler } from "https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.89/+esm";
const handler = new WebWorkerMLCEngineHandler();
self.onmessage = m => handler.onmessage(m);
