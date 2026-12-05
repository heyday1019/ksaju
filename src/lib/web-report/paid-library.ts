import "server-only";

import type { SipSin } from "../saju-types";

type PaidReading = { title: string; body: string; practice: string; watchFor: string };
type Group = "identity" | "expression" | "resources" | "commitments" | "learning";
type Lens = PaidReading & { group: Group };

const lenses: Record<SipSin, Lens> = {
  bigyeon: {
    group: "identity",
    title: "decide on your terms",
    body: "Start by naming what you want from the situation, before asking what others would do. Their experience is useful, but it isn't the same as your set of constraints.",
    practice: "Write down what matters most to you in this decision and one thing you could comfortably concede. Use that distinction when you ask for feedback.",
    watchFor: "Treating a change of mind as a loss of independence.",
  },
  geopjae: {
    group: "identity",
    title: "make sharing fair",
    body: "Generosity is easier to sustain when there's a visible edge to what you're offering. It helps to discuss ownership and credit while the work still feels friendly and informal.",
    practice: "Name one contribution you can commit to and one you can't. Ask the other people involved what they can offer and write down what you've agreed.",
    watchFor: "Letting someone else's pace or enthusiasm decide how much you take on.",
  },
  sikshin: {
    group: "expression",
    title: "work at a pace you like",
    body: "Give your attention to something you enjoy making or improving. The version you can repeat on a distracted day may turn out to be more useful than the best version you can imagine.",
    practice: "Pick a small thing you could finish in twenty minutes. Afterward, write down the part you'd willingly do again and one obstacle you can remove next time.",
    watchFor: "Making a practice so rigid that it takes the pleasure out of doing it.",
  },
  sanggwan: {
    group: "expression",
    title: "show what you'd change",
    body: "If you can see where a process falls short, turn that observation into something another person can try. An example makes it possible to talk about the change without making the conversation about who was wrong.",
    practice: "Write the problem as one sentence about something observable. Sketch a small alternative, then ask someone who would actually use it to point out what's still awkward.",
    watchFor: "Offering a sharper critique when a clearer example would do more good.",
  },
  pyeonjae: {
    group: "resources",
    title: "try before you commit",
    body: "You don't have to know where a promising idea will lead to give it a little attention. A limited trial can tell you whether the interesting part was the novelty or something you want to keep exploring.",
    practice: "Pick one lead and set a limit on the time and money it gets. Before starting, write down what would make a second round worthwhile and what would make you stop.",
    watchFor: "Mistaking the number of options for the quality of any one option.",
  },
  jeongjae: {
    group: "resources",
    title: "make upkeep easier",
    body: "Look for something that already gives you a dependable return in time, energy, or peace of mind. Giving it a little upkeep may matter more than adding a new priority.",
    practice: "Pick one recurring responsibility. Remove a step, put the materials in one place, or set a reminder at the point where the task actually starts.",
    watchFor: "Spending so long optimizing a system that it becomes a second job.",
  },
  pyeongwan: {
    group: "commitments",
    title: "put an edge on the challenge",
    body: "A demanding task can be worth doing without becoming the measure of how well you're doing. Decide what part you can influence, then treat the rest as a condition you need to account for rather than fix.",
    practice: "Write what finishing would look like, what you can stop doing while you focus, and where you'd ask for help. Put a date on the decision to continue or hand it off.",
    watchFor: "Keeping the original scope after time, support, or other conditions have changed.",
  },
  jeonggwan: {
    group: "commitments",
    title: "say what done means",
    body: "A clear agreement leaves room to do good work without guessing at invisible standards. If you're unsure what was promised, a quick check is usually kinder than silently trying to cover every possibility.",
    practice: "Choose one commitment and put the owner, deadline, and definition of done in a short message. Leave space for the other person to correct anything you got wrong.",
    watchFor: "Accepting an unspoken expectation as if you had already agreed to it.",
  },
  pyeonin: {
    group: "learning",
    title: "follow the useful oddity",
    body: "The most useful idea might come from a place that doesn't share your usual assumptions. Follow one such idea far enough to see what it changes, without having to buy into the whole approach.",
    practice: "Borrow one method from an unfamiliar source and try it on a small real task. Note where it worked, where it didn't, and what you might keep even if you drop the method.",
    watchFor: "Collecting new perspectives without testing any of them against daily life.",
  },
  jeongin: {
    group: "learning",
    title: "ask for a useful example",
    body: "You don't always need another set of instructions. Seeing how someone handles the same awkward corner can give you a reference without asking them to solve the whole thing for you.",
    practice: "Ask a person you trust to walk you through one example from experience. Try their approach once and make a note you could pass on to someone starting where you did.",
    watchFor: "Assuming that a method which worked for someone else has to work unchanged for you.",
  },
};

