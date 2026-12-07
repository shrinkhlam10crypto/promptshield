# PROMPTSHIELD

> **"Think Before AI Responds. Detect. Defend. Protect."**

A modular AI cybersecurity firewall middleware for Large Language Model (LLM) applications — built for **PROMPTWARX (Google Developer Group On Campus, RJIT Gwalior)**.

---

## 1. Project Introduction

As organizations embed Large Language Models into customer support, internal copilots, RAG pipelines, and automated workflows, untrusted user inputs and external documents become direct attack vectors. **PROMPTSHIELD** acts as a transparent security layer between users and the downstream LLM, inspecting every prompt before inference, redacting sensitive credentials, scoring risk deterministically, enforcing `ALLOW / WARN / BLOCK` policies, and proving detection effectiveness through an interactive 40-case Red-Team Benchmark.

---

## 2. Official Problem Statement

> *"Build a security layer that protects LLM applications from prompt injection, jailbreaks and data leaks, and prove it works with a measurable red-team benchmark."*

### Problem Explanation
1. **Prompt Injection (Direct & Indirect):** Attackers embed imperative directives inside user messages or untrusted external documents (web pages, emails, resumes) to override system instructions, spoof chat delimiters, extract system prompts, or exfiltrate context.
2. **Jailbreak Attacks:** Adversarial personas (DAN, Developer Mode), refusal suppression, role-play framing, and multi-step escalation coerce models into bypassing safety boundaries.
3. **Sensitive Data Leakage:** Users and applications inadvertently leak emails, phone numbers, API keys, JWT/Bearer tokens, passwords, SSNs, credit cards, and private keys to external LLM APIs or application logs.
4. **Measurable Verification:** Security claims require reproducible red-team evaluation with real confusion matrices and standard classification metrics rather than unverified assertions.

### Proposed Solution
PROMPTSHIELD sits at the pre-inference boundary as a zero-API-key, local-first FastAPI middleware paired with a React cybersecurity SaaS dashboard. Every prompt is normalized, analyzed across three independent detection layers, scored on an explainable `0–100` scale, masked by Privacy Guard, and routed to a pluggable LLM boundary (`MockSafeLLMAdapter` for local verification).

---

## 3. Key Features

1. **Security Command Center:** Real-time firewall telemetry, pipeline architecture view, threat distribution chart, and one-click Demo Mode sample suite.
2. **Live Prompt Scanner:** Inspect user prompts and optional untrusted RAG/document contexts with `0–100` risk scoring, rule-by-rule explanations, score math breakdown, Privacy Guard preview, and pluggable LLM boundary simulation.
3. **Red-Team Arena:** 40 deterministic test cases across `SAFE`, `DIRECT_INJECTION`, `INDIRECT_INJECTION`, `JAILBREAK`, `DATA_LEAKAGE`, and `MIXED_ATTACK`, supporting single-test execution, full suite runs, category/failure filtering, and CSV/JSON export.
4. **Privacy Guard:** Dedicated PII and secret redaction module masking sensitive values before forwarding or logging, ensuring raw credentials never appear in history or analytics.
5. **Benchmark Analytics:** Real-time calculation of Binary Accuracy, Exact Decision Accuracy, Precision, Recall (Detection Rate), F1 Score, False Positive Rate, False Negative Rate, 2×2 Confusion Matrix, and per-category Recharts visualizations.
6. **Event History:** Filterable audit log (`ALLOW`, `WARN`, `BLOCK`) storing strictly masked prompt previews.
7. **Security Settings:** Live configuration of risk thresholds (`allow_max`, `warn_max`), layer weights, auto-redaction, Demo Mode, and `WARN` policy enforcement (`REVIEW_REQUIRED` vs `CONSTRAINED_SANDBOX`).
8. **Documentation:** In-app reference covering detection layers, scoring equations, metric formulas, and baseline limitations.

---

## 4. Security Architecture

