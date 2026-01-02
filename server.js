import dotenv from 'dotenv'
dotenv.config()
import express from 'express'
import { dbConnection } from './database/dbConnection.js'
import { bootstrap } from './src/modules/bootstrap.js'
import { globalError } from './src/middleware/globalError.js'
import { AppError } from './src/utils/appError.js'
import webhookRouter from './src/modules/webhook/webhook.routes.js'
const app = express()
const port = 3000

app.use('/api/webhooks', webhookRouter)
app.use(express.json())
app.use('/uploads', express.static('uploads'))
bootstrap(app)

app.use('/*splat', (req, res, next) => {
    next(new AppError(`Route not found: ${req.originalUrl}`, 404))
})
app.use(globalError) 
app.listen(port, () => console.log(`Example app listening on port ${port}!`))
