// Realistic demo data for guest users — matches Hinge's matches.json export format

const FIRST_NAMES = [
  'Emma','Olivia','Ava','Sophia','Isabella','Mia','Charlotte','Amelia',
  'Harper','Evelyn','Luna','Aria','Chloe','Penelope','Layla','Riley',
  'Zoey','Nora','Lily','Eleanor','Hannah','Lillian','Addison','Aubrey',
  'Ellie','Stella','Natalie','Zoe','Leah','Hazel',
];

const OPENERS_YOU = [
  "Hey! Your profile really stood out to me 😊",
  "Ok your dog is absolutely adorable, what's their name?",
  "I love that you mentioned hiking — what's your favorite trail?",
  "That coffee shop you're at in your photo is so good!",
  "Your answer about travel made me laugh out loud",
  "I feel like we'd have a great conversation about this",
  "Okay I have to ask about that photo in Italy 🇮🇹",
  "Your music taste is *chef's kiss*",
  "We clearly have the same taste in movies",
  "Tell me more about that trip you mentioned!",
];

const OPENERS_THEM = [
  "Hi! Loved your profile 😊",
  "Your answer about the weekend plans was so relatable",
  "Ok we need to discuss our shared love of good food",
  "I saw you're into hiking too! Where do you usually go?",
  "Your smile in that last photo 😍",
  "I feel like we'd have a lot to talk about!",
  "That book recommendation you gave is on my list now",
  "Your travel pics are amazing, where was that?",
  "Okay your dog is the cutest thing I've ever seen",
  "Tell me about yourself!",
];

const RESPONSES = [
  "Haha thanks! That was actually in Portugal last summer",
  "Aw thank you! Her name is Biscuit 🐶",
  "Yes!! I go there almost every weekend",
  "That's so funny, I was just thinking about that!",
  "We should definitely compare notes sometime",
  "I'd love that! When are you usually free?",
  "Such a good question actually...",
  "Okay I have so many thoughts about this",
  "Ha, I was wondering if anyone would notice that",
  "Right?? It's my favorite spot in the city",
  "That means a lot, thank you 😊",
  "Totally! Do you prefer mornings or evenings?",
  "I feel like we need to settle this in person honestly",
  "Omg same, I've been obsessed lately",
  "Yes! I can't believe more people don't talk about it",
];

function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

function hoursAfter(base: string, hours: number): string {
  const d = new Date(base);
  d.setHours(d.getHours() + hours);
  return d.toISOString();
}

function minutesAfter(base: string, mins: number): string {
  const d = new Date(base);
  d.setMinutes(d.getMinutes() + mins);
  return d.toISOString();
}

function buildConversation(startTimestamp: string, length: number, youStart: boolean) {
  const chats = [];
  let t = startTimestamp;
  for (let i = 0; i < length; i++) {
    const isYou = youStart ? i % 2 === 0 : i % 2 !== 0;
    let body: string;
    if (i === 0) {
      body = youStart ? randomFrom(OPENERS_YOU) : randomFrom(OPENERS_THEM);
    } else {
      body = randomFrom(RESPONSES);
    }
    chats.push({ body, timestamp: t });
    t = minutesAfter(t, Math.floor(Math.random() * 120) + 2);
  }
  return chats;
}

export function generateDemoData(): any[] {
  const entries: any[] = [];

  // 180 total likes sent by you
  // ~70 matches from those (39% match rate)
  // ~40 they liked you first (inbound)
  // conversations on ~85 of the matches

  for (let i = 0; i < 180; i++) {
    const daysBack = Math.floor(Math.random() * 365) + 1;
    const likeTs = daysAgo(daysBack);
    const isMatch = i < 70;
    const hasChats = isMatch && i < 55;
    const chatLength = hasChats ? Math.floor(Math.random() * 28) + 2 : 0;

    const entry: any = {
      like: [{ timestamp: likeTs }],
      match: isMatch ? [{ name: randomFrom(FIRST_NAMES), timestamp: hoursAfter(likeTs, Math.random() * 48 + 1) }] : [],
      chats: hasChats ? buildConversation(hoursAfter(likeTs, Math.random() * 72 + 2), chatLength, true) : [],
      we_met: [],
    };

    if (isMatch && i < 8) {
      entry.we_met = [{ data: { did_meet_in_person: 'Yes', rating: String(Math.floor(Math.random() * 2) + 4) } }];
    }

    entries.push(entry);
  }

  // Inbound likes (they liked you first — no 'like' from you)
  for (let i = 0; i < 40; i++) {
    const daysBack = Math.floor(Math.random() * 300) + 1;
    const matchTs = daysAgo(daysBack);
    const hasChats = i < 28;
    const chatLength = hasChats ? Math.floor(Math.random() * 22) + 3 : 0;

    const entry: any = {
      like: [],
      match: [{ name: randomFrom(FIRST_NAMES), timestamp: matchTs }],
      chats: hasChats ? buildConversation(hoursAfter(matchTs, Math.random() * 24 + 1), chatLength, i % 3 !== 0) : [],
      we_met: [],
    };

    entries.push(entry);
  }

  // Likes that didn't match (no match, no chats)
  for (let i = 0; i < 60; i++) {
    const daysBack = Math.floor(Math.random() * 365) + 1;
    entries.push({
      like: [{ timestamp: daysAgo(daysBack) }],
      match: [],
      chats: [],
      we_met: [],
    });
  }

  return entries;
}
