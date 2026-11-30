import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// No StrictMode: its dev-only double mount loads the character twice into one scene
// and duplicates every scroll timeline (frozen T-pose ghost).
createRoot(document.getElementById("root")!).render(<App />);
