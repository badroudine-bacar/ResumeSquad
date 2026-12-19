# Guide & Template pour le Profil GitHub (`badroudine-bacar/badroudine-bacar`)

Ce document contient le template Markdown à jour pour votre page d'accueil GitHub (`https://github.com/badroudine-bacar`), sans émojis superflus et aligné sur vos projets IA/ML les plus récents.

### Activation sur GitHub :
1. Ouvrez les paramètres de votre dépôt actuel `badroudine-bacar/Badrouuu` (`Settings -> General -> Repository name`).
2. Renommez-le exactement en **`badroudine-bacar`**.
3. Remplacez le contenu de `README.md` par le template ci-dessous et validez (`Commit changes`).

---

## Template Markdown pour `badroudine-bacar/badroudine-bacar`

```markdown
# Badroudine Bacar

**AI & Machine Learning Engineering Student (MSc / Bac+5)**  
EILCO Calais (ING3) • Former CPGE TSI • TOEIC 905/990 (C1 Advanced)  
Location: France (Open to Switzerland, Luxembourg, Belgium, Remote)

[LinkedIn](https://www.linkedin.com/in/badroudine-bacar/) • [Email](mailto:badroudinebacar@gmail.com) • [ResumeSquad Live](https://resume-squad.vercel.app) • [Guess-What Live](https://guess-what-etj1.vercel.app)

---

## Profile Summary

- **Education:** Final-year Computer Science & AI Engineering student at **EILCO**, following two years of intensive **CPGE TSI** (Mathematics, Physics, Engineering Sciences) at Lycée Antonin Artaud (Marseille).
- **Core Focus:** Multimodal Deep Learning (Audio/Video), Multi-Agent LLM architectures, MLOps (MLflow, ONNX Runtime, Docker), NLP embeddings, and production FastAPI services.
- **Availability:** Seeking a 6-month End-of-Studies Internship (PFE) starting **March 2027** as an **AI / Machine Learning Engineer**, **MLOps Engineer**, or **Data Scientist**.

---

## Technical Competencies

| Domain | Technologies & Frameworks |
| :--- | :--- |
| **Deep Learning & Computer Vision** | PyTorch, ONNX Runtime (FP32/INT8), WavLM, ResNet, MediaPipe, OpenCV, Grad-CAM (XAI), Scikit-Learn |
| **Generative AI & Multi-Agent Systems** | Multi-Agent Orchestration, Gemini API, RAG, Constrained Decoding (Pydantic v2), Word2Vec (Gensim) |
| **MLOps & Backend Systems** | FastAPI, Python 3.12, MLflow, Docker, Docker Compose, GitHub Actions (CI/CD), Pytest, Uvicorn |
| **Data & Cloud Infrastructure** | PostgreSQL, Supabase, Firebase Firestore, Cloud Functions, Vercel, Railway |
| **Frontend & 3D / Mobile** | Next.js 15, React 19, TypeScript, Three.js / React Three Fiber, Tailwind CSS, Flutter, Dart |

---

## Featured Projects

### [PhaseGuard](https://github.com/badroudine-bacar/PhaseGuard)
**Multimodal Audio + Video deepfake forensics system under social-media compression stress.**
- Cross-attention fusion of frozen `WavLM-base+` (audio) and `ResNet-18 + BiGRU` (lip ROI) trained with strict speaker-disjoint splits (zero data leakage) on LAV-DF.
- Achieved **6.37% EER / 0.9842 AUC** (clean) and **0.9850 AUC** under H.264 CRF 32 + AAC 64 kbps compression; ONNX INT8 quantization cut CPU P95 latency by **75%** and model size by **60%**.
- Includes Grad-CAM / Mel-spectrogram XAI overlays, MLflow experiment tracking, Dockerized FastAPI (REST + WebSocket), and a React/Vite dashboard.
- *Stack:* Python, PyTorch, WavLM, ONNX Runtime, MLflow, FastAPI, Docker, React.

### [ResumeSquad AI](https://github.com/badroudine-bacar/ResumeSquad) — [Live App](https://resume-squad.vercel.app)
**Asynchronous multi-agent career copilot for ATS analysis and hallucination-free resume tailoring.**
- Coordinates 4 specialized agents (`JobParser`, `Strategist`, `Tailor`, `Critic`) with an automated *LLM-as-a-Judge* feedback loop and Pydantic v2 constrained decoding.
- Compiles tailored LaTeX/PDF application packages with integrated Supabase CRM tracking and GitHub Actions CI.
- *Stack:* Python 3.12, FastAPI, Gemini 2.5 Flash, Pydantic v2, Next.js 15, Supabase, Docker, LaTeX.

### [MLOps Churn Project](https://github.com/badroudine-bacar/mlops-churn-project)
**End-to-end containerized machine learning pipeline for customer churn prediction.**
- Reproducible training, experiment tracking, and model serving workflow built around MLflow and Docker.
- *Stack:* Python, Scikit-Learn, MLflow, Docker.

### [VectorWord / Guess-What](https://github.com/badroudine-bacar/Guess-What) — [Live App](https://guess-what-etj1.vercel.app)
**Interactive semantic vector space search application powered by multilingual word embeddings.**
- High-throughput FastAPI microservice serving real-time cosine similarity computations over Word2Vec embeddings, paired with a Next.js 15 frontend and Supabase PostgreSQL.
- *Stack:* Python, FastAPI, Gensim, NumPy, Docker, Next.js 15, TypeScript, Supabase.

### [3D Latent Space Portfolio](https://github.com/badroudine-bacar/Portfolio)
**Interactive 3D semantic constellation portfolio built with procedural WebGL geometry.**
- Renders project nodes and bridged skill satellites with zero external `.glb` assets, smooth camera lerping, and bilingual `EN | FR` executive CV modal.
- *Stack:* Next.js 15, Three.js, React Three Fiber, TypeScript, Tailwind CSS v4.

---

## GitHub Statistics

<div align="center">
  <img src="https://github-readme-stats.vercel.app/api?username=badroudine-bacar&show_icons=true&theme=default&hide_border=true&count_private=true" alt="GitHub Stats" height="150" />
  <img src="https://github-readme-stats.vercel.app/api/top-langs/?username=badroudine-bacar&layout=compact&theme=default&hide_border=true" alt="Top Languages" height="150" />
</div>

---

## Contact

- LinkedIn: [linkedin.com/in/badroudine-bacar](https://www.linkedin.com/in/badroudine-bacar/)
- GitHub: [github.com/badroudine-bacar](https://github.com/badroudine-bacar)
- Email: [badroudinebacar@gmail.com](mailto:badroudinebacar@gmail.com)
```
