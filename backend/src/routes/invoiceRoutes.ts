import express from 'express'
import Invoice from '../models/Invoice'

const router = express.Router()

// Get all invoices
router.get('/', async (req, res) => {
    try {
        const invoices = await Invoice.find().populate('customerId')
        res.json(invoices)
    } catch (error) {
        res.status(500).json({ message: 'Server error' })
    }
})

// Get one invoice
router.get('/:id', async (req, res) => {
    try {
        const invoice = await Invoice.findById(req.params.id)
            .populate('customerId')
            .populate('lineItems.itemId')
        res.json(invoice)
    } catch (error) {
        res.status(500).json({ message: 'Server error' })
    }
})

// Create invoice
router.post('/', async (req, res) => {
    try {
        // Auto generate invoice number
        const count = await Invoice.countDocuments()
        const invoiceNumber = `INV-${String(count + 1).padStart(4, '0')}`

        // Calculate grand total
        const lineItems = req.body.lineItems.map((item: any, index: number) => ({
            ...item,
            lineItemNo: index + 1,
            amount: item.quantity * item.rate
        }))

        const grandTotal = lineItems.reduce(
            (total: number, item: any) => total + item.amount, 0
        )

        const invoice = new Invoice({
            ...req.body,
            invoiceNumber,
            lineItems,
            grandTotal
        })

        await invoice.save()
        res.status(201).json(invoice)
    } catch (error) {
        res.status(500).json({ message: 'Server error' })
    }
})

// Update invoice
router.put('/:id', async (req, res) => {
    try {
        // Recalculate line items and grand total
        const lineItems = req.body.lineItems.map((item: any, index: number) => ({
            ...item,
            lineItemNo: index + 1,
            amount: item.quantity * item.rate
        }))

        const grandTotal = lineItems.reduce(
            (total: number, item: any) => total + item.amount, 0
        )

        const invoice = await Invoice.findByIdAndUpdate(
            req.params.id,
            { ...req.body, lineItems, grandTotal },
            { new: true }
        )
        res.json(invoice)
    } catch (error) {
        res.status(500).json({ message: 'Server error' })
    }
})

// Delete invoice
router.delete('/:id', async (req, res) => {
    try {
        await Invoice.findByIdAndDelete(req.params.id)
        res.json({ message: 'Invoice deleted' })
    } catch (error) {
        res.status(500).json({ message: 'Server error' })
    }
})

export default router