type Calendar = {
  title: string;
  opening: string;
  questions: Record<Group, string>;
  practice: string;
};

const calendars: Record<string, Calendar> = {
  "04": {
    title: "Leave room for a second draft",
    opening: "A new quarter is a practical time to try a different setup for something that keeps snagging in the same place.",
    questions: {
      identity: "Which part of a shared plan would you want to change before everyone treats it as settled?",
      expression: "What could you show someone this month while it's still easy to revise?",
      resources: "Which tool, habit, or expense is sticking around mostly because it was already there?",
      commitments: "Where would agreeing on the first milestone make a new commitment feel less vague?",
      learning: "What do you want to understand before choosing how to approach the work ahead?",
    },
    practice: "Give the change two weeks before you decide whether to make it permanent.",
  },
  "05": {
    title: "Make it easier to respond",
    opening: "A plan can make perfect sense in your head and still be hard for someone else to engage with. Give them something small and specific to react to.",
    questions: {
      identity: "What have you been hoping someone would intuit instead of asking them for it?",
      expression: "What example would let you explain your idea in half as many words?",
      resources: "Which opportunity would look different if you asked someone who's already tried it?",
      commitments: "What request could become easier to answer if you broke it into a yes-or-no choice?",
      learning: "What have you already tried that would help someone give you better advice?",
    },
    practice: "Try the result in one conversation, and give the other person time to answer before you fill the silence.",
  },
  "06": {
    title: "Check what the effort is doing",
    opening: "Before the halfway mark, look at a piece of work without counting how many hours you've already put into it. Pay attention to what you can now point to that wasn't there before.",
    questions: {
      identity: "Which part of an ongoing effort would you keep if you no longer had to prove anything with it?",
      expression: "What would help you tell whether that thing you made solved the problem you started with?",
      resources: "If you could free up one hour a week, where would you get more out of spending it?",
      commitments: "Is there a responsibility that needs to be renegotiated rather than handled faster?",
      learning: "Which skill have you read about enough to benefit more now from a real attempt?",
    },
    practice: "Give yourself one small piece of evidence to review at the end of the month, such as a finished example or a note from someone affected.",
  },
  "07": {
    title: "Protect some unclaimed time",
    opening: "Try making the second half of the year less crowded before trying to make it more productive. A little open space makes room for work and rest you choose, not just interruptions you absorb.",
    questions: {
      identity: "Which time on your calendar would you like to be able to say is already yours?",
      expression: "What would you keep making if the routine had to fit into one quiet half hour?",
      resources: "Which ongoing expense or subscription originally saved you time but no longer does?",
      commitments: "Which recurring obligation could happen less often without costing anyone much?",
      learning: "What might you notice if you spent one unscheduled hour away from your usual inputs?",
    },
    practice: "Leave one block on the calendar free while you try this. Notice what you start to protect when there's room to choose.",
  },
  "08": {
    title: "Make the handoff visible",
    opening: "Think about something that stalls the moment you step away. Making the next move obvious is useful whether you're coordinating a group or coming back to the task yourself.",
    questions: {
      identity: "Where are you taking over work that someone else could do differently and still do well?",
      expression: "Which part of your process makes sense only when you're there to explain it?",
      resources: "What would be easier to share if everyone knew where the supplies, notes, or decisions lived?",
      commitments: "When a task changes hands, what detail do people most often have to ask you for again?",
      learning: "What could you learn by watching someone else make the first attempt instead of coaching them through it?",
    },
    practice: "Leave a short note that says where things stand and what to do next. Read it once as if you'd been away for a week.",
  },
  "09": {
    title: "Take a step out",
    opening: "When a routine gets heavier over time, it can be worth looking for a step to remove before looking for a faster way to do all the steps.",
    questions: {
      identity: "Which way of doing things is actually important to you, and which is just the way you've always done it?",
      expression: "If you stripped a draft back to its most useful part, what would stay?",
      resources: "Which purchase, tool, or recurring task earns its place now, rather than when you first chose it?",
      commitments: "Which approval step or meeting could you drop without leaving anybody in the dark?",
      learning: "What rule made sense when you were new, but may be getting in your way now?",
    },
    practice: "Try the simpler version once at low stakes. Keep the old version available until you know what the missing step was doing.",
  },
  "10": {
    title: "Clear up the gray area",
    opening: "If two people keep leaving the same conversation with different ideas about what's next, it may help to make the disagreement specific rather than starting the whole conversation over.",
    questions: {
      identity: "What can you state plainly while still giving the other person a real choice?",
      expression: "What's an example you could describe without guessing why someone behaved as they did?",
      resources: "Which shared resource needs a visible limit or a fairer rule for using it?",
      commitments: "What would be easier to carry out if everybody agreed who owns the last decision?",
      learning: "What's one assumption you could check before trying to explain your side again?",
    },
    practice: "Start with one recent example instead of a verdict about how things always go. Write down any agreement in words everyone involved would recognize.",
  },
  "11": {
    title: "Close one open loop",
    opening: "Some unfinished things still deserve attention; others only need a conscious ending. Naming the difference can free up more energy than silently carrying both.",
    questions: {
      identity: "What are you keeping open mainly because you don't want to look like you gave up?",
      expression: "What would count as a useful finished version of something you've kept tinkering with?",
      resources: "Which unfinished idea would cost less to put away now than to keep checking every week?",
      commitments: "Who needs a clear update so they can make plans without waiting on you?",
      learning: "What lesson from a half-finished effort is worth keeping even if you won't pick it up again?",
    },
    practice: "Choose one ending you can make visible, even if it's just a message saying what won't be carried forward.",
  },
  "12": {
    title: "Keep what a real week can hold",
    opening: "Look back at the conditions that helped you follow through, not only at the goals you reached. Those conditions are often the most practical thing to take into a new year.",
    questions: {
      identity: "Which decision felt like your own even when it didn't turn out as expected?",
      expression: "What did you keep making because it gave something back to you?",
      resources: "Where did a small regular investment of attention make a noticeable difference?",
      commitments: "Which agreement helped you show up without asking you to be available all the time?",
      learning: "Whose example changed the way you handle an ordinary difficulty, and how could you thank them?",
    },
    practice: "Write a note for a busy future week: one thing to keep, one adjustment that would make it easier, and one thing you don't need to repeat.",
  },
};

// Send the same generic library only after payment verification. The browser
// can select an entry with its local key, without sending birth or chart data.
export const paidLibrary: Record<string, PaidReading> = Object.fromEntries(
  Object.entries(calendars).flatMap(([month, calendar]) =>
    Object.entries(lenses).map(([sipSin, lens]) => [
      `${month}-${sipSin}`,
      {
        title: `${calendar.title}: ${lens.title}`,
        body: `${calendar.opening} ${lens.body} ${calendar.questions[lens.group]}`,
        practice: `${lens.practice} ${calendar.practice}`,
        watchFor: lens.watchFor,
      },
    ]),
  ),
);
