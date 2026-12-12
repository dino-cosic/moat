import { Chat } from "@/components/Chat";
import { APP_NAME, APP_TAGLINE } from "@/lib/brand";

export default function ChatPage() {
  return (
    <main className="flex flex-1 flex-col">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-3xl items-baseline gap-3 px-4 py-4">
          <h1 className="text-lg font-semibold">{APP_NAME}</h1>
          <p className="text-sm text-muted">{APP_TAGLINE}</p>
        </div>
      </header>
      <Chat />
    </main>
  );
}