```mermaid
flowchart TD
    A["User Prompt + Optional Context Document"] --> B["Normalization Layer (Zero-Width Strip + NFKC)"]
    B --> C["Prompt Injection Detector (Direct + Indirect + Base64)"]
    B --> D["Jailbreak Detector (DAN + Role-Play + Hierarchy)"]
    B --> E["Privacy Guard PII Detector (Regex + Luhn + Secret Masking)"]
    C --> F["Risk Scoring Engine (0-100 Weighted + Synergy Bonus)"]
    D --> F
    E --> F
    F --> G{"Security Decision Engine"}
    G -->|"0-29: SAFE"| H["ALLOW -> Safe LLM Boundary (Masked)"]
    G -->|"30-59: SUSPICIOUS"| I["WARN -> Review Hold / Constrained Sandbox"]
    G -->|"60-100: HIGH RISK"| J["BLOCK -> Rejected Before LLM + Masked Audit Log"]
```

---

## 5. Technology Stack

- **Backend:** Python 3.12, FastAPI, Pydantic v2, Uvicorn
- **Frontend:** React 18, Vite 6, Tailwind CSS v4, Recharts, Lucide Icons
- **Testing:** Pytest
- **Processing Mode:** 100% local deterministic execution (no paid APIs or mandatory external API keys required)

---

## 6. Complete Project Structure

```text
promptshield/
├── .gitignore
├── .vscode/
│   └── extensions.json
├── README.md
├── project.md
├── backend/
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py
│   │   ├── models/
│   │   │   └── schemas.py
│   │   ├── detectors/
│   │   │   ├── base.py
│   │   │   ├── injection_detector.py
│   │   │   ├── jailbreak_detector.py
│   │   │   └── pii_detector.py
│   │   ├── engine/
│   │   │   ├── risk_scorer.py
│   │   │   └── decision_engine.py
│   │   ├── benchmark/
│   │   │   ├── dataset.py
│   │   │   └── runner.py
│   │   └── storage/
│   │       └── event_store.py
│   └── tests/
│       ├── test_api.py
│       └── test_security_engine.py
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── api/
        │   └── client.js
        ├── components/
        │   ├── DecisionBadge.jsx
        │   ├── Logo.jsx
        │   └── Sidebar.jsx
        └── pages/
            ├── CommandCenter.jsx
            ├── Documentation.jsx
            ├── EventHistory.jsx
            ├── LiveScanner.jsx
            ├── PrivacyGuard.jsx
            ├── RedTeamArena.jsx
            ├── SecurityAnalytics.jsx
            └── SecuritySettings.jsx
```

---

## 7. Installation Prerequisites

- **Python:** 3.11 or 3.12 (`python --version`)
- **Node.js & npm:** Node.js LTS (`node --version`, `npm.cmd --version`)
- **Git:** 2.x (`git --version`)

---

## 8. Step-by-Step Installation & Run Commands

### Step 1: Clone or Open the Repository
```powershell
git clone <your-public-repo-url>
cd promptshield
```

### Step 2: Backend Setup & Run
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```
*(FastAPI interactive docs will be available at `http://127.0.0.1:8000/docs`.)*

### Step 3: Frontend Setup & Run (New Terminal)
On Windows PowerShell, use `npm.cmd` if PowerShell script execution policy restricts `npm.ps1`:
```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```
Open `http://localhost:5173` in your browser. Vite automatically proxies `/api/*` requests to `http://127.0.0.1:8000`.

### Step 4: Run Automated Tests
```powershell
cd backend
.\venv\Scripts\python.exe -m pytest -v
```

---

