"use client";

import { useState } from "react";
import type { Roadmap, Phase } from "@/lib/types";

type Props = {
  roadmap: Roadmap;
  onReset: () => void;
};

export function RoadmapDisplay({ roadmap, onReset }: Props) {
  const [downloading, setDownloading] = useState(false);

  async function handleDownload() {
    const element = document.getElementById("roadmap-content");
    if (!element) return;

    setDownloading(true);
    try {
      // Dynamic import: html2pdf.js uses window, so it can only load in the browser
      const html2pdf = (await import("html2pdf.js")).default;

      await html2pdf()
        .set({
          margin: [15, 15, 15, 15],
          filename: "career-roadmap.pdf",
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: {
            scale: 2,
            useCORS: true,
            backgroundColor: "#FAF8F4",
          },
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
          pagebreak: { mode: ["avoid-all", "css", "legacy"] },
        })
        .from(element)
        .save();
    } catch (err) {
      console.error("PDF generation failed:", err);
      alert("Could not generate PDF. Please try again.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div>
      {/* Everything inside this article is what gets captured into the PDF */}
      <article id="roadmap-content" className="space-y-16">
        <header>
          <p className="text-xs uppercase tracking-[0.2em] text-[#8B8678] mb-6 font-mono">
            Your roadmap
          </p>
          <p className="text-xl leading-relaxed text-[#1A2B47] font-serif">
            {roadmap.summary}
          </p>
        </header>

        <section className="space-y-16">
          {roadmap.phases.map((phase) => (
            <PhaseBlock key={phase.number} phase={phase} />
          ))}
        </section>

        {roadmap.key_resources?.length > 0 && (
          <section className="border-t border-[#D8D2C4] pt-12">
            <p className="text-xs uppercase tracking-[0.2em] text-[#8B8678] mb-8 font-mono">
              Key resources
            </p>
            <div className="space-y-6">
              {roadmap.key_resources.map((resource, i) => (
                <div key={i}>
                  <div className="flex items-baseline gap-3 mb-1 flex-wrap">
                    <h3 className="font-serif text-lg font-medium">{resource.name}</h3>
                    <span className="text-xs uppercase tracking-wider text-[#C48B3B] font-mono">
                      {resource.type}
                    </span>
                  </div>
                  <p className="text-[#2E3F5B] leading-relaxed">{resource.why}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {roadmap.watch_outs?.length > 0 && (
          <section className="border-t border-[#D8D2C4] pt-12">
            <p className="text-xs uppercase tracking-[0.2em] text-[#8B8678] mb-8 font-mono">
              Watch out for
            </p>
            <ul className="space-y-4">
              {roadmap.watch_outs.map((item, i) => (
                <li key={i} className="flex gap-4">
                  <span className="text-[#C48B3B] font-mono text-sm pt-1 shrink-0">→</span>
                  <span className="text-[#2E3F5B] leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>

      {/* Footer is OUTSIDE #roadmap-content so the buttons don't appear in the PDF */}
      <footer className="border-t border-[#D8D2C4] pt-8 mt-16 flex items-center justify-between">
        <button
          onClick={onReset}
          className="text-sm underline hover:no-underline text-[#1A2B47]"
        >
          Start over
        </button>
        <button
          onClick={handleDownload}
          disabled={downloading}
          className="bg-[#1A2B47] text-[#FAF8F4] px-6 py-3 text-sm tracking-wide hover:bg-[#2E3F5B] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {downloading ? "Generating PDF..." : "Download PDF →"}
        </button>
      </footer>
    </div>
  );
}

function PhaseBlock({ phase }: { phase: Phase }) {
  return (
    <div className="border-t border-[#D8D2C4] pt-12">
      <div className="flex items-baseline gap-6 mb-8">
        <span className="font-serif text-6xl md:text-7xl text-[#C48B3B] leading-none tracking-tight">
          {String(phase.number).padStart(2, "0")}
        </span>
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#8B8678] mb-1 font-mono">
            {phase.duration}
          </p>
          <h2 className="font-serif text-3xl font-medium leading-tight">
            {phase.title}
          </h2>
        </div>
      </div>

      <p className="text-lg text-[#2E3F5B] leading-relaxed mb-10 max-w-prose">
        {phase.focus}
      </p>

      {phase.skills_to_build?.length > 0 && (
        <div className="mb-10">
          <p className="text-xs uppercase tracking-[0.15em] text-[#8B8678] mb-3 font-mono">
            Skills to build
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {phase.skills_to_build.map((skill, i) => (
              <li key={i} className="text-[#1A2B47]">{skill}</li>
            ))}
          </ul>
        </div>
      )}

      {phase.actions?.length > 0 && (
        <div className="mb-10">
          <p className="text-xs uppercase tracking-[0.15em] text-[#8B8678] mb-4 font-mono">
            Actions
          </p>
          <div className="space-y-6">
            {phase.actions.map((action, i) => (
              <div key={i} className="flex gap-5">
                <span className="font-mono text-sm text-[#8B8678] pt-1 shrink-0">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h4 className="font-medium text-[#1A2B47] mb-1">{action.title}</h4>
                  <p className="text-[#2E3F5B] leading-relaxed">{action.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {phase.milestone && (
        <div className="bg-white border-l-2 border-[#C48B3B] pl-5 py-4">
          <p className="text-xs uppercase tracking-[0.15em] text-[#8B8678] mb-1 font-mono">
            Milestone
          </p>
          <p className="text-[#1A2B47]">{phase.milestone}</p>
        </div>
      )}
    </div>
  );
}