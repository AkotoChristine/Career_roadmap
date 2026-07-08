"use client";

"use client";

import { useState, type FormEvent } from "react";
import type { Roadmap, RoadmapRequest } from "@/lib/types";
import { RoadmapDisplay } from "@/components/RoadmapDisplay";

export default function Home() {
  // Form field state — one piece of state per input
  const [current, setCurrent] = useState("");
  const [target, setTarget] = useState("");
  const [timeline, setTimeline] = useState("");
  const [skills, setSkills] = useState("");
  const [constraints, setConstraints] = useState("");

  // Submission lifecycle state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); // stops the browser's default form behavior (full page reload)
    setLoading(true);
    setError(null);
    setRoadmap(null);

    const payload: RoadmapRequest = { current, target, timeline, skills, constraints };

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || `Request failed (${res.status})`);
      }

      const data: Roadmap = await res.json();
      setRoadmap(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setRoadmap(null);
    setError(null);
    // Keep form values so the user can edit and resubmit
  }

  return (
    <main className="min-h-screen bg-[#FAF8F4] text-[#1A2B47]">
      <div className="max-w-2xl mx-auto px-6 py-16 md:py-24">
        <header className="mb-12">
          <p className="text-xs uppercase tracking-[0.2em] text-[#8B8678] mb-4 font-mono">
            Roadmap
          </p>
          <h1 className="font-serif text-4xl md:text-5xl font-medium mb-4 leading-[1.1]">
            Plan your next move.
          </h1>
          <p className="text-lg text-[#2E3F5B] leading-relaxed">
            Tell me where you are and where you want to be. I&apos;ll return a phased plan you can save.
          </p>
        </header>

        {!roadmap && (
          <form onSubmit={handleSubmit} className="space-y-10">
            <Field label="Where you are now" required>
              <textarea
                value={current}
                onChange={(e) => setCurrent(e.target.value)}
                placeholder="e.g. Junior frontend developer at a small startup, 2 years of experience"
                rows={2}
                required
                className="form-input"
              />
            </Field>

            <Field label="Where you want to be" required>
              <textarea
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder="e.g. Senior Machine Learning Engineer at a tech company"
                rows={2}
                required
                className="form-input"
              />
            </Field>

            <Field label="Timeline" required>
              <select
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
                required
                className="form-input cursor-pointer"
              >
                <option value="" disabled>Choose a timeline</option>
                <option value="3 months">3 months</option>
                <option value="6 months">6 months</option>
                <option value="12 months">12 months</option>
                <option value="2+ years">2+ years</option>
              </select>
            </Field>

            <Field label="Current skills" optional>
              <textarea
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="e.g. React, TypeScript, basic Python, no ML experience yet"
                rows={2}
                className="form-input"
              />
            </Field>

            <Field label="Constraints" optional>
              <textarea
                value={constraints}
                onChange={(e) => setConstraints(e.target.value)}
                placeholder="e.g. Working full-time, can study evenings and weekends"
                rows={2}
                className="form-input"
              />
            </Field>

            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className="bg-[#1A2B47] text-[#FAF8F4] px-8 py-3.5 text-sm tracking-wide hover:bg-[#2E3F5B] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Building your roadmap..." : "Generate roadmap →"}
              </button>
            </div>

            {error && (
              <div className="border-l-2 border-red-500 pl-4 py-2 text-sm text-red-700">
                {error}
              </div>
            )}
          </form>
        )}

        {/* Raw preview — Step 4 will replace this with a properly designed view */}
        {/* {roadmap && (
          <div>
            <div className="mb-6 flex items-center justify-between">
              <p className="text-xs uppercase tracking-[0.2em] text-[#8B8678] font-mono">
                Your roadmap (raw preview)
              </p>
              <button
                onClick={handleReset}
                className="text-sm underline hover:no-underline"
              >
                Start over
              </button>
            </div>
            <pre className="bg-white border border-[#D8D2C4] p-6 overflow-auto text-xs leading-relaxed">
              {JSON.stringify(roadmap, null, 2)}
            </pre>
            <p className="mt-4 text-sm text-[#8B8678] italic">
              In Step 4, we&apos;ll replace this raw preview with a properly designed view.
            </p>
          </div>
        )} */}
        {roadmap && <RoadmapDisplay roadmap={roadmap} onReset={handleReset} />}
      </div>
    </main>
  );
}

// A small helper component to keep the form code DRY
function Field({
  label,
  required,
  optional,
  children,
}: {
  label: string;
  required?: boolean;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs uppercase tracking-[0.15em] text-[#8B8678] mb-2 font-mono">
        {label}
        {required && <span className="text-[#C48B3B]"> *</span>}
        {optional && <span className="text-[#8B8678]/70 normal-case tracking-normal text-[10px] ml-1">(optional)</span>}
      </label>
      {children}
    </div>
  );
}