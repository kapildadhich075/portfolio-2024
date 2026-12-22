// Made by scripts/make-records.mjs. Each one is silent for a second, then the needle lands.
export const NEEDLE_MS = 1000;

export const RECORDS = [
  { id: "night-drive", title: "Night drive", kind: "Slow piano" },
  { id: "rickshaw", title: "Rickshaw, 2 a.m.", kind: "Keys, bass and a lazy beat" },
  { id: "first-rain", title: "First rain", kind: "Plucked strings and a drone" },
].map((record) => ({ ...record, src: `/story/${record.id}.m4a`, sleeve: `/story/sleeve-${record.id}.jpg` }));
