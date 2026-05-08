import { buildApp } from './app.js'

const start = async (): Promise<void> => {
  const { app } = buildApp()
  const port = app.env.PORT

  try {
    await app.listen({ port, host: '0.0.0.0' })
    app.log.info(`API online na porta ${port}`)
  } catch (error) {
    app.log.error(error)
    process.exit(1)
  }
}

start()
