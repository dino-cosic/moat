// npm run moat [-- '<intake json>']  ->  runs the Moat pipeline in the terminal (no cache, live).
import { config } from "dotenv";
config({ path: ".env.local" });
config();

const { runMoat } = await import("../src/lib/moat");
const { IntakeSchema } = await import("../src/lib/moat-types");

const DEFAULT_INTAKE = {
  stage: "running",
  business: "Corner Cup",
  category: "coffee shop",
  location: "Andersonville, Chicago",
  goal: "More people on weekday mornings",
  competitors: "Starbucks on Clark St",
  hours: "Mon-Sat 7-3",
};

const parsed = IntakeSchema.safeParse(
  process.argv[2] ? JSON.parse(process.argv[2]) : DEFAULT_INTAKE,
);
if (!parsed.success) {
  console.error(parsed.error.message);
  process.exit(1);
}

const t0 = Date.now();
const secs = () => ((Date.now() - t0) / 1000).toFixed(1);
try {
  const { result, notes, credits } = await runMoat(parsed.data, (e) => {
    if (e.type === "step") console.log(`[${secs()}s] ${e.stage}: ${e.message}`);
    else if (e.type === "search")
      console.log(
        `[${secs()}s] searched ${e.done}/${e.total} (${e.found} pages)`,
      );
  });
  console.log(JSON.stringify(result, null, 2));
  if (notes.length) console.log("\nNotes:\n- " + notes.join("\n- "));
  console.log(`\nTavily credits: ${credits} | elapsed: ${secs()}s`);
} catch (e) {
  console.error("Run failed:", e instanceof Error ? e.message : e);
  process.exit(1);
}
