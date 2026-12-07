import dns from 'node:dns'
import mongoose from 'mongoose'

/** Hide the password when logging a connection string */
const redact = (uri: string) => uri.replace(/\/\/([^:/]+):[^@]+@/, '//$1:****@')

const DEFAULT_DB = 'coursepay'

/** Public DNS used when the computer's own DNS can't look up Atlas's SRV record */
const PUBLIC_DNS = ['8.8.8.8', '1.1.1.1']

/** A failed DNS lookup of the mongodb+srv address (e.g. querySrv ECONNREFUSED) */
const isSrvLookupError = (err: unknown) => {
  const e = err as { syscall?: string; message?: string } | null
  return Boolean(e && (e.syscall?.startsWith('query') || /querySrv|queryTxt/.test(e.message ?? '')))
}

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

  // Optional: DNS_SERVERS=8.8.8.8,1.1.1.1 in .env makes every lookup use those servers
  const configured = process.env.DNS_SERVERS?.split(',').map((s) => s.trim()).filter(Boolean)
  if (configured?.length) dns.setServers(configured)

  const connect = () => mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 10_000 })

  try {
    try {
      await connect()
    } catch (err) {
      // Some networks (home routers, ISPs, VPNs, some Windows setups) refuse the SRV
      // lookup that mongodb+srv:// needs. Retry once with public DNS before giving up.
      if (!uri.startsWith('mongodb+srv://') || !isSrvLookupError(err) || configured?.length) throw err
      console.warn(`Your network's DNS couldn't look up the Atlas address; retrying with public DNS (${PUBLIC_DNS.join(', ')})...`)
      dns.setServers(PUBLIC_DNS)
      await connect()
    }
  } catch (err) {
    console.error(`\nCould not connect to MongoDB at ${redact(uri)}`)
    const isAuth =
      typeof err === 'object' && err !== null && 'code' in err && (err.code === 8000 || err.code === 18)
    if (isAuth) {
      console.error('Atlas rejected the username or password. Things to check:')
      for (const h of authHints(uri)) console.error(`  - ${h}`)
    } else if (isSrvLookupError(err)) {
      console.error('The Atlas address could not be looked up, even with public DNS. Things to try:')
      console.error('  - Turn off any VPN, or try another network (e.g. a phone hotspot).')
      console.error('  - Use the long mongodb:// connection string instead of mongodb+srv:// (see README, Troubleshooting).')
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
