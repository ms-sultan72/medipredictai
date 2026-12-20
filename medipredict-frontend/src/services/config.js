// Settings read from the .env file (copy .env.example to .env to change them).
// Vite only exposes variables that start with VITE_.

// Address of the future Flask prediction API, e.g. http://localhost:5000
// Leave it empty to use the built-in MOCK prediction service (the default).
export const PREDICTION_API_URL = (import.meta.env.VITE_PREDICTION_API_URL ?? '').trim().replace(/\/+$/, '')

// true  → demonstration results from mockPredictionService.js
// false → real results from the Flask REST API
export const USE_MOCK_PREDICTIONS = PREDICTION_API_URL === ''

// Set VITE_SIMULATE_PREDICTION_ERROR=true to see how the app handles a failed request.
export const SIMULATE_PREDICTION_ERROR = import.meta.env.VITE_SIMULATE_PREDICTION_ERROR === 'true'

// Small pause so loading states are visible when reading local JSON.
export const DEMO_DELAY_MS = import.meta.env.MODE === 'test' ? 0 : 300
