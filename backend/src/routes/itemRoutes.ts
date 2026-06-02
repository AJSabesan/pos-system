import express from 'express'
import Item from '../models/Item'

const router = express.Router()

// Get all items
router.get('/', async (req, res) => {
    try {
        const items = await Item.find()
        res.json(items)
    } catch (error) {
        res.status(500).json({ message: 'Server error' })
    }
})

// Get one item
router.get('/:id', async (req, res) => {
    try {
        const item = await Item.findById(req.params.id)
        res.json(item)
    } catch (error) {
        res.status(500).json({ message: 'Server error' })
    }
})

// Create item
router.post('/', async (req, res) => {
    try {
        const item = new Item(req.body)
        await item.save()
        res.status(201).json(item)
    } catch (error) {
        res.status(500).json({ message: 'Server error' })
    }
})

// Update item
router.put('/:id', async (req, res) => {
    try {
        const item = await Item.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        )
        res.json(item)
    } catch (error) {
        res.status(500).json({ message: 'Server error' })
    }
})

// Delete item
router.delete('/:id', async (req, res) => {
    try {
        await Item.findByIdAndDelete(req.params.id)
        res.json({ message: 'Item deleted' })
    } catch (error) {
        res.status(500).json({ message: 'Server error' })
    }
})

export default router