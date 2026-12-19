export interface LanguageAlertResult {
  status: "none" | "warning" | "required";
  detectedLanguages: string[];
  evidenceQuotes: string[];
  summary: string;
}

const FOREIGN_LANG_ENTRIES: { label: string; pattern: RegExp }[] = [
  { label: "Allemand", pattern: /\b(?:german|deutsch|allemand|swiss\s+german|schweizerdeutsch|hochdeutsch|deutschkenntnisse)\b/i },
  { label: "Néerlandais", pattern: /\b(?:dutch|nederlands|n[ée]erlandais|flemish|flamand)\b/i },
  { label: "Espagnol", pattern: /\b(?:spanish|espa[ñn]ol|espagnol|castellano)\b/i },
  { label: "Italien", pattern: /\b(?:italian|italiano|italien)\b/i },
  { label: "Suédois", pattern: /\b(?:swedish|svenska|su[ée]dois)\b/i },
  { label: "Danois", pattern: /\b(?:danish|dansk|danois)\b/i },
  { label: "Norvégien", pattern: /\b(?:norwegian|norsk|norv[ée]gien)\b/i },
  { label: "Finnois", pattern: /\b(?:finnish|suomi|suomen\s+kielen|finnois)\b/i },
  { label: "Polonais", pattern: /\b(?:polish|polski|polonais)\b/i },
  { label: "Portugais", pattern: /\b(?:portuguese|portugu[êe]s|portugais)\b/i },
  { label: "Luxembourgeois", pattern: /\b(?:luxembourgish|l[ëe]tzebuergesch|luxembourgeois)\b/i },
  { label: "Tchèque", pattern: /\b(?:czech|[čc]e[šs]tina|tch[èe]que)\b/i },
];

// Contextes montrant qu'on parle bien de compétence linguistique (évite de flager "German company" ou "Spanish startup")
const LANG_SKILL_CONTEXT_RE =
  /\b(?:fluent|fluency|native|mother\s+tongue|bilingual|proficient|proficiency|command|written|spoken|speaking|language(?:s)?|skills?|level|c1|c2|b2|b1|required|mandatory|must|essential|plus|bonus|advantage|beneficial|optional|preferred|nice[\s-]to[\s-]have|courant|ma[îi]trise|bilingue|langue|indispensable|exig[ée]|obligatoire|appr[ée]ci[ée]|souhait[ée]|flie[ßs]end|verhandlungssicher|kenntnisse|erforderlich|vorausgesetzt|vloeiend|vereist|verplicht|imprescindible|nativo|fluido|idioma|sprechen|sprache)\b/i;

// Signaux indiquant une EXIGENCE ferme (pas un simple bonus)
const REQUIRED_LEVEL_RE =
  /\b(?:fluent|fluency|native|mother\s+tongue|bilingual|business\s+fluent|proficient|proficiency|strong\s+command|excellent\s+(?:command|knowledge|skills?)|good\s+command|spoken\s+and\s+written|written\s+and\s+spoken|c1|c2|b2|required|mandatory|must\s+(?:speak|have|be)|essential|courant|ma[îi]trise|bilingue|indispensable|exig[ée]|obligatoire|flie[ßs]end|sehr\s+gute|verhandlungssicher|erforderlich|vorausgesetzt|zwingend|vloeiend|vereist|verplicht|imprescindible|nativo|fluido)\b/i;

// Signaux indiquant que la langue est OPTIONNELLE, un bonus, ou une alternative à l'anglais/français
const OPTIONAL_OR_ALTERNATIVE_RE =
  /\b(?:is\s+a\s+plus|as\s+a\s+plus|a\s+plus|bonus|nice[\s-]to[\s-]have|advantage|beneficial|optional|not\s+required|not\s+mandatory|no\s+\w+\s+(?:skills?\s+)?required|preferred\s+but\s+not|welcome\s+but\s+not|un\s+plus|est\s+un\s+plus|appr[ée]ci[ée]|souhait[ée]|optionnel|facultatif|von\s+vorteil|w[üu]nschenswert|kein\s+muss|or\s+english|and\/or\s+english|english\s+or|ou\s+anglais|et\/ou\s+anglais|oder\s+englisch|or\s+french|ou\s+fran[çc]ais|working\s+language\s+is\s+english)\b/i;

// Contextes purement marché/géographie (ex: "German-speaking markets / clients") sans exigence candidat
const MARKET_ONLY_RE = /\b(?:markets?|clients?|customers?|countries|region|dach|headquartered|based\s+in|offices?\s+in)\b/i;

export function detectForeignLanguageRequirement(text: string): LanguageAlertResult {
  const cleanText = (text || "").trim();
  if (cleanText.length < 10) {
    return { status: "none", detectedLanguages: [], evidenceQuotes: [], summary: "" };
  }

  const segments = cleanText
    .split(/[\n\r]+|(?<=[.!?•;])\s+/)
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter((s) => s.length >= 6);

  const requiredLangs = new Set<string>();
  const warningLangs = new Set<string>();
  const requiredQuotes: string[] = [];
  const warningQuotes: string[] = [];

  for (const seg of segments) {
    const matchedLangs = FOREIGN_LANG_ENTRIES.filter((entry) => entry.pattern.test(seg)).map((e) => e.label);
    if (matchedLangs.length === 0) continue;

    // Ignorer les phrases purement géographiques/entreprise sans aucun mot lié aux compétences linguistiques
    if (!LANG_SKILL_CONTEXT_RE.test(seg)) continue;

    // Ignorer "German-speaking markets/clients" sauf si une exigence claire (fluent/C1/required) est aussi dans la phrase
    const hasRequiredSignal = REQUIRED_LEVEL_RE.test(seg);
    if (MARKET_ONLY_RE.test(seg) && !hasRequiredSignal) continue;

    const isOptionalOrAlt = OPTIONAL_OR_ALTERNATIVE_RE.test(seg);
    const quote = seg.length > 220 ? seg.slice(0, 217) + "..." : seg;

    if (hasRequiredSignal && !isOptionalOrAlt) {
      matchedLangs.forEach((l) => requiredLangs.add(l));
      if (!requiredQuotes.includes(quote) && requiredQuotes.length < 3) {
        requiredQuotes.push(quote);
      }
    } else {
      matchedLangs.forEach((l) => warningLangs.add(l));
      if (!warningQuotes.includes(quote) && warningQuotes.length < 3) {
        warningQuotes.push(quote);
      }
    }
  }

  if (requiredLangs.size > 0) {
    const langs = Array.from(requiredLangs);
    return {
      status: "required",
      detectedLanguages: langs,
      evidenceQuotes: requiredQuotes,
      summary: `Langue non maîtrisée apparemment OBLIGATOIRE (${langs.join(", ")}) — vérifie l'extrait ci-dessous avant de postuler.`,
    };
  }

  if (warningLangs.size > 0) {
    const langs = Array.from(warningLangs);
    return {
      status: "warning",
      detectedLanguages: langs,
      evidenceQuotes: warningQuotes,
      summary: `Mention de langue repérée (${langs.join(", ")} — semble optionnel, bonus ou alternatif à l'anglais). Vérifie l'extrait.`,
    };
  }

  return { status: "none", detectedLanguages: [], evidenceQuotes: [], summary: "" };
}
