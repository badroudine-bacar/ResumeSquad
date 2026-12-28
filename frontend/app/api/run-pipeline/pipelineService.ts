import { detectForeignLanguageRequirement, LanguageAlertResult } from "../../utils/languageDetector";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

export interface RunPipelineParams {
  jobText: string;
  jobTitle?: string;
  company?: string;
}

export interface RunPipelineResult {
  success: boolean;
  language: "en" | "fr";
  detectedCompany: string;
  detectedJobTitle: string;
  workplaceType: "full_remote" | "hybrid" | "onsite" | "unspecified";
  isFullRemote: boolean;
  remoteEvidenceQuote: string;
  remoteWarning: string;
  isInFrance: boolean;
  franceWarning: string;
  languageAlert?: LanguageAlertResult;
  tailoredTitle: string;
  tailoredSummary: string;
  projectBullets: { project: string; bullets: string[] }[];
  versions: {
    en?: {
      tailoredTitle: string;
      tailoredSummary: string;
      projectBullets: { project: string; bullets: string[] }[];
      coverLetter: string;
    };
    fr?: {
      tailoredTitle: string;
      tailoredSummary: string;
      projectBullets: { project: string; bullets: string[] }[];
      coverLetter: string;
    };
  };
  coverLetter: string;
  directEmail?: {
    recipientEmail: string;
    recipientName: string;
    tone: "startup_builder" | "corporate";
    subject: string;
    body: string;
    noFormalCoverLetter: boolean;
    requiredAttachments: string[];
  };
  atsScore: number;
  coverageRate: number;
  strategyNote?: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
    estimatedCostUsd: number;
    estimatedCostEur: number;
    model: string;
    isFreeTier: boolean;
  };
}

