import { env } from './config/env.js'
import { connectDB, disconnectDB } from './config/db.js'
import { createApp } from './app.js'

async function main() {
  await connectDB(env.MONGODB_URI)
  // Express 5 passes listen errors (e.g. port already in use) to this callback
  const server = createApp().listen(env.PORT, (err?: Error) => {
    if (err) {
      const busy = (err as NodeJS.ErrnoException).code === 'EADDRINUSE'
      console.error(
        busy
          ? `Port ${env.PORT} is already in use. Stop the other server, or set PORT to a different number in .env.`
          : err,
      )
      void disconnectDB().finally(() => process.exit(1))
      return
    }
    console.log(`Course Pay API listening on http://localhost:${env.PORT}/api`)
  })

  const shutdown = (signal: string) => {
    console.log(`${signal} received, shutting down`)
    server.close(() => disconnectDB().then(() => process.exit(0)))
  }
  process.on('SIGINT', () => shutdown('SIGINT'))
  process.on('SIGTERM', () => shutdown('SIGTERM'))
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
