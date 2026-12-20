// ---------------------------------------------------------------------------
// DEMO AUTHENTICATION — for the university presentation only.
// Accounts and passwords live in src/data/demoAccounts.json. Real systems
// check passwords on a server and never ship them in frontend code.
// ---------------------------------------------------------------------------
import demo from '../data/demoAccounts.json'
import { DEMO_DELAY_MS } from './config'

const ROLE_NAMES = { patient: 'Patient', doctor: 'Doctor', admin: 'Admin' }
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** Checks the form and returns a message, or '' when it is fine. */
export function validateLogin(email, password) {
  if (!email.trim()) return 'Enter your email address.'
  if (!EMAIL_PATTERN.test(email.trim())) return 'Enter a valid email address, for example ali.raza@medipredict.pk.'
  if (!password) return 'Enter your password.'
  if (password.length < 6) return 'Passwords are at least 6 characters long.'
  return ''
}

/**
 * Signs in with a demo account. Resolves with the account (without its password)
 * or rejects with a message that can be shown to the user.
 */
export async function login(role, email, password) {
  const problem = validateLogin(email, password)
  if (problem) throw new Error(problem)
  await wait(DEMO_DELAY_MS)

  const account = demo.accounts.find((a) => a.email.toLowerCase() === email.trim().toLowerCase())
  if (!account || account.password !== password) {
    throw new Error('Incorrect email or password. Use one of the demo accounts shown under the form.')
  }
  if (account.role !== role) {
    throw new Error(`This is a ${ROLE_NAMES[account.role]} account. Select “${ROLE_NAMES[account.role]}” above to sign in.`)
  }
  // eslint-disable-next-line no-unused-vars
  const { password: _hidden, ...safe } = account
  return safe
}

/** Demo accounts for the sign-in page (shown so examiners can try each portal). */
export const DEMO_ACCOUNTS = demo.accounts.map(({ role, email, password }) => ({ role, label: ROLE_NAMES[role], email, password }))
