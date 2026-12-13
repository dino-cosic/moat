// npm run startup [-- '<intake json>']  ->  runs the paperwork guide in the terminal (live, no cache).
import { config } from "dotenv";
config({ path: ".env.local" });
config();

const { runStartup } = await import("../src/lib/startup");
const { IntakeSchema } = await import("../src/lib/moat-types");

const DEFAULT_INTAKE = {
  stage: "planning",
  category: "bakery",
  location: "Andersonville, Chicago",
  goal: "Open a neighborhood bakery",
};
const raw = process.argv[2] ? JSON.parse(process.argv[2]) : DEFAULT_INTAKE;
const intake = IntakeSchema.parse(raw);
const t = Date.now();
const { guide, notes, credits } = await runStartup(intake);
console.log(JSON.stringify({ guide, notes }, null, 2));
console.log(
  `\n${guide.steps.length} steps, ${credits} credits, ${((Date.now() - t) / 1000).toFixed(1)}s`,
);
