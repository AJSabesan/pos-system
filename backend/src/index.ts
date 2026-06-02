import express from 'express'
import session from 'express-session'
import cors from 'cors'
import dotenv from 'dotenv'
import connectDB from './config/db'
import customerRoutes from './routes/customerRoutes'
import itemRoutes from './routes/itemRoutes'
import invoiceRoutes from './routes/invoiceRoutes'

dotenv.config()
connectDB()

const app = express()
const PORT = process.env.PORT || 5000

app.use(express.json())
app.use(cors({
    origin: 'http://localhost',
    credentials: true
}))
app.use(session({
    secret: process.env.SESSION_SECRET || 'secret',
    resave: false,
    saveUninitialized: false
}))

app.use('/customers', customerRoutes)
app.use('/items', itemRoutes)
app.use('/invoices', invoiceRoutes)

app.get('/', (req, res) => {
    res.send('POS API is running ...')
})

app.listen(PORT, () => {
    console.log(`Server is running on ${PORT}`)
})