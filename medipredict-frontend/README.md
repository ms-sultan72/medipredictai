# MediPredict — Frontend

**AI-Based Electronic Health Records and Disease Risk Prediction System**
University Software Engineering project.

MediPredict brings a patient's simulated medical records from two hospitals — **Al Shifa Hospital** and **Pakistan Institute of Medical Sciences (PIMS)** — into one history using a **unique patient ID** (MP-1001, MP-1002, …). It shows health indicators and trends, and gives a disease risk assessment for Type 2 Diabetes, Cardiovascular Disease and Chronic Kidney Disease.

> **Academic prototype.** Every patient, doctor, record and result is fictional. MediPredict has no connection to any real hospital system or database; the hospital names are used for illustration only. Risk results are for academic demonstration and are **not** medical diagnoses or clinically validated predictions.

## Main features

| Portal | What you can do |
| --- | --- |
| **Login** | Choose Patient, Doctor or Admin; email and password validation; clear error messages; demo accounts; protected pages; logout |
| **Patient** | Personal dashboard with blood pressure, glucose and cholesterol; health trends chart (Recharts); recent records; **AI-Powered Health Risk Assessment** with Analyze Health |
| **Medical Records** | Records from both hospitals, hospital filter, search (diagnosis, medicine, test, doctor or date), **View details** window with prescriptions and lab results |
| **Doctor** | Assigned patients, patient risk overview, search by name or ID, **View patient**, Patient Details with Medical History and Risk Assessment tabs, Back keeps the search |
| **Administrator** | Totals for patients, doctors and hospitals; Users and Hospitals tabs; simulated connection status (view-only) |

The screens show loading states and error messages with **Try again**, and work on phones, tablets and desktops (light and dark mode follow the device).

## Technology stack