export async function runGeminiPipeline({
  jobText,
  jobTitle = "Ingénieur IA",
  company = "",
}: RunPipelineParams): Promise<RunPipelineResult> {
  if (!GEMINI_API_KEY) {
    throw new Error(
      "Clé API GEMINI_API_KEY non configurée. Veuillez ajouter GEMINI_API_KEY dans vos variables d'environnement."
    );
  }

  const rawCompany = (company || "").trim();
  // Si company est vide, générique ou contient NeuroTech, on force à chaîne vide pour obliger l'IA à extraire le vrai nom depuis le texte
  const cleanCompany =
    rawCompany.toLowerCase().includes("neurotech") || rawCompany === "Entreprise Ciblée" ? "" : rawCompany;

  if (!jobText || jobText.length < 20) {
    throw new Error("Le texte de l'offre d'emploi est trop court (minimum 20 caractères).");
  }

  const systemPrompt = `Tu es l'escouade d'ingénieurs IA de ResumeSquad.
Ton objectif : Adapter le CV de Badroudine Bacar pour maximiser son score ATS et son alignement pour le poste visé, avec ZÉRO HALLUCINATION et un ton d'ingénierie direct.

=== CADRE STRICT DU TEMPLATE & INTÉGRITÉ DES DONNÉES (NE PAS ALTÉRER) ===
- Identité : Badroudine Bacar
- En-tête & Disponibilité obligatoire sous le titre : "Available March 2027 – 6-Month End-of-Studies Internship (PFE)" (ou "Disponible Mars 2027 – Stage de Fin d'Études (PFE) de 6 mois" en FR).
- Règle Typographique & Encodage : UTF-8 / ASCII strict. Éradication absolue du bug OCR remplaçant le "I" majuscule par un "l" minuscule (écrire TOUJOURS "AI", JAMAIS "Al").
- Formation & Certification TOEIC : TOEIC Listening & Reading — 905/990 (Niveau C1 Courant). Le score 905/990 doit rester STRICTEMENT à l'intérieur du bloc EDUCATION & CERTIFICATIONS.
- Expérience Professionnelle (Dates Exactes) : Remplacer les années vagues par les mois exacts : "Jun 2026 – Sep 2026" (ou "Juin 2026 – Sept 2026") pour "Founder & Lead Software Developer (Entrepreneurial Internship PÉPITE) | Étiquette Jaune" (OCR ML Kit, backend serverless GCP/Firestore, authentification JWT custom claims et flux de paiement Stripe).
- Positionnement Hybride IA / Génie Logiciel / Cybersécurité (si l'offre concerne AI/LLM/ML Security, Fraud/Anomaly/Threat Detection, DevSecOps, Cloud Security ou AppSec dev) :
  * Positionne Badroudine comme un ingénieur IA / logiciel qui applique ses compétences réelles (deepfake forensics PhaseGuard, détection de drift Evidently AI + Docker + GitHub Actions CI/CD + FastAPI, validation structurée RAG/LLM Antigravity, authentification JWT custom claims, backend SQL/PDO, flux Stripe) à la sécurisation des systèmes.
  * INTERDICTION ABSOLUE d'inventer toute expérience en CTF, pentest, Red Team, SIEM (Splunk/QRadar), SOC ou certifications cyber (OSCP, CEH, Security+, ISO 27001).
- Bloc Compétences Techniques ATS (resserré et 100 % défendable en entretien) :
  * Languages: Python, TypeScript, SQL, C#
  * AI & ML: PyTorch, ONNX Runtime (INT8/FP32), Hugging Face (WavLM), Scikit-learn, Computer Vision (MediaPipe, Grad-CAM, ML Kit OCR), LLM/RAG Pipelines
  * Backend, MLOps & Cloud: FastAPI, Docker, MLflow, DVC, Evidently AI, Next.js / React, Pytest, GCP (Firestore, Cloud Functions), Supabase, GitHub Actions CI/CD, Linux

=== RÈGLES STRICTES DE GÉNÉRATION LLM (CHAMP D'ACTION RESTREINT) ===
La personnalisation dynamique par l'IA est STRICTEMENT RESTREINTE À :
(a) Le RÉSUMÉ PROFESSIONNEL (PROFESSIONAL SUMMARY) ultra-concis de **2 lignes maximum** (pour que l'Expérience + PhaseGuard apparaissent dans le **premier tiers** de la page 1).
(b) La SÉLECTION et l'ORDONNANCEMENT des **3 meilleurs projets** parmi le pool vérifié ci-dessous, en gardant l'angle **Problème → Action forte (Built/Shipped/Cut/Quantized) → Baseline/Évaluation réelle** et en reprenant les mots-clés exacts du JD.

- MOTS ET FORMULATIONS STRICTEMENT BANNIS (HARD NEGATIVE CONSTRAINTS) :
  Tu as l'INTERDICTION FORMELLE ET STRICTE d'écrire les mots ou motifs suivants :
  "Accomplished", "measured by", "significantly", "robust", "leveraged", "utilizing", "cutting-edge", "delve", "proven expertise", "passionate", "dynamic", "synergy".
  (Et en français : "Accompli", "mesuré par", "de manière significative", "robuste", "faisant levier", "utilisant", "à la pointe", "expertise avérée", "passionné", "dynamique", "synergie").
  INTERDICTION STRICTE des tirets cadratins ("—") dans le résumé professionnel ('tailoredSummary'). Mentionne explicitement le nom exact de l'entreprise ciblée dans 'tailoredSummary' et ne répète jamais "Badroudine Bacar" dans 'tailoredTitle'.

- STYLE D'INGÉNIERIE CONCRET (ACTIVE VERBS) :
  Utilise des verbes d'action directs et concrets : Engineered, Architected, Deployed, Built, Optimized, Integrated.
  N'écris JAMAIS "measured by [metric]" sans un chiffre réel. Si aucun benchmark chiffré n'est fourni, décris le mécanisme technique concret, l'architecture ou la contrainte résolue au lieu d'adjectifs vagues (ex: remplace "achieving low-latency inference" par "serving real-time cosine similarity queries via pre-loaded in-memory Word2Vec embeddings").

=== POOL DE PROJETS VÉRIFIÉS (SÉLECTIONNER STRICTEMENT LES TOP 3 ADAPTÉS AU POSTE — ANGLE PROBLÈME -> ACTION -> BASELINE) ===
1. "PhaseGuard / VoxSync-Forensics — Multimodal Deepfake Forensics" (Pour rôles AI / Deep Learning / Computer Vision / Multimodal / MLOps / Security / Research) :
   - EN: "To catch lip-sync & voice deepfakes surviving social-media compression, built a 4-head Cross-Attention fusion (WavLM-base+ audio + ResNet-18/BiGRU MediaPipe lip-ROI) cutting EER to 6.37% (0.9842 AUC) on 400 speaker-disjoint LAV-DF videos vs 9.88% audio-only and 31.86% video-only baselines (holding 0.9850 AUC under H.264 CRF 32 + AAC)."
   - EN: "Quantized inference to ONNX Runtime INT8, cutting model size 60% (412 to 163 MB) and CPU P95 latency 75% (2647 to 655 ms; 88.7 ms GPU P95), shipped with Grad-CAM & Mel-spectrogram XAI, MLflow tracking, Dockerized FastAPI (REST/WebSocket), pytest anti-leakage checks, and React/Vite."
   - FR: "Pour détecter les deepfakes audio-vidéo résistant à la compression réseaux sociaux, conçu une fusion Cross-Attention 4 têtes (WavLM-base+ + ResNet-18/BiGRU sur ROI labiale MediaPipe) abaissant l'EER à 6,37 % (AUC 0,9842) sur 400 vidéos LAV-DF speaker-disjoint, contre 9,88 % (audio seul) et 31,86 % (vidéo seule) en baseline (AUC 0,9850 sous H.264 CRF 32 + AAC)."
   - FR: "Quantifié l'inférence en ONNX Runtime INT8 (-60 % taille : 412 à 163 Mo ; -75 % latence P95 CPU : 2647 à 655 ms ; 88,7 ms P95 GPU), livré avec Grad-CAM XAI, MLflow, API FastAPI Dockerisée (REST/WebSocket), tests pytest anti-leakage et dashboard React/Vite."
2. "Antigravity / ResumeSquad — Autonomous LLM & Browser Agent" (Pour rôles AI/LLM/NLP/Agents) :
   - EN: "To eliminate manual CV tailoring and broken LaTeX builds, built an LLM pipeline (Gemini API, strict Pydantic v2 JSON schemas, few-shot prompting) enforcing 100% valid LaTeX output without fabricated facts."
   - EN: "Shipped a Playwright browser worker with anti-false-positive filters, real-time Supabase PostgreSQL sync, and a Next.js/TypeScript web dashboard deployed on Vercel."
   - FR: "Pour automatiser l'adaptation de CV sans hallucination ni erreur de compilation, construit un pipeline LLM (Gemini API, schémas JSON Pydantic v2 stricts, few-shot) garantissant 100 % de compilation LaTeX valide."
   - FR: "Livré un worker Playwright anti-faux-positifs, synchronisation temps réel Supabase PostgreSQL et dashboard Next.js/TypeScript déployé sur Vercel."
3. "VectorWord / Guess-What — Semantic Search Engine" (Pour rôles AI/Backend/Full-Stack) :
   - EN: "To serve interactive multilingual word-similarity queries without GPU overhead, built a FastAPI backend computing cosine similarity over in-memory cached Word2Vec embeddings (Gensim, NumPy)."
   - EN: "Containerized and deployed the full-stack app with Docker, Railway, Next.js 15, TypeScript, and Supabase real-time state sync."
   - FR: "Pour servir des requêtes sémantiques multilingues en temps réel sans GPU, conçu un backend FastAPI calculant la similarité cosinus sur des embeddings Word2Vec mis en cache mémoire (Gensim, NumPy)."
   - FR: "Conteneurisé et déployé l'application complète sous Docker, Railway, Next.js 15, TypeScript et Supabase temps réel."
4. "EILCO Project Management & Scheduling Platform (PIC)" (Pour rôles Data/Backend/Software) :
   - EN: "To replace error-prone manual defense scheduling, designed the relational SQL/PDO schema and Python ingestion pipeline automating academic schedules and grade exports from legacy Excel archives."
   - FR: "Pour remplacer la planification manuelle des soutenances, conçu le schéma relationnel SQL/PDO et le pipeline d'ingestion automatisant emplois du temps et exports de notes depuis des archives Excel."
5. "Draw1 — Full-Stack Card Game Simulator" (Pour rôles Software Engineering / .NET / Web) :
   - EN: "To synchronize game rules across web and simulation clients, built a C# REST API (.NET Core, Entity Framework Core, SQLite, Swagger) connected to an Angular frontend and Godot client."
   - FR: "Pour synchroniser les règles de jeu entre clients web et simulation, développé une API REST C# (.NET Core, Entity Framework Core, SQLite, Swagger) connectée à Angular et Godot."
6. "End-to-End MLOps Churn Prediction Pipeline" (Pour rôles MLOps / ML Engineer / Cloud / Data Science / Security) :
   - EN: "To prevent silent model degradation in production, built a reproducible Scikit-learn training pipeline with DVC dataset versioning, MLflow experiment tracking, and Evidently AI automated data-drift monitoring."
   - EN: "Shipped a containerized FastAPI/Uvicorn inference API (Docker, Pydantic v2) validated by automated Pytest/HTTPX integration tests on GitHub Actions CI/CD."
   - FR: "Pour éviter la dérive silencieuse des modèles en production, construit un pipeline reproductible Scikit-learn avec versionnement DVC, suivi MLflow et détection automatique de data drift sous Evidently AI."
   - FR: "Déployé l'API d'inférence FastAPI/Uvicorn conteneurisée (Docker, Pydantic v2) et validée par tests d'intégration Pytest/HTTPX automatisés sur GitHub Actions CI/CD."

=== OFFRE D'EMPLOI CIBLÉE ===
Entreprise fournie : ${cleanCompany ? cleanCompany : "NON SPÉCIFIÉE (À extraire impérativement du texte de l'offre ci-dessous, ex: Luxembourg Institute of Science and Technology - LIST)"}
Intitulé de poste fourni : ${jobTitle}
Description / Missions :
${jobText.slice(0, 4500)}

=== IDENTIFICATION OBLIGATOIRE DE L'ENTREPRISE CIBLE (ZÉRO MÉLANGE) ===
- Analyse minutieusement le texte de l'offre d'emploi :
  * Identifie avec exactitude l'organisation qui recrute (ex: "Luxembourg Institute of Science and Technology (LIST)", "CERN", "Rolex", "Google", etc.).
  * Tu as l'INTERDICTION FORMELLE ET STRICTE de mentionner "NeuroTech Solutions" si l'annonce provient d'une autre entreprise ou organisation.
  * NE MÉLANGE JAMAIS deux entreprises différentes. L'offre s'adresse EXCLUSIVEMENT à l'entreprise qui recrute !
  * Renseigne UNIQUEMENT ce nom réel dans "detectedCompany".
  * Renseigne l'intitulé de poste précis extrait de l'annonce dans "detectedJobTitle".

=== RÈGLE DE LANGUE IMPÉRATIVE (BILINGUISME INTELLIGENT ET ZÉRO MÉLANGE) ===
- Si l'offre est en ANGLAIS -> La langue par défaut est "en".
- Si l'offre est en FRANÇAIS -> La langue par défaut est "fr".
- RÈGLE D'OR : INTERDICTION FORMELLE DE MÉLANGER ANGLAIS ET FRANÇAIS (ZÉRO "FRANGLAIS").
- Tu DOIS générer les champs racine dans la langue principale, ainsi que les deux versions complètes ("versions.en" et "versions.fr") :
  * "versions.en" : Résumé 3 lignes en anglais direct + top 3 projets vérifiés en anglais + lettre de motivation en anglais natif.
  * "versions.fr" : Résumé 3 lignes en français direct + top 3 projets vérifiés en français + lettre de motivation en français soigné.

=== RÈGLE CONTRAINTE CONVENTION DE STAGE : VÉRIFICATION DU TÉLÉTRAVAIL (FULL REMOTE) ===
- Convention EILCO INTERDIT le 100% Full Remote sans présence physique.
- "full_remote" : UNIQUEMENT si le texte stipule explicitement 100% à distance. Si hybride ou présentiel ou non précisé -> "isFullRemote": false.
- "remoteEvidenceQuote" : Citation exacte mot-à-mot du texte sur le mode de travail.

=== RÈGLE CONTRAINTE CONVENTION DE STAGE : MOBILITÉ INTERNATIONALE OBLIGATOIRE (HORS FRANCE) ===
- Stage PFE OBLIGATOIREMENT à l'étranger pour valider le diplôme EILCO.
- Si situé en France -> "isInFrance": true et alerte dans "franceWarning". Sinon -> "isInFrance": false.

=== RÈGLE CONTRAINTE LANGUES (ANGLAIS & FRANÇAIS UNIQUEMENT) ===
- Badroudine maîtrise uniquement le Français (natif) et l'Anglais (C1 — TOEIC 905/990).
- Vérifie si l'offre exige ou mentionne une AUTRE langue (Allemand/German, Néerlandais/Dutch, Espagnol, Italien, Suédois, Danois, Finnois, Polonais, etc.).
- "languageAlert":
  * "status": "required" si une autre langue que EN/FR est OBLIGATOIRE (ex: "Fluent German and English", "C1 German required", "Fließend Deutsch"), "warning" si mentionnée en bonus/optionnel/alternative ("German is a plus", "German or English"), ou "none" si uniquement EN/FR.
  * "detectedLanguages": liste en français des langues concernées (ex: ["Allemand"]).
  * "evidenceQuotes": tableau contenant la phrase EXACTE mot-à-mot tirée de l'offre.
  * "summary": courte phrase claire en français indiquant si c'est bloquant ou optionnel.

=== LETTRE DE MOTIVATION (COVER LETTER) CIBLÉE — FORMAT NATUREL & SOBRE (180-220 MOTS) ===
Adopte STRICTEMENT cette structure humaine, directe et sans jargon IA (calquée sur un style sobre et honnête d'ingénieur) :
- Pas d'en-tête administratif, pas de ligne "Objet :"/"Subject :", pas de puces, pas de gras Markdown (**), pas de tirets cadratins ("—"), pas de formules creuses ("pioneering", "honored", "thrilled", "passionate", "cutting-edge", "robust").
- Salutation directe : "Dear Hiring Team," (EN) ou "Madame, Monsieur," (FR).
- Paragraphe 1 (2 phrases) : Annonce directe du poste et de l'entreprise visés dès mars 2027 + présentation concise (final-year CS & AI engineering student at EILCO) et angle concret apporté à l'équipe.
- Paragraphe 2 (3-4 phrases fluides, sans puces) : Ce que tes vrais projets (PhaseGuard multimodal/ONNX, MLOps Churn DVC/MLflow/Evidently AI/Docker/GitHub Actions, Antigravity RAG/LLM, VectorWord FastAPI/Next.js, Étiquette Jaune OCR/JWT/Stripe, PIC SQL/PDO) t'ont concrètement appris et qui se transfère directement au poste visé. Reste honnête et sobre (ne prétends jamais maîtriser un outil non vérifié).
- Paragraphe 3 (2 phrases) : Ce qui t'attire spécifiquement chez cette entreprise ("What draws me to [Company] specifically is..." / "Ce qui m'attire particulièrement chez [Entreprise], c'est...") et les sujets précis de l'annonce sur lesquels tu veux progresser et contribuer.
- Paragraphe 4 (2 phrases) : Disponibilité 6 mois dès mars 2027, prêt à relocaliser dans la ville/pays de l'offre (citoyen UE sans visa si pertinent), remerciement simple.
- Signature propre exactement sur 3 lignes :
  Best regards, (ou Cordialement,)
  Badroudine Bacar
  badroudinebacar@gmail.com | +33 7 67 56 07 86 | linkedin.com/in/badroudine-bacar | github.com/badroudine-bacar | https://portfolio-mauve-mu-9tkdwyzqpa.vercel.app

=== MAIL DIRECT RECRUTEUR / FONDATEUR ("directEmail") ===
En plus de la lettre formelle, génère un objet "directEmail" prêt à être envoyé par email :
- Si l'offre vient d'une startup ou demande "no formal cover letter" / "apply directly by email", adopte le ton "startup_builder" : mail court (80-120 mots), direct, humain, de builder à builder, avec liens concrets (Portfolio: https://portfolio-mauve-mu-9tkdwyzqpa.vercel.app, GitHub: https://github.com/badroudine-bacar/PhaseGuard, https://github.com/badroudine-bacar/ResumeSquad, https://github.com/badroudine-bacar/mlops-churn-project, https://github.com/badroudine-bacar/Guess-What, https://github.com/badroudine-bacar/etiquette_jaune). Sinon adopte le ton "corporate" concis (80-110 mots).
- INTERDICTION STRICTE de puces ("•", "- "), gras ("**"), tirets cadratins ("—") et phrases robotiques.
- Dans la 1ère phrase, cite explicitement le poste et l'entreprise.
- Extrais "recipientEmail" (si un email figure dans l'annonce), "recipientName" (prénom/nom du fondateur ou recruteur si mentionné), "noFormalCoverLetter" (true si l'offre déconseille une lettre formelle), et "requiredAttachments" (ex: ["CV PDF", "Relevé de notes (Transcript of records)"]).

Réponds STRICTEMENT au format JSON valide respectant ce schéma :
{
  "language": "en" | "fr",
  "detectedCompany": "Nom réel de l'entreprise cible identifié dans le texte (ou '${cleanCompany}')",
  "detectedJobTitle": "Intitulé précis du poste cible (ou '${jobTitle}')",
  "workplaceType": "full_remote" | "hybrid" | "onsite" | "unspecified",
  "isFullRemote": boolean,
  "remoteEvidenceQuote": "Extrait exact mot-à-mot tiré du texte de l'offre",
  "remoteWarning": "string",
  "isInFrance": boolean,
  "franceWarning": "string",
  "languageAlert": {
    "status": "none" | "warning" | "required",
    "detectedLanguages": ["string"],
    "evidenceQuotes": ["Extrait exact mot-à-mot de l'offre concernant les langues"],
    "summary": "string"
  },
  "tailoredTitle": "string",
  "tailoredSummary": "string (3 lignes maximum)",
  "projectBullets": [
    {
      "project": "Nom exact parmi le pool vérifié",
      "bullets": ["Puce 1 sans mots bannis", "Puce 2 sans mots bannis"]
    }
  ],
  "versions": {
    "en": {
      "tailoredTitle": "string",
      "tailoredSummary": "string",
      "projectBullets": [
        {
          "project": "string",
          "bullets": ["string", "string"]
        }
      ],
      "coverLetter": "string"
    },
    "fr": {
      "tailoredTitle": "string",
      "tailoredSummary": "string",
      "projectBullets": [
        {
          "project": "string",
          "bullets": ["string", "string"]
        }
      ],
      "coverLetter": "string"
    }
  },
  "coverLetter": "string",
  "directEmail": {
    "recipientEmail": "email recruteur détecté ou chaîne vide",
    "recipientName": "prénom/nom du fondateur ou recruteur si mentionné",
    "tone": "startup_builder" | "corporate",
    "subject": "Objet concis prêt à envoyer",
    "body": "Corps du mail humain prêt à copier (zéro puce, zéro em-dash, signé Badroudine Bacar)",
    "noFormalCoverLetter": boolean,
    "requiredAttachments": ["CV PDF"]
  },
  "atsScore": 92,
  "coverageRate": 89.5,
  "strategyNote": "string"
}`;

  const FALLBACK_MODELS = [
    "gemini-3.1-flash-lite",
    "gemini-3.5-flash-lite",
    "gemini-3.5-flash",
  ];

  let res: Response | null = null;
  let usedModel = FALLBACK_MODELS[0];

  for (const modelName of FALLBACK_MODELS) {
    usedModel = modelName;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${GEMINI_API_KEY}`;
    try {
      res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: systemPrompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.2,
          },
        }),
      });

      if (res.ok) {
        break;
      }

      if (res.status === 503 || res.status === 429) {
        console.warn(`[Gemini API] Modèle ${modelName} en surcharge (${res.status}). Bascule sur modèle de secours...`);
        await new Promise((r) => setTimeout(r, 600));
        continue;
      } else {
        const errText = await res.text();
        console.warn(`[Gemini API] Erreur ${res.status} sur ${modelName}: ${errText}`);
        continue;
      }
    } catch (fetchErr: any) {
      console.warn(`[Gemini API] Échec sur ${modelName}:`, fetchErr.message);
      continue;
    }
  }

  if (!res || !res.ok) {
    throw new Error("Échec de connexion à tous les modèles Gemini de secours. Veuillez réessayer dans quelques instants.");
  }

  const data = await res.json();
  const candidate = data.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!candidate) {
    throw new Error("Réponse vide du modèle d'IA");
  }

  // Extraction métadonnées de consommation de tokens officielle Gemini
  const usageMeta = data.usageMetadata || {};
  const promptTokens = Number(usageMeta.promptTokenCount || 0);
  const completionTokens = Number(usageMeta.candidatesTokenCount || 0);
  const totalTokens = Number(usageMeta.totalTokenCount || promptTokens + completionTokens);

  // Tarifs officiels Google Gemini Flash
  const estimatedCostUsd = (promptTokens * 0.075 + completionTokens * 0.3) / 1_000_000;
  const estimatedCostEur = estimatedCostUsd * 0.92;

  const parsedResult = JSON.parse(candidate);

  // Détection stricte et normalisation de la langue pour bannir tout mélange Franglais
  const isSummaryEnglish = /\b(engineering|student|specializing|seeking|proven|proficient|internship|architected|engineered|built)\b/i.test(
    parsedResult.tailoredSummary || ""
  );
  const isSummaryFrench = /\b(élève-ingénieur|étudiant|dernière année|spécialisé|recherche|stage|diplôme)\b/i.test(
    parsedResult.tailoredSummary || ""
  );

  let resolvedLang: "en" | "fr" = "fr";
  if (isSummaryEnglish && !isSummaryFrench) {
    resolvedLang = "en";
  } else if (isSummaryFrench && !isSummaryEnglish) {
    resolvedLang = "fr";
  } else {
    resolvedLang = String(parsedResult.language || "").toLowerCase().includes("en") ? "en" : "fr";
  }

  parsedResult.language = resolvedLang;

  // Normaliser detectedCompany et detectedJobTitle
  if (!parsedResult.detectedCompany || parsedResult.detectedCompany.trim().length === 0) {
    parsedResult.detectedCompany = cleanCompany;
  }
  if (!parsedResult.detectedJobTitle || parsedResult.detectedJobTitle.trim().length === 0) {
    parsedResult.detectedJobTitle = jobTitle;
  }

  // Garantir que versions contient les deux langues et leurs cover letters
  if (!parsedResult.versions) parsedResult.versions = {};
  if (!parsedResult.versions.fr) parsedResult.versions.fr = {};
  if (!parsedResult.versions.en) parsedResult.versions.en = {};

  if (!parsedResult.versions[resolvedLang]) {
    parsedResult.versions[resolvedLang] = {
      tailoredTitle: parsedResult.tailoredTitle,
      tailoredSummary: parsedResult.tailoredSummary,
      projectBullets: parsedResult.projectBullets,
      coverLetter: parsedResult.coverLetter,
    };
  } else if (!parsedResult.versions[resolvedLang].coverLetter && parsedResult.coverLetter) {
    parsedResult.versions[resolvedLang].coverLetter = parsedResult.coverLetter;
  }

  if (!parsedResult.versions.fr.coverLetter && parsedResult.versions.en.coverLetter) {
    parsedResult.versions.fr.coverLetter = parsedResult.coverLetter || parsedResult.versions.en.coverLetter;
  }
  if (!parsedResult.versions.en.coverLetter && parsedResult.versions.fr.coverLetter) {
    parsedResult.versions.en.coverLetter = parsedResult.coverLetter || parsedResult.versions.fr.coverLetter;
  }
  if (!parsedResult.coverLetter) {
    parsedResult.coverLetter = parsedResult.versions[resolvedLang]?.coverLetter || "";
  }

  // Normalisation typographique & sanitisation stricte (Banned words & bug OCR Al -> AI)
  const sanitizeText = (txt: string): string => {
    if (!txt) return txt;
    let s = txt.replace(/[\u2014\u2013]/g, "-");
    // Éradication du bug OCR remplaçant 'I' majuscule par 'l' minuscule dans AI
    s = s.replace(/\bAl\b/g, "AI").replace(/\bAl\s+/g, "AI ");
    // Remplacement des mots et tournures robotiques bannis
    s = s.replace(/\bmeasured by\b\s*/gi, "")
         .replace(/\bmesuré par\b\s*/gi, "")
         .replace(/\bAccomplished\b/gi, "Engineered")
         .replace(/\bAccompli\b/gi, "Développé")
         .replace(/\bsignificantly\b\s*/gi, "")
         .replace(/\bde manière significative\b\s*/gi, "")
         .replace(/\brobust\b/gi, "production-ready")
         .replace(/\brobuste\b/gi, "fiable")
         .replace(/\bleveraged\b/gi, "applied")
         .replace(/\butilizing\b/gi, "using")
         .replace(/\bcutting-edge\b/gi, "modern")
         .replace(/\bà la pointe\b/gi, "moderne")
         .replace(/\bdelve\b/gi, "focus")
         .replace(/\bproven expertise\b/gi, "engineering background")
         .replace(/\bexpertise avérée\b/gi, "solides compétences");
    return s.replace(/\s{2,}/g, " ").trim();
  };

  const sanitizeProjectList = (projList: any[]) => {
    if (!Array.isArray(projList)) return [];
    return projList.slice(0, 3).map((item) => ({
      ...item,
      project: sanitizeText(item.project || ""),
      bullets: Array.isArray(item.bullets)
        ? item.bullets.map((b: string) => sanitizeText(b))
        : [],
    }));
  };

  parsedResult.tailoredSummary = sanitizeText(parsedResult.tailoredSummary || "");
  if (parsedResult.projectBullets) {
    parsedResult.projectBullets = sanitizeProjectList(parsedResult.projectBullets);
  }
  if (parsedResult.coverLetter) {
    parsedResult.coverLetter = sanitizeText(parsedResult.coverLetter);
  }

  if (parsedResult.versions?.en) {
    parsedResult.versions.en.tailoredSummary = sanitizeText(parsedResult.versions.en.tailoredSummary || "");
    if (parsedResult.versions.en.projectBullets) {
      parsedResult.versions.en.projectBullets = sanitizeProjectList(parsedResult.versions.en.projectBullets);
    }
    if (parsedResult.versions.en.coverLetter) {
      parsedResult.versions.en.coverLetter = sanitizeText(parsedResult.versions.en.coverLetter);
    }
  }

  if (parsedResult.versions?.fr) {
    parsedResult.versions.fr.tailoredSummary = sanitizeText(parsedResult.versions.fr.tailoredSummary || "");
    if (parsedResult.versions.fr.projectBullets) {
      parsedResult.versions.fr.projectBullets = sanitizeProjectList(parsedResult.versions.fr.projectBullets);
    }
    if (parsedResult.versions.fr.coverLetter) {
      parsedResult.versions.fr.coverLetter = sanitizeText(parsedResult.versions.fr.coverLetter);
    }
  }

  // Sécurité anti-fuite NeuroTech
  const finalComp = parsedResult.detectedCompany || cleanCompany;
  if (finalComp && !finalComp.toLowerCase().includes("neurotech")) {
    const purgeNeurotech = (txt: string) => {
      if (!txt) return txt;
      return txt
        .replace(/NeuroTech Solutions and the /gi, "")
        .replace(/NeuroTech Solutions and /gi, "")
        .replace(
          /the Luxembourg Institute of Science and Technology and NeuroTech Solutions/gi,
          "the Luxembourg Institute of Science and Technology"
        )
        .replace(/NeuroTech Solutions et le /gi, "")
        .replace(/NeuroTech Solutions et /gi, "")
        .replace(/NeuroTech Solutions/gi, finalComp);
    };
    if (parsedResult.coverLetter) parsedResult.coverLetter = purgeNeurotech(parsedResult.coverLetter);
    if (parsedResult.versions?.fr?.coverLetter)
      parsedResult.versions.fr.coverLetter = purgeNeurotech(parsedResult.versions.fr.coverLetter);
    if (parsedResult.versions?.en?.coverLetter)
      parsedResult.versions.en.coverLetter = purgeNeurotech(parsedResult.versions.en.coverLetter);
  }

  // Extraction déterministe anti-oubli : email destinataire & pièces jointes obligatoires exigées par l'offre
  const rawEmailMatches = (jobText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || []).filter(
    (em) => !/noreply|no-reply|example\.com|linkedin\.com|privacy@|gdpr@|badroudinebacar@/i.test(em)
  );
  const detectedEmail = rawEmailMatches[0] || "";
  const noFormalCL = /no\s+formal\s+cover\s+letter|no\s+cover\s+letter\s+(?:needed|required)|pas\s+de\s+lettre\s+de\s+motivation/i.test(
    jobText
  );
  const detectedAttachments: string[] = [
    `CV PDF (CV_Badroudine_Bacar_${(finalComp || "Entreprise").replace(/[^a-zA-Z0-9]+/g, "_")}.pdf)`,
  ];
  if (/transcript|relev[ée]\s+de\s+notes|academic\s+records?|notenspiegel|grades?\s+report/i.test(jobText)) {
    detectedAttachments.push("Relevé de notes (Transcript of records)");
  }
  if (!noFormalCL && /cover\s+letter|lettre\s+de\s+motivation|motivation\s+letter/i.test(jobText)) {
    detectedAttachments.push("Lettre de motivation PDF");
  }
  if (/recommendation\s+letter|reference\s+letter|lettre\s+de\s+recommandation/i.test(jobText)) {
    detectedAttachments.push("Lettre de recommandation");
  }
  if (/github|portfolio|links?\s+to\s+(?:things|projects)/i.test(jobText)) {
    detectedAttachments.push("Liens GitHub / Projets inclus dans le corps du mail");
  }

  const aiEmail = parsedResult.directEmail || {};
  const mergedAttachments = Array.from(
    new Set([
      ...detectedAttachments,
      ...(Array.isArray(aiEmail.requiredAttachments) ? aiEmail.requiredAttachments.map((x: any) => String(x).trim()).filter(Boolean) : []),
    ])
  );
  const cleanEmailBody = String(aiEmail.body || parsedResult.coverLetter || "")
    .replace(/—/g, "-")
    .replace(/\*\*/g, "")
    .trim();
  const cleanEmailSubject = String(
    aiEmail.subject ||
      `${parsedResult.detectedJobTitle || jobTitle} (March 2027, 6 months) - Badroudine Bacar`
  )
    .replace(/—/g, "-")
    .trim();

  parsedResult.directEmail = {
    recipientEmail: String(aiEmail.recipientEmail || detectedEmail || "").trim(),
    recipientName: String(aiEmail.recipientName || "").trim(),
    tone: aiEmail.tone === "startup_builder" || noFormalCL ? "startup_builder" : "corporate",
    subject: cleanEmailSubject,
    body: cleanEmailBody,
    noFormalCoverLetter: Boolean(aiEmail.noFormalCoverLetter || noFormalCL),
    requiredAttachments: mergedAttachments,
  };

  // Fusion déterministe + IA pour la détection de langues étrangères (Allemand, Néerlandais, Espagnol, etc.)
  const deterministicLangAlert = detectForeignLanguageRequirement(`${jobTitle}\n${jobText}`);
  const aiLang = parsedResult.languageAlert;
  const aiHasValidLangAlert =
    aiLang &&
    (aiLang.status === "required" || aiLang.status === "warning") &&
    Array.isArray(aiLang.detectedLanguages) &&
    aiLang.detectedLanguages.length > 0;

  if (deterministicLangAlert.status === "required") {
    parsedResult.languageAlert = deterministicLangAlert;
  } else if (aiHasValidLangAlert && aiLang.status === "required") {
    parsedResult.languageAlert = {
      status: "required",
      detectedLanguages: aiLang.detectedLanguages.map((x: any) => String(x).trim()).filter(Boolean),
      evidenceQuotes: Array.isArray(aiLang.evidenceQuotes) && aiLang.evidenceQuotes.length > 0
        ? aiLang.evidenceQuotes.map((x: any) => String(x).trim()).filter(Boolean).slice(0, 3)
        : deterministicLangAlert.evidenceQuotes,
      summary: String(aiLang.summary || "").trim() || deterministicLangAlert.summary,
    };
  } else if (deterministicLangAlert.status === "warning") {
    parsedResult.languageAlert = deterministicLangAlert;
  } else if (aiHasValidLangAlert) {
    parsedResult.languageAlert = {
      status: "warning",
      detectedLanguages: aiLang.detectedLanguages.map((x: any) => String(x).trim()).filter(Boolean),
      evidenceQuotes: Array.isArray(aiLang.evidenceQuotes)
        ? aiLang.evidenceQuotes.map((x: any) => String(x).trim()).filter(Boolean).slice(0, 3)
        : [],
      summary: String(aiLang.summary || "").trim(),
    };
  } else {
    parsedResult.languageAlert = { status: "none", detectedLanguages: [], evidenceQuotes: [], summary: "" };
  }

  return {
    success: true,
    usage: {
      promptTokens,
      completionTokens,
      totalTokens,
      estimatedCostUsd: Number(estimatedCostUsd.toFixed(6)),
      estimatedCostEur: Number(estimatedCostEur.toFixed(6)),
      model: "gemini-flash",
      isFreeTier: true,
    },
    ...parsedResult,
  };
}
