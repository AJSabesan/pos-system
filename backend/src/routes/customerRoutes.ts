import express from 'express'
import Customer from '../models/Customer'

const router = express.Router()

// Get all customers
router.get('/', async (req, res) => {
    try {
        const customers = await Customer.find()
        res.json(customers)
    } catch (error) {
        res.status(500).json({ message: 'Server error' })
    }
})

// Get one customer
router.get('/:id', async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.id)
        res.json(customer)
    } catch (error) {
        res.status(500).json({ message: 'Server error' })
    }
})

// Create customer
router.post('/', async (req, res) => {
    try {
        const customer = new Customer(req.body)
        await customer.save()
        res.status(201).json(customer)
    } catch (error) {
        res.status(500).json({ message: 'Server error' })
    }
})

// Update customer
router.put('/:id', async (req, res) => {
    try {
        const customer = await Customer.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        )
        res.json(customer)
    } catch (error) {
        res.status(500).json({ message: 'Server error' })
    }
})

// Delete customer
router.delete('/:id', async (req, res) => {
    try {
        await Customer.findByIdAndDelete(req.params.id)
        res.json({ message: 'Customer deleted' })
    } catch (error) {
        res.status(500).json({ message: 'Server error' })
    }
})

export default router