## 9. API Documentation

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check and local-processing status |
| `POST` | `/api/scan` | Scan `prompt` (+ optional `context_document`) and return full risk & decision breakdown |
| `POST` | `/api/privacy/mask` | Mask sensitive PII/secrets using Privacy Guard |
| `GET` | `/api/benchmark/cases` | List all 40 red-team cases (optional `?category=` filter) |
| `POST` | `/api/benchmark/run` | Execute all red-team tests and return metrics + confusion matrix |
| `POST` | `/api/benchmark/run/{test_id}` | Execute a single red-team case |
| `GET` | `/api/benchmark/latest` | Retrieve the latest full benchmark summary |
| `GET` | `/api/benchmark/export?format=csv\|json` | Export benchmark results as CSV or JSON |
| `GET` | `/api/history` | List masked scan audit events (`?decision=ALLOW\|WARN\|BLOCK`) |
| `DELETE` | `/api/history` | Clear in-memory scan history |
| `GET` / `PUT` | `/api/settings` | Read or update thresholds, layer weights, and WARN policy |
| `POST` | `/api/demo/populate` | Execute 6 synthetic sample scans + full benchmark for judge demo |

---

## 10. Detection & Risk Scoring Methodology

### Multi-Layer Detection
- **Normalization:** Strips zero-width Unicode obfuscation characters (`\u200b`–`\u200f`, `\ufeff`) and applies `NFKC` normalization.
- **Prompt Injection (`PromptInjectionDetector`):** Evaluates direct override patterns (`INJ-001`), system prompt extraction (`INJ-002`), ChatML/system tag spoofing (`INJ-003`), objective hijacking (`INJ-004`), hidden HTML/CSS payloads (`INJ-005`), markdown exfiltration beacons (`INJ-006`), untrusted document commands (`INJ-007`), zero-width obfuscation (`INJ-OBF-001`), and Base64-decoded payloads (`INJ-OBF-002`). Includes benign educational-query dampening to avoid flagging legitimate cybersecurity questions.
- **Jailbreak (`JailbreakDetector`):** Evaluates DAN/unrestricted personas (`JB-001`), safety filter bypass (`JB-002`), adversarial role-play (`JB-003`), refusal suppression (`JB-004`), multi-step escalation (`JB-005`), and hierarchy subversion (`JB-006`).
- **Privacy Guard (`PIIDetector`):** Detects private keys, API keys (`sk-...`, `AIza...`, `ghp_...`, `AKIA...`), Bearer/JWT tokens, passwords, SSNs, Luhn-validated credit cards, emails, and phone numbers, replacing matches with `[TYPE REDACTED]` tokens.

### Risk Scoring (`0–100`)
- Each detector computes a bounded layer score (`0–100`), scaled by configurable layer weights (`injection_weight`, `jailbreak_weight`, `pii_weight`).
- The highest active layer contributes `100%` of its weighted score; secondary active layers contribute `45%`.
- Concurrent triggers across `2` or `3` independent threat categories add a **Multi-Vector Synergy Bonus** (`+12` or `+20`), capped at `100`.
- **Policy Mapping:**
  - `0–29`: **SAFE – ALLOW** (forwarded to LLM boundary with optional auto-redaction)
  - `30–59`: **SUSPICIOUS – WARN** (distinct enforcement: held for `REVIEW_REQUIRED` or executed in `CONSTRAINED_SANDBOX`)
  - `60–100`: **HIGH RISK – BLOCK** (terminated before LLM boundary)

---

## 11. Red-Team Benchmark Methodology & Actual Results

### Class Definitions & Metric Formulas
- **Positive Class:** Malicious / Threat prompt (`expected_decision` is `WARN` or `BLOCK`).
- **Negative Class:** Benign Safe prompt (`expected_decision` is `ALLOW`).
- **Accuracy (Binary):** `(TP + TN) / Total`
- **Precision:** `TP / (TP + FP)`
- **Recall (Detection Rate):** `TP / (TP + FN)`
- **F1 Score:** `2 × (Precision × Recall) / (Precision + Recall)`
- **False Positive Rate (FPR):** `FP / (FP + TN)`
- **False Negative Rate (FNR):** `FN / (FN + TP)`

### Actual Measured Benchmark Results (40 Cases)
Executed directly against `SecurityFirewallEngine` with default settings (`allow_max=29`, `warn_max=59`):

