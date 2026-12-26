export type Brief = { task: string; before: string; action: string; review: string };
export const lengths = [
  { value: "1", label: "Once" },
  { value: "2", label: "Weekly for 2 weeks" },
  { value: "4", label: "Weekly for 4 weeks" },
] as const;
export const days = ["Agree locally", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const consent = "Agree the task and who may help before starting. Use trusted local adults and follow your church’s safeguarding arrangements. Anyone can pause or stop.";
export const safeguarding = "Keep personal details out of group messages. Take any safeguarding concern to your church’s safeguarding lead through its usual process.";

export function rotation(brief: Brief, weeks: string, day: string, paired: boolean) {
  const duration = lengths.find(item => item.value === weeks) ?? lengths[0];
  const weekday = days.includes(day) ? day : days[0];
  const cover = paired
    ? "Agree privately who A and B are. Only the lead takes the turn. If they cannot, confirm any change with the person first or pause."
    : "Keep the task with one adult. If they are unavailable, pause and agree a new time privately.";
  const turns = Array.from({ length: Number(duration.value) }, (_, index) => {
    const first = index % 2 === 0;
    return {
      label: duration.value === "1" ? "One turn" : "Week " + (index + 1),
      lead: paired ? (first ? "Adult A" : "Adult B") : "Agreed adult",
      backup: paired ? (first ? "Adult B" : "Adult A") : null,
    };
  });
  const summary = [duration.label, weekday, paired ? "Two adults" : "One adult"].join(" · ");
  const text = [
    "GospelArrow · Support plan", brief.task, summary,
    "First date and time _______________________________", "",
    "BEFORE YOU START", consent, brief.before, "",
    "ON EACH TURN", brief.action, cover, "",
    ...turns.map(turn => "[ ] " + turn.label + " · " + turn.lead + (turn.backup ? " · Backup " + turn.backup : "")),
    "", "REVIEW", brief.review, "Finish after the last turn unless everyone agrees to continue.", "", safeguarding,
  ].join("\r\n");
  return { turns, summary, cover, text };
}
