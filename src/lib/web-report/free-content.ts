import type { SipSin } from "../saju-types";

type ThemeLanguage = { focus: string; yearly: string; title: string; reflection: string; prompt: string };

export const themeLanguage = {
  bigyeon: {
    focus: "self-direction",
    yearly: "choose a direction you can stand behind",
    title: "Keep one choice yours",
    reflection: "Advice can be useful without becoming a vote on what you should do. Notice which choice still feels right when no one is watching.",
    prompt: "name one choice you would make the same way without anyone else's approval",
  },
  geopjae: {
    focus: "shared effort and clear boundaries",
    yearly: "be generous without agreeing to more than you can give",
    title: "Agree on what you'll share",
    reflection: "Making room for others doesn't require being endlessly available. The kindest agreement is often the one that says plainly what each person can offer.",
    prompt: "write down a fair division of one shared task and check it with the other person",
  },
  sikshin: {
    focus: "making and maintaining",
    yearly: "build a rhythm you actually enjoy repeating",
    title: "Make a little more often",
    reflection: "Doing one modest thing regularly can tell you more than planning a perfect routine. Pick a version you might still want to do on a slow day.",
    prompt: "finish one small thing with the time and materials you already have",
  },
  sanggwan: {
    focus: "expression and rethinking",
    yearly: "say what needs changing and show a workable alternative",
    title: "Try a different way",
    reflection: "When a familiar process feels awkward, get specific about where it gets in your way. A better example is usually easier to discuss than a sweeping verdict.",
    prompt: "rewrite one vague request in plain language and give one concrete example",
  },
  pyeonjae: {
    focus: "exploration and optionality",
    yearly: "stay curious while keeping experiments small enough to stop",
    title: "Follow one lead",
    reflection: "An interesting lead deserves attention, not necessarily a commitment. Give yourself room to explore by deciding up front how much you'll put into a first try.",
    prompt: "pick one interesting lead and give it a clear time limit",
  },
  jeongjae: {
    focus: "stewardship and follow-through",
    yearly: "look after what already earns its place in your life",
    title: "Care for what's working",
    reflection: "The mundane parts of life deserve a little design, too. Find a regular chore or commitment that could be easier to keep once you set it up well.",
    prompt: "put the next step of a recurring responsibility somewhere you'll actually see it",
  },
  pyeongwan: {
    focus: "challenge and scope",
    yearly: "take worthwhile challenges at a pace you can sustain",
    title: "Bound the hard thing",
    reflection: "A challenge can hold your attention without taking over your week. Decide what's yours to do, what help you can ask for, and where the work should stop.",
    prompt: "give one demanding task a finish line and name someone you can ask for help",
  },
  jeonggwan: {
    focus: "responsibility and expectations",
    yearly: "make your commitments clear enough to keep",
    title: "Make the agreement clear",
    reflection: "Unspoken standards can make a small assignment feel bigger than it is. A short conversation about what counts as done can be more useful than another hour of polishing.",
    prompt: "confirm who owns a task, when it's due, and what counts as done",
  },
  pyeonin: {
    focus: "curiosity and independent learning",
    yearly: "give the unexpected question a little room",
    title: "Look from another angle",
    reflection: "A less familiar perspective can show you an assumption you didn't know you were making. Try looking somewhere you normally wouldn't before deciding what to do next.",
    prompt: "try one less familiar source or approach and note what it adds",
  },
  jeongin: {
    focus: "support and learning from others",
    yearly: "lean on reliable support and pass on what helps",
    title: "Let someone help",
    reflection: "Support is easier to ask for when you know what would actually help. A good example, a second pair of eyes, or a little time can be enough.",
    prompt: "ask one trusted person to show you how they handle a recurring difficulty",
  },
} satisfies Record<SipSin, ThemeLanguage>;

const openingMonths = {
  January: {
    opening: "Start with a week you already live, not the ideal one you'd put in a planner.",
    practice: "Look back at your last seven days and make one change small enough to try this week:",
  },
  February: {
    opening: "Ipchun marks the traditional turn of the year. Use it as a reason to revisit a January decision, not to make a whole new list.",
    practice: "Reopen one decision you made in January and consider whether to keep, resize, or set it aside. To help you decide,",
  },
  March: {
    opening: "Before adding anything for the next three months, notice what held up on an ordinary, busy day.",
    practice: "Choose one idea worth carrying into April and give it a ten-minute trial:",
  },
};

export function freeMonthContent(month: keyof typeof openingMonths, stem: SipSin, branch: SipSin) {
  const calendar = openingMonths[month];
  const main = themeLanguage[stem];
  const detail = themeLanguage[branch];
  return {
    title: main.title,
    body: `${calendar.opening} ${main.reflection}`,
    practice: `${calendar.practice} ${detail.prompt}.`,
  };
}

export function yearContent(stem: SipSin, branch: SipSin) {
  const main = themeLanguage[stem].yearly;
  const sentence = main[0].toUpperCase() + main.slice(1);
  const grounding = themeLanguage[branch].yearly;
  return stem === branch ? `${sentence}.` : `${sentence}. In daily life, look for a way to ${grounding}.`;
}
