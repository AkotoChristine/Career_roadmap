// lib/types.ts

export type RoadmapRequest = {
  current: string;
  target: string;
  timeline: string;
  skills?: string;
  constraints?: string;
};

export type Action = {
  title: string;
  detail: string;
};

export type Phase = {
  number: number;
  title: string;
  duration: string;
  focus: string;
  skills_to_build: string[];
  actions: Action[];
  milestone: string;
};

export type Resource = {
  name: string;
  type: string;
  why: string;
};

export type Roadmap = {
  summary: string;
  phases: Phase[];
  key_resources: Resource[];
  watch_outs: string[];
};