| Tool | Version | Used for |
| --- | --- | --- |
| [React](https://react.dev) (JavaScript / JSX) | 19.3 | User interface |
| [Vite](https://vite.dev) | 8.4 | Development server and build |
| [Tailwind CSS](https://tailwindcss.com) | 4.3 | Styling (colours are in `src/index.css`) |
| [React Router DOM](https://reactrouter.com) | 7.18 | Pages and protected routes |
| [Recharts](https://recharts.org) | 3.11 | Health trends chart |
| [Lucide React](https://lucide.dev) | 1.91 | Icons |
| [Vitest](https://vitest.dev) | 5.1 | Unit tests |
| JSON files | — | Fictional patients, doctors and hospital records |

## Folder structure

```
medipredict-frontend/
├─ index.html                 Page shell (loads src/main.jsx)
├─ package.json               Scripts and dependencies
├─ package-lock.json          Exact dependency versions
├─ vite.config.js             Vite + React + Tailwind (+ test) settings
├─ .env.example               Settings for the prediction service (copy to .env)
├─ public/_redirects          Lets static hosts (Netlify) open any page address
└─ src/
   ├─ main.jsx                Starts React (router + sign-in context)
   ├─ App.jsx                 All routes and which role may open them
   ├─ index.css               Tailwind, colour palette, light/dark theme, animations
   ├─ assets/                 Logo
   ├─ data/                   FICTIONAL JSON data
   │  ├─ registry.json          Patients (one unique ID each), doctors, hospitals
   │  ├─ alShifaHospital.json   Al Shifa Hospital's records (its own format)
   │  ├─ pims.json              PIMS records (its own format)
   │  ├─ demoAccounts.json      Demo sign-in accounts
   │  └─ hospitals.js           Hospital display names and colours
   ├─ services/               All data and logic (no screen code)
   │  ├─ mergeRecords.js        Combines both hospitals by unique patient ID
   │  ├─ healthIndicators.js    Latest readings, vitals, trends, indicator table
   │  ├─ dataService.js         Functions the screens call for records and lists
   │  ├─ predictionService.js   ★ Risk assessment: mock today, Flask API later
   │  ├─ mockPredictionService.js  Demonstration points system (no ML model)
   │  ├─ authService.js         Demo sign-in with validation
   │  ├─ config.js              Reads .env settings
   │  └─ __tests__/             Unit tests (npm test)
   ├─ context/AuthContext.jsx Signed-in user and session (sessionStorage)
   ├─ layouts/                Page frame, sidebar, RequireRole route guard
   ├─ components/             Reusable UI: ui/ (cards, buttons, badges, tables…),
   │                          charts/, login/, patient/ (AI assessment card)
   ├─ pages/                  The six screens
   │  ├─ Login.jsx
   │  ├─ patient/  PatientDashboard.jsx, MedicalRecords.jsx
   │  ├─ doctor/   DoctorDashboard.jsx, PatientDetails.jsx
   │  └─ admin/    AdminDashboard.jsx
   ├─ hooks/useApi.js         Loading / error / retry helper for service calls
   └─ utils/                  Risk-level colours and date helpers
```

## Installation and running

You need **Node.js 22 LTS** (or 20.19+) — download it from [nodejs.org](https://nodejs.org). It includes npm.

```bash
npm install        # install dependencies (first time only)
npm run dev        # start the app → open http://localhost:5173
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with live reload |
| `npm test` | Run the unit tests |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |

## Demo login credentials

Choosing a role card on the sign-in page fills these in automatically. They are also listed under **Demo accounts** on that page.

| Role | Email | Password |
| --- | --- | --- |
| Patient (Ali Raza, MP-1001) | ali.raza@medipredict.pk | Patient@123 |
| Doctor (Dr. Sara Ahmed) | sara.ahmed@medipredict.pk | Doctor@123 |
| Administrator | admin@medipredict.pk | Admin@123 |

This is demonstration sign-in only: the accounts live in `src/data/demoAccounts.json`. A real system checks passwords on a server.

## How records are combined

The two hospitals export records in different formats (Al Shifa: `DD/MM/YYYY` dates, short test codes such as `HBA1C`, word flags; PIMS: ISO dates, full test names, one-letter flags). `mergeRecords.js`:

1. converts both formats into one record shape;
2. links each record to its patient by the **unique MediPredict patient ID**, and checks the hospital's own local ID (MRN) against `registry.json`. A record that fails either check is rejected, so it can never appear in another patient's history.

The latest value of each test is then taken across **both** hospitals (for example HbA1c from Al Shifa Hospital and blood pressure from PIMS).

## Current AI integration status

- **No machine-learning model runs in this frontend.** Risk results currently come from `mockPredictionService.js`, a transparent **points system** (5 base points plus points for each reading outside a healthy range; low < 30, moderate 30–59, high ≥ 60).
- The screens clearly label these as **"Demonstration results · mock prediction service"**, show a **Demonstration score** out of 100, and include a disclaimer.
- Results are patient-specific: Ali Raza (moderate / high / low), Fatima Noor (high / moderate / low), Usman Tariq (low / moderate / moderate).
- Missing information is handled: if the tests a disease needs are not in either hospital's records, that card says **Not enough information** and names the missing tests. Failed requests show an error with **Try again** (set `VITE_SIMULATE_PREDICTION_ERROR=true` in `.env` to see this).
- The real **Logistic Regression** models will be built separately with **Python Flask + scikit-learn**.

## Connecting the Flask backend (later)

Only `.env` changes — no screen code does.

1. Copy `.env.example` to `.env` and set the API address:
   ```
   VITE_PREDICTION_API_URL=http://localhost:5000
   ```
2. Restart `npm run dev`. `predictionService.js` now sends each request to the Flask API instead of the mock service, and the label changes to **Powered by Logistic Regression**.
3. Allow the frontend's address in Flask (for example with the `flask-cors` package), because the app runs on a different port.

**API contract** — `POST {VITE_PREDICTION_API_URL}/api/predict`

Request body (sent by the frontend):

```json
{
  "patientId": "MP-1001",
  "indicators": {
    "age": 52, "sex": "Male", "bmi": 28.4, "smoking": "former", "familyHistoryDiabetes": false,
    "systolic": 128, "diastolic": 84, "fastingGlucose": 105, "hba1c": 6.1,
    "totalCholesterol": 194, "ldl": 148, "hdl": 42, "egfr": 94, "creatinine": 0.9
  }
}
```

Any indicator can be `null` when neither hospital has that test.

Response body (expected from Flask):

```json
{
  "predictions": [
    { "key": "diabetes", "score": 39, "level": "moderate",
      "factors": ["HbA1c 6.1 % (prediabetes range)"],
      "explanation": "Short plain-language explanation." },
    { "key": "cardio", "score": 70, "level": "high", "factors": [], "explanation": "…" },
    { "key": "kidney", "score": 6,  "level": "low",  "factors": [], "explanation": "…" }
  ]
}
```

- `key`: `diabetes`, `cardio` or `kidney`; `score`: probability as a percentage (0–100).
- `level`: `low`, `moderate`, `high` or `unknown` (if left out, it is worked out from the score).
- `factors` may be plain strings or `{ "text", "effect": "raises" | "lowers", "detail" }` objects.
- On an error, return a non-200 status with `{ "error": "message to show" }`.

If you later move patient records to Flask too, replace the bodies of the functions in `dataService.js` with `fetch` calls; the screens stay the same.

## Testing the frontend

**Automated:** `npm test` runs 13 unit tests for merging records by patient ID, the health indicators, the mock prediction service (different results per patient, missing information) and demo sign-in.

**Manual checklist:**

1. Sign-in: try an empty email, a wrong password, and the doctor role with the patient's email — each shows a clear message. Each demo account opens its own portal; Logout returns to sign-in.
2. Patient: switch the trends chart between Blood pressure, Glucose and Cholesterol and hover it; click **Analyze Health** and watch the four steps, then the three result cards.
3. Medical Records: use the hospital filters and the search box; open and close **View details** (Close, ✕, Esc or clicking outside).
4. Doctor: search `fatima`, `MP-1003` or `1001`, open **View patient**, switch tabs, then **Back**. Fatima's and Usman's risk results differ from Ali's.
5. Administrator: check the Users and Hospitals tabs.
6. Make the browser narrow (or open it on a phone) — every page still fits.

## Opening the project in PyCharm on Windows

1. Install **Node.js 22 LTS** from nodejs.org (keep "Add to PATH" ticked), then restart PyCharm.
2. Unzip the project, then in PyCharm choose **File → Open…**, select the `medipredict-frontend` folder and click **Trust Project**.
3. Open the **Terminal** tab at the bottom (`Alt + F12`). It opens in the project folder.
4. Run `npm install` (first time only).
5. Run `npm run dev` and open <http://localhost:5173> in your browser (Ctrl + click the link in the terminal). Stop the server with `Ctrl + C`.
6. Run `npm test` for the unit tests, or `npm run build` to check the production build.

PyCharm Professional can also run these from **package.json** (click the green ▶ next to a script). In PyCharm Community, use the terminal.

## Pushing to your existing GitHub repository

In PyCharm's terminal, inside the project folder (replace the URL with your repository's):

```bash
git init
git add .
git commit -m "Add MediPredict React frontend"
git branch -M main
git remote add origin https://github.com/<your-account>/<your-repo>.git
git pull origin main --allow-unrelated-histories   # only if the repository already has files (e.g. a README)
git push -u origin main
```

`.gitignore` already keeps `node_modules/`, `dist/`, `.env` files and editor folders out of GitHub. If Git asks you to sign in, use your GitHub account (PyCharm can store the login under **Settings → Version Control → GitHub**).

## Deploying (optional)

Run `npm run build` and upload `dist/` to a static host. Because the app uses normal page addresses (`/doctor`, `/patient/records`), the host must send every path to `index.html` — Netlify already does this through `public/_redirects`; on Vercel add a rewrite from `/(.*)` to `/index.html`.
