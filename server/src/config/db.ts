import mongoose from 'mongoose'

/** Hide the password when logging a connection string */
const redact = (uri: string) => uri.replace(/\/\/([^:/]+):[^@]+@/, '//$1:****@')

const DEFAULT_DB = 'coursepay'

/** Database name from the URI path, e.g. ".../coursepay?x=y" → "coursepay" */
function dbNameIn(uri: string) {
  const m = uri.match(/^mongodb(?:\+srv)?:\/\/[^/]+\/([^?]*)/)
  return m?.[1] ? decodeURIComponent(m[1]) : ''
}

/** Specific hints for an authentication failure, worked out from the URI itself */
function authHints(uri: string) {
  const hints: string[] = []
  const creds = uri.match(/^mongodb(?:\+srv)?:\/\/([^@]*)@/)?.[1] ?? ''
  const [user = '', password = ''] = creds.split(/:(.*)/s)
  if (!password) hints.push('There is no password in MONGODB_URI (expected mongodb+srv://USER:PASSWORD@host/...).')
  if (/[<>]/.test(creds)) {
    hints.push('The < > around <username>/<password> must be removed, e.g. mongodb+srv://bob:secret123@...')
  }
  if (/%(?![0-9A-Fa-f]{2})|[\s#/?[\]]/.test(password)) {
    hints.push(
      'The password contains characters that must be URL-encoded (e.g. @ → %40, # → %23, / → %2F, space → %20), ' +
        'or reset it in Atlas to letters and numbers only.',
    )
  }
  if (user.includes('%40') || user.includes('@')) {
    hints.push('Use the Atlas *database user* name, not the email you log in to Atlas with.')
  }
  hints.push(
    'Use the password of the database user (Atlas > Security > Database Access), not your Atlas account password. ' +
      'If unsure, click "Edit" on the user there, set a new password (letters and numbers only), and update .env.',
    'Check that this database user belongs to the same Atlas project as the cluster in the URI.',
  )
  return hints
}

export async function connectDB(uri: string) {
  mongoose.set('strictQuery', true)

  mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected'))
  mongoose.connection.on('reconnected', () => console.log('MongoDB reconnected'))

  // Without a database name in the URI, MongoDB writes to "test"; default to "coursepay"
  const dbName = dbNameIn(uri) || DEFAULT_DB

  try {
    await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 10_000 })
  } catch (err) {
    console.error(`\nCould not connect to MongoDB at ${redact(uri)}`)
    const isAuth =
      typeof err === 'object' && err !== null && 'code' in err && (err.code === 8000 || err.code === 18)
    if (isAuth) {
      console.error('Atlas rejected the username or password. Things to check:')
      for (const h of authHints(uri)) console.error(`  - ${h}`)
    } else {
      console.error('Check that your IP address is allowed under Atlas > Security > Network Access.')
    }
    console.error('')
    throw err
  }
  const { host, name } = mongoose.connection
  console.log(`MongoDB connected: ${host} / database "${name}"`)
}

export const disconnectDB = () => mongoose.disconnect()
