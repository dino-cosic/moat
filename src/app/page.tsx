import { MoatApp } from "@/components/moat/MoatApp";
import { APP_NAME, APP_TAGLINE } from "@/lib/brand";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <header className="mx-auto w-full max-w-xl px-4 pt-6 pb-2">
        <h1 className="text-2xl font-semibold tracking-tight">{APP_NAME}</h1>
        <p className="mt-1 text-base text-muted text-balance">{APP_TAGLINE}</p>
      </header>
      <MoatApp />
    </main>
  );
}
