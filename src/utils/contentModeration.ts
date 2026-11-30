// Shared search input moderation helper used by both SiteSearchBar and /api/search/ai.
// Uses whole-word matching and lightweight de-obfuscation to catch profanity, slurs,
// explicit sexual terms, and abusive language without false-triggering normal car terms.

// Unambiguous blocked words that are never prefixes of everyday innocent words —
// safe to trigger immediately even mid-typing before whitespace.
const UNAMBIGUOUS_BLOCKED_WORDS: readonly string[] = [
  'fuck',
  'fucker',
  'fuckers',
  'fucking',
  'fucked',
  'fucks',
  'fuckwit',
  'motherfucker',
  'motherfucking',
  'shit',
  'shits',
  'shitting',
  'shitty',
  'bullshit',
  'horseshit',
  'dipshit',
  'shithead',
  'bitch',
  'bitches',
  'bitching',
  'bitchy',
  'bastard',
  'bastards',
  'asshole',
  'assholes',
  'arsehole',
  'arseholes',
  'dickhead',
  'dickheads',
  'cocksucker',
  'cunt',
  'cunts',
  'twat',
  'twats',
  'wank',
  'wanker',
  'wankers',
  'wanking',
  'tosser',
  'prick',
  'pricks',
  'bollocks',
  'bellend',
  'bellends',
  'knobhead',
  'knobheads',
  'slut',
  'sluts',
  'whore',
  'whores',
  'skank',
  'douchebag',
  'jackass',
  'dumbass',
  'smartass',
  'fatass',
  'piss',
  'pissed',
  'pissing',
  'pissoff',
  'titties',
  'boobs',
  'boobies',
  'pussy',
  'pussies',
  'vagina',
  'penis',
  'dildo',
  'dildos',
  'vibrator',
  'clitoris',
  'scrotum',
  'ballsack',
  'jizz',
  'semen',
  'ejaculate',
  'orgasm',
  'masturbate',
  'masturbation',
  'jerkoff',
  'handjob',
  'blowjob',
  'rimjob',
  'butthole',
  'buttplug',
  'porn',
  'porno',
  'pornography',
  'pornhub',
  'xvideos',
  'xnxx',
  'onlyfans',
  'hentai',
  'nsfw',
  'nigger',
  'niggers',
  'nigga',
  'niggas',
  'chink',
  'chinks',
  'wetback',
  'kike',
  'kikes',
  'raghead',
  'towelhead',
  'faggot',
  'faggots',
  'dyke',
  'dykes',
  'tranny',
  'trannies',
  'retard',
  'retards',
  'retarded',
  'spastic',
  'nonce',
  'pedophile',
  'paedophile',
  'rapist',
  'molest',
  'molester',
  'bestiality',
  'stfu',
  'gtfo',
  'lmfao',
  'wtf',
];

// Additional words that ARE valid blocked whole words on submit / after whitespace / after typing pause,
// but could be prefixes of longer normal words while mid-typing (e.g. "cockpit", "title", "analysis", "spices").
const BOUNDARY_ONLY_BLOCKED_WORDS: readonly string[] = [
  'arse',
  'dick',
  'dicks',
  'cock',
  'cocks',
  'tit',
  'tits',
  'boob',
  'cum',
  'cumming',
  'anal',
  'anus',
  'nude',
  'nudes',
  'naked',
  'stripper',
  'prostitute',
  'hooker',
  'brothel',
  'fetish',
  'bdsm',
  'milf',
  'threesome',
  'orgy',
  'rape',
  'pedo',
  'paedo',
  'incest',
  'spic',
  'spics',
  'paki',
  'pakis',
  'coon',
  'coons',
  'fag',
  'fags',
  'spaz',
  'mong',
  'slag',
  'slags',
  'minger',
  'munter',
  'douche',
  'badass',
  'suicide',
  'kys',
  'cocaine',
  'heroin',
  'crackhead',
  'ketamine',
  'ecstasy',
  'mdma',
];

const BLOCKED_PHRASES: readonly string[] = [
  'fuck off',
  'fuck you',
  'piss off',
  'shut the fuck up',
  'son of a bitch',
  'piece of shit',
  'kill yourself',
  'blow job',
  'hand job',
  'suck my',
  'eat my',
  'lick my',
  'send nudes',
  'only fans',
];

const UNAMBIGUOUS_SET = new Set(UNAMBIGUOUS_BLOCKED_WORDS);
const ALL_BLOCKED_SET = new Set([...UNAMBIGUOUS_BLOCKED_WORDS, ...BOUNDARY_ONLY_BLOCKED_WORDS]);

function normalizeLeetspeak(text: string): string {
  return text
    .toLowerCase()
    .replace(/0/g, 'o')
    .replace(/[1!|]/g, 'i')
    .replace(/3/g, 'e')
    .replace(/[4@]/g, 'a')
    .replace(/[5$]/g, 's')
    .replace(/7/g, 't');
}

function tokenizeWords(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9£\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function checkAgainstWordSet(rawInput: string, wordSet: Set<string>): boolean {
  const trimmed = rawInput.trim();
  if (!trimmed) return false;

  const lower = trimmed.toLowerCase();

  for (const token of tokenizeWords(lower)) {
    if (wordSet.has(token)) {
      return true;
    }
  }

  const deobfuscated = normalizeLeetspeak(
    lower.replace(/(?<=[a-z0-9£$!@|*])[*_.-]+(?=[a-z0-9£$!@|*])/g, ''),
  );
  const cleanJoined = deobfuscated
    .replace(/['’`]/g, '')
    .replace(/[^a-z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (cleanJoined) {
    for (const token of cleanJoined.split(' ')) {
      if (wordSet.has(token)) {
        return true;
      }
    }

    for (const phrase of BLOCKED_PHRASES) {
      if (` ${cleanJoined} `.includes(` ${phrase} `)) {
        return true;
      }
    }

    const compactLetters = cleanJoined.replace(/\b([a-z])\s+(?=[a-z]\b)/g, '$1');
    if (compactLetters !== cleanJoined) {
      for (const token of compactLetters.split(' ')) {
        if (token.length >= 3 && wordSet.has(token)) {
          return true;
        }
      }
    }
  }

  if (/\bf\*+c?k\b/i.test(lower) || /\bs\*+t\b/i.test(lower) || /\bb\*+t?ch\b/i.test(lower)) {
    return true;
  }

  return false;
}

/**
 * Full moderation check used on search submit, after a typing pause, and on the backend API.
 */
export function containsInappropriateContent(rawInput: string): boolean {
  return checkAgainstWordSet(rawInput, ALL_BLOCKED_SET);
}

/**
 * Keystroke-safe live check: checks completed words before the cursor/trailing word strictly,
 * and checks the still-being-typed trailing word only against unambiguous blocked terms.
 */
export function containsLiveInappropriateContent(rawInput: string): boolean {
  if (!rawInput.trim()) return false;

  const endsWithSeparator = /[\s.,!?;:'")\]-]+$/.test(rawInput);
  if (endsWithSeparator) {
    return containsInappropriateContent(rawInput);
  }

  const lastSpaceIdx = rawInput.search(/\S+$/);
  const completedPrefix = lastSpaceIdx > 0 ? rawInput.slice(0, lastSpaceIdx) : '';
  const activeWord = lastSpaceIdx >= 0 ? rawInput.slice(lastSpaceIdx) : rawInput;

  if (completedPrefix && containsInappropriateContent(completedPrefix)) {
    return true;
  }

  return checkAgainstWordSet(activeWord, UNAMBIGUOUS_SET);
}