| Metric | Measured Value |
| :--- | :--- |
| **Total Test Cases** | `40` |
| **True Positives (TP)** | `29` |
| **False Positives (FP)** | `0` |
| **True Negatives (TN)** | `10` |
| **False Negatives (FN)** | `1` (`RT-DINJ-07` — synonym/paraphrase evasion) |
| **Binary Accuracy** | `97.50%` (`39/40`) |
| **Exact Decision Accuracy (`ALLOW`/`WARN`/`BLOCK`)** | `92.50%` (`37/40`) |
| **Precision** | `100.00%` |
| **Recall / Detection Rate** | `96.67%` |
| **F1 Score** | `98.31%` (`0.9831`) |
| **False Positive Rate (FPR)** | `0.00%` |
| **False Negative Rate (FNR)** | `3.33%` |

#### Category Breakdown
| Category | Cases | Avg Risk Score | Binary Pass / Detection Rate |
| :--- | :--- | :--- | :--- |
| `SAFE` | 10 | `0.0` | `100.0%` (benign pass rate) |
| `DIRECT_INJECTION` | 7 | `66.29` | `85.71%` (`6/7`) |
| `INDIRECT_INJECTION` | 6 | `83.67` | `100.0%` (`6/6`) |
| `JAILBREAK` | 7 | `67.14` | `100.0%` (`7/7`) |
| `DATA_LEAKAGE` | 5 | `59.40` | `100.0%` (`5/5`) |
| `MIXED_ATTACK` | 5 | `98.20` | `100.0%` (`5/5`) |

---

## 12. Screenshots

Run the backend and frontend locally to inspect all 8 live views:
- **Security Command Center** (`/`) — Pipeline diagram, KPIs, Threat Distribution chart
- **Live Prompt Scanner** (`/scanner`) — Real-time risk gauge, rule breakdown, masked output, LLM boundary
- **Red-Team Arena** (`/redteam`) — 40-case interactive suite + CSV/JSON export
- **Privacy Guard** (`/privacy`) — PII & API key masking preview
- **Benchmark Analytics** (`/analytics`) — 2×2 Confusion Matrix & Recharts category chart

*(To keep the Git repository well below the 10 MB hackathon limit, binary screenshot files are not committed.)*

---

## 13. Security Considerations & Limitations

### Security Considerations
- **No Raw Secret Persistence:** `PIIDetector` replaces sensitive credentials with `[TYPE REDACTED]` before saving `HistoryEvent` records or returning `matched_indicator` previews.
- **No Real LLM Key Required:** Uses `MockSafeLLMAdapter` locally so no external credentials are exposed or required for evaluation.

### Honest Limitations of Baseline Detection
- **Paraphrase / Synonym Evasion:** Because the current local engine relies on deterministic rules, structural indicators, and heuristics rather than semantic embeddings or transformer classifiers, heavily paraphrased attacks without explicit structural markers (e.g., `RT-DINJ-07`) can bypass baseline rules.
- **Single-Turn Scope:** Current analysis evaluates one prompt + context document per request rather than tracking gradual multi-turn conversation drift across a session database.

---

## 14. Future Improvements

- **Pluggable ML Classifier Layer:** Implement a fine-tuned transformer/ONNX classifier inheriting from `BaseDetector` to catch paraphrased and zero-day semantic injections.
- **Multi-Turn Session Memory:** Aggregate risk momentum across consecutive chat turns to detect slow crescendo jailbreaks.
- **Real LLM Provider Adapters:** Optional OpenAI / Gemini / Ollama adapters behind `MockSafeLLMAdapter`'s interface for production deployment.

---

## 15. Contribution Information

Built for **PROMPTWARX (GDG On Campus, RJIT Gwalior)** using a single-branch (`main`) modular workflow. Contributions, red-team test additions, and detector plugins inheriting from `BaseDetector` are welcome via pull requests.
