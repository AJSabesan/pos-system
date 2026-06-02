import mongoose from 'mongoose'

const lineItemSchema = new mongoose.Schema({
    lineItemNo: {
        type: Number,
        required: true
    },
    itemId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Item',
        required: true
    },
    description: {
        type: String,
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    rate: {
        type: Number,
        required: true,
        min: 0
    },
    amount: {
        type: Number,
        required: true,
        min: 0
    }
})

const invoiceSchema = new mongoose.Schema({
    invoiceNumber: {
        type: String,
        required: true,
        unique: true
    },
    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Customer',
        required: true
    },
    invoiceDate: {
        type: Date,
        required: true
    },
    comments: {
        type: String,
        trim: true
    },
    lineItems: {
        type: [lineItemSchema],
        validate: {
            validator: (v: any[]) => v.length > 0,
            message: 'Invoice must have at least one line item'
        }
    },
    grandTotal: {
        type: Number,
        required: true,
        min: 0
    }
}, { timestamps: true })

const Invoice = mongoose.model('Invoice', invoiceSchema)

export default Invoice