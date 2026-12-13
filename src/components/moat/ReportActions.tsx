"use client";

import { useState } from "react";
import type { Intake, MoatResult, StartupGuide } from "@/lib/moat-types";
import { reportText } from "@/lib/report-text";

const btn =
  "inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border-2 border-[#0e2447] bg-card px-5 text-lg font-semibold hover:bg-yellow active:translate-y-px";

export function ReportActions({
  result,
  intake,
  startup,
  paperwork,
}: {
  result: MoatResult;
  intake: Intake;
  startup?: StartupGuide | null;
  paperwork?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [to, setTo] = useState("");
  const [copied, setCopied] = useState(false);

  const title = intake.business?.trim() || `A new ${intake.category}`;
  const subject = `Your plan: ${title}`;
  const full = reportText(result, intake, startup);
  // Web links break past ~2000 chars, so trim the body.
  const body =
    full.length > 1500
      ? full.slice(0, 1500).trimEnd() +
        "...\n\n(Use Export as PDF for the full report.)"
      : full;
  const q = (s: string) => encodeURIComponent(s);
  const addr = to.trim();

  const links = [
    [
      "Gmail",
      `https://mail.google.com/mail/?view=cm&fs=1&to=${q(addr)}&su=${q(subject)}&body=${q(body)}`,
    ],
    [
      "Outlook",
      `https://outlook.live.com/mail/0/deeplink/compose?to=${q(addr)}&subject=${q(subject)}&body=${q(body)}`,
    ],
    ["Mail app", `mailto:${addr}?subject=${q(subject)}&body=${q(body)}`],
  ] as const;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${subject}\n\n${full}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {}
  };

  return (
    <div className="print:hidden">
      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className={btn}
        >
          Send email for the report
        </button>
        <button type="button" onClick={() => window.print()} className={btn}>
          Export as PDF
        </button>
        {paperwork}
      </div>
      {open && (
        <div className="mt-3 rounded-2xl border-2 border-[#0e2447] bg-card p-4">
          <label
            className="block text-sm font-semibold text-muted"
            htmlFor="report-to"
          >
            Email address (optional)
          </label>
          <input
            id="report-to"
            type="email"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="you@example.com"
            className="mt-1 min-h-12 w-full rounded-xl border-2 border-[#0e2447] px-3 text-lg"
          />
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            {links.map(([label, href]) => (
              <a
                key={label}
                href={href}
                target={label === "Mail app" ? undefined : "_blank"}
                rel="noopener noreferrer"
                className={btn}
              >
                Open in {label}
              </a>
            ))}
            <button type="button" onClick={copy} className={btn}>
              {copied ? "Copied!" : "Copy text"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
