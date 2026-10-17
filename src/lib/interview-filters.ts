import { SPEAKERS, type InterviewWork } from "@/data/interviews";

export function parseInterviewFilters(raw: Record<string, unknown>): {
  work?: InterviewWork;
  speaker?: string;
} {
  const work = raw.work;
  return {
    work: work === "batman" || work === "penguin" || work === "part2" ? work : undefined,
    speaker: typeof raw.speaker === "string" && SPEAKERS.some((speaker) => speaker.id === raw.speaker)
      ? raw.speaker : undefined,
  };
}
