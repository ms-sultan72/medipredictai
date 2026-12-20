// The only two hospital sources in MediPredict (display names and colours).
// Both are simulated: MediPredict has no connection to any real hospital system,
// and every patient, doctor and record is fictional.
// The backend holds the same list in backend/data/registry.json.
export const HOSPITALS = {
  ASH: { key: 'ASH', name: 'Al Shifa Hospital', tone: 'mustard' },
  PIMS: { key: 'PIMS', name: 'Pakistan Institute of Medical Sciences (PIMS)', tone: 'blue' },
}

// Display order everywhere (filters, chips, lists).
export const HOSPITAL_ORDER = ['ASH', 'PIMS']

export const BOTH_HOSPITALS = `${HOSPITALS.ASH.name} and ${HOSPITALS.PIMS.name}`
