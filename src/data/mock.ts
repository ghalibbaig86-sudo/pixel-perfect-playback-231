import brain from "@/assets/thumb-brain.jpg";

export type Thumb = "violet" | "blush" | "mint" | "sky" | "neutral";
export const thumbClass: Record<Thumb, string> = {
  violet: "thumb-violet",
  blush: "thumb-blush",
  mint: "thumb-mint",
  sky: "thumb-sky",
  neutral: "thumb-neutral",
};

export interface Member { name: string; role: string; tone: Thumb }
export const members: Member[] = [
  { name: "Sophia Brown", role: "Designer", tone: "violet" },
  { name: "Alex Johnson", role: "Engineer", tone: "blush" },
  { name: "Daniel Turner", role: "Surgeon", tone: "mint" },
];

export interface Video { title: string; meta: string; duration: string; image?: string; tone: Thumb }
export const videos: Video[] = [
  { title: "Brain Aneurysm Clipping with the Leica M530", meta: "Neurosurgery · 2 days ago", duration: "12:48", image: brain, tone: "violet" },
  { title: "Q1 Design Review — Finalize the next Steps", meta: "Design team · 4 days ago", duration: "34:10", tone: "blush" },
  { title: "Material motion guidelines", meta: "Design system · 1 week ago", duration: "08:22", tone: "sky" },
];

export interface Notice { name: string; text: string; time: string; tab: "Overview" | "Shared" | "Comments"; tone: Thumb }
export const notices: Notice[] = [
  { name: "Sophia Brown", text: "shared “Q1 Design Review” with you", time: "2m", tab: "Shared", tone: "violet" },
  { name: "Alex Johnson", text: "commented on Material motion guidelines", time: "18m", tab: "Comments", tone: "blush" },
  { name: "Daniel Turner", text: "uploaded a new surgery video", time: "1h", tab: "Overview", tone: "mint" },
  { name: "Sophia Brown", text: "replied: “Looks great, ship it!”", time: "3h", tab: "Comments", tone: "violet" },
];

export type SavedType = "Video" | "Doc" | "Link";
export interface SavedItem { id: number; title: string; type: SavedType; source: string; tone: Thumb; image?: string }
export const savedItems: SavedItem[] = [
  { id: 1, title: "Brain Aneurysm Clipping with the Leica M530", type: "Video", source: "Neurosurgery reference", tone: "violet", image: brain },
  { id: 2, title: "Q2 Design Review — Finalize the Next Steps", type: "Doc", source: "Design team", tone: "blush" },
  { id: 3, title: "Material motion guidelines", type: "Link", source: "material.io", tone: "sky" },
  { id: 4, title: "Anatomy: Language Mapping", type: "Video", source: "Neurosurgery reference", tone: "violet" },
  { id: 5, title: "Onboarding checklist for new teammates", type: "Doc", source: "Team onboarding", tone: "mint" },
  { id: 6, title: "Inclusive design patterns cheat sheet", type: "Link", source: "Design inspiration", tone: "neutral" },
  { id: 7, title: "Endoscopic Pituitary Surgery Walkthrough", type: "Video", source: "Neurosurgery reference", tone: "blush" },
];

export const collections: { name: string; count: number; tone: Thumb }[] = [
  { name: "Neurosurgery reference", count: 3, tone: "violet" },
  { name: "Design inspiration", count: 2, tone: "blush" },
  { name: "Team onboarding", count: 1, tone: "mint" },
  { name: "Read later", count: 1, tone: "sky" },
];

export const initials = (n: string) => n.split(" ").map((p) => p[0]).join("");
