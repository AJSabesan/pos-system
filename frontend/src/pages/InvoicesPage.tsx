import { useEffect, useState } from 'react'
import axios from 'axios'
import { FilePlus, Pencil, Trash2, FileText, Plus, X, User, Calendar, MessageSquare, AlertCircle } from 'lucide-react'

const InvoicesPage = () => {
    const [invoices, setInvoices] = useState<any[]>([])
    const [customers, setCustomers] = useState<any[]>([])
    const [items, setItems] = useState<any[]>([])
    const [showModal, setShowModal] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [editId, setEditId] = useState<string | null>(null)

    const [formData, setFormData] = useState({
        customerId: '',
        invoiceDate: '',
        comments: '',
        lineItems: [] as any[]
    })

    const fetchInvoices = () => {
        axios.get('/api/invoices')
            .then(res => setInvoices(res.data))
            .catch(err => console.log(err))
    }

    const fetchCustomers = () => {
        axios.get('/api/customers')
            .then(res => setCustomers(res.data))
            .catch(err => console.log(err))
    }

    const fetchItems = () => {
        axios.get('/api/items')
            .then(res => setItems(res.data))
            .catch(err => console.log(err))
    }

    useEffect(() => {
        fetchInvoices()
        fetchCustomers()
        fetchItems()
    }, [])

    // add a new empty line item row
    const addLineItem = () => {
        setFormData({
            ...formData,
            lineItems: [
                ...formData.lineItems,
                { itemId: '', description: '', quantity: 1, rate: 0, amount: 0 }
            ]
        })
    }

    // remove a line item by index
    const removeLineItem = (index: number) => {
        const updated = formData.lineItems.filter((_, i) => i !== index)
        setFormData({ ...formData, lineItems: updated })
    }

    // when user selects an item from dropdown
    // auto fill rate from item table
    const handleItemChange = (index: number, itemId: string) => {
        const selectedItem = items.find((item: any) => item._id === itemId)
        const updated = formData.lineItems.map((line, i) => {
            if (i === index) {
                return {
                    ...line,
                    itemId,
                    description: (selectedItem as any)?.description || '',
                    rate: (selectedItem as any)?.unitPrice || 0,
                    amount: line.quantity * ((selectedItem as any)?.unitPrice || 0)
                }
            }
            return line
        })
        setFormData({ ...formData, lineItems: updated })
    }

    // when user changes quantity — recalculate amount
    const handleQuantityChange = (index: number, quantity: number) => {
        const updated = formData.lineItems.map((line, i) => {
            if (i === index) {
                return { ...line, quantity, amount: quantity * line.rate }
            }
            return line
        })
        setFormData({ ...formData, lineItems: updated })
    }

    // calculate grand total from all line items
    const grandTotal = formData.lineItems.reduce(
        (total, line) => total + line.amount, 0
    )

    // handles both create and update
    const handleSubmit = () => {
        setError(null)
        const payload = { ...formData, grandTotal }
        if (editId) {
            axios.put(`/api/invoices/${editId}`, payload)
                .then(() => { fetchInvoices(); handleCloseModal() })
                .catch(err => {
                    setError(err.response?.data?.message || 'Something went wrong')
                })
        } else {
            axios.post('/api/invoices', payload)
                .then(() => { fetchInvoices(); handleCloseModal() })
                .catch(err => {
                    setError(err.response?.data?.message || 'Something went wrong')
                })
        }
    }

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure?')) {
            axios.delete(`/api/invoices/${id}`)
                .then(() => fetchInvoices())
                .catch(err => console.log(err))
        }
    }

    // fill form with existing invoice data for editing
    const handleEdit = (invoice: any) => {
        setFormData({
            customerId: invoice.customerId._id,
            invoiceDate: invoice.invoiceDate.substring(0, 10),
            comments: invoice.comments || '',
            lineItems: invoice.lineItems
        })
        setEditId(invoice._id)
        setShowModal(true)
    }

    const handleCloseModal = () => {
        setShowModal(false)
        setEditId(null)
        setError(null)
        setFormData({ customerId: '', invoiceDate: '', comments: '', lineItems: [] })
    }

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">

            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                    <div className="bg-purple-100 p-2 rounded-lg">
                        <FileText className="text-purple-600" size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Invoices</h1>
                        <p className="text-sm text-gray-500">{invoices.length} total invoices</p>
                    </div>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
                >
                    <FilePlus size={18} />
                    Add Invoice
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full">
                    <thead>
                        <tr className="bg-gray-50 border-b border-gray-200">
                            <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Invoice No</th>
                            <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Customer</th>
                            <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Date</th>
                            <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Grand Total</th>
                            <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {invoices.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="text-center py-12 text-gray-400">
                                    <FileText size={40} className="mx-auto mb-2 opacity-30" />
                                    <p>No invoices yet</p>
                                </td>
                            </tr>
                        ) : (
                            invoices.map((invoice: any) => (
                                <tr key={invoice._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <span className="bg-purple-50 text-purple-700 px-2 py-1 rounded-lg text-sm font-medium">
                                            {invoice.invoiceNumber}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-purple-100 text-purple-600 rounded-full w-8 h-8 flex items-center justify-center font-semibold text-sm">
                                                {invoice.customerId?.name?.charAt(0).toUpperCase()}
                                            </div>
                                            <span className="font-medium text-gray-800">{invoice.customerId?.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600">{invoice.invoiceDate?.substring(0, 10)}</td>
                                    <td className="px-6 py-4">
                                        <span className="bg-green-50 text-green-700 px-2 py-1 rounded-lg text-sm font-medium">
                                            Rs. {invoice.grandTotal}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleEdit(invoice)}
                                                className="flex items-center gap-1 bg-amber-50 text-amber-600 px-3 py-1.5 rounded-lg hover:bg-amber-100 transition-colors text-sm font-medium"
                                            >
                                                <Pencil size={14} />
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(invoice._id)}
                                                className="flex items-center gap-1 bg-red-50 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
                                            >
                                                <Trash2 size={14} />
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* modal form */}
            {showModal && (
                <div className="fixed inset-0 flex items-center justify-center z-50" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden max-h-[90vh] flex flex-col">

                        {/* modal header */}
                        <div className="bg-gradient-to-r from-purple-600 to-purple-500 px-6 py-5">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="bg-white bg-opacity-20 p-2 rounded-lg">
                                        <FilePlus className="text-white" size={20} />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-white">
                                            {editId ? 'Edit Invoice' : 'New Invoice'}
                                        </h2>
                                        <p className="text-purple-100 text-sm">
                                            {editId ? 'Update invoice details' : 'Fill in the invoice details'}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={handleCloseModal}
                                    className="text-white hover:bg-white hover:bg-opacity-20 p-1.5 rounded-lg transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        {/* modal body */}
                        <div className="p-6 overflow-y-auto flex-1">

                            {/* error message */}
                            {error && (
                                <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm mb-4">
                                    <AlertCircle size={16} className="shrink-0" />
                                    {error}
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4 mb-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Customer</label>
                                    <div className="relative">
                                        <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <select
                                            value={formData.customerId}
                                            onChange={e => setFormData({ ...formData, customerId: e.target.value })}
                                            className="w-full border border-gray-200 pl-9 pr-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 appearance-none"
                                        >
                                            <option value="">Select Customer</option>
                                            {customers.map((customer: any) => (
                                                <option key={customer._id} value={customer._id}>
                                                    {customer.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Invoice Date</label>
                                    <div className="relative">
                                        <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input
                                            type="date"
                                            value={formData.invoiceDate}
                                            onChange={e => setFormData({ ...formData, invoiceDate: e.target.value })}
                                            className="w-full border border-gray-200 pl-9 pr-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Comments</label>
                                <div className="relative">
                                    <MessageSquare size={16} className="absolute left-3 top-3 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Enter comments (optional)"
                                        value={formData.comments}
                                        onChange={e => setFormData({ ...formData, comments: e.target.value })}
                                        className="w-full border border-gray-200 pl-9 pr-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50"
                                    />
                                </div>
                            </div>

                            {/* line items section */}
                            <div className="bg-gray-50 rounded-xl p-4 mb-4">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="font-semibold text-gray-700">Line Items</h3>
                                    <button
                                        onClick={addLineItem}
                                        className="flex items-center gap-1 bg-purple-600 text-white px-3 py-1.5 rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium"
                                    >
                                        <Plus size={14} />
                                        Add Line Item
                                    </button>
                                </div>

                                {formData.lineItems.length === 0 ? (
                                    <div className="text-center py-8 text-gray-400">
                                        <FileText size={32} className="mx-auto mb-2 opacity-30" />
                                        <p className="text-sm">No line items yet — click Add Line Item</p>
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full">
                                            <thead>
                                                <tr className="text-left text-xs font-semibold text-gray-500 uppercase border-b border-gray-200">
                                                    <th className="pb-3 pr-3">No</th>
                                                    <th className="pb-3 pr-3">Item</th>
                                                    <th className="pb-3 pr-3">Description</th>
                                                    <th className="pb-3 pr-3">Qty</th>
                                                    <th className="pb-3 pr-3">Rate</th>
                                                    <th className="pb-3 pr-3">Amount</th>
                                                    <th className="pb-3"></th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-200">
                                                {formData.lineItems.map((line, index) => (
                                                    <tr key={index}>
                                                        <td className="py-3 pr-3 text-gray-500 text-sm">{index + 1}</td>
                                                        <td className="py-3 pr-3">
                                                            {/* item dropdown */}
                                                            <select
                                                                value={line.itemId}
                                                                onChange={e => handleItemChange(index, e.target.value)}
                                                                className="border border-gray-200 p-1.5 rounded-lg text-sm w-36 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                                                            >
                                                                <option value="">Select Item</option>
                                                                {items.map((item: any) => (
                                                                    <option key={item._id} value={item._id}>
                                                                        {item.name}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </td>
                                                        <td className="py-3 pr-3 text-gray-600 text-sm">{line.description}</td>
                                                        <td className="py-3 pr-3">
                                                            <input
                                                                type="number"
                                                                value={line.quantity}
                                                                onChange={e => handleQuantityChange(index, Number(e.target.value))}
                                                                className="border border-gray-200 p-1.5 rounded-lg text-sm w-16 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                                                            />
                                                        </td>
                                                        <td className="py-3 pr-3 text-gray-600 text-sm">Rs. {line.rate}</td>
                                                        <td className="py-3 pr-3">
                                                            <span className="bg-green-50 text-green-700 px-2 py-1 rounded-lg text-sm font-medium">
                                                                Rs. {line.amount}
                                                            </span>
                                                        </td>
                                                        <td className="py-3">
                                                            <button
                                                                onClick={() => removeLineItem(index)}
                                                                className="text-red-400 hover:text-red-600 transition-colors p-1 hover:bg-red-50 rounded-lg"
                                                            >
                                                                <X size={16} />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>

                            {/* grand total */}
                            <div className="flex justify-end">
                                <div className="bg-purple-50 border border-purple-200 rounded-xl px-6 py-3 flex items-center gap-3">
                                    <span className="text-gray-600 text-sm font-medium">Grand Total:</span>
                                    <span className="text-2xl font-bold text-purple-700">Rs. {grandTotal}</span>
                                </div>
                            </div>

                        </div>

                        {/* modal footer */}
                        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
                            <button
                                onClick={handleCloseModal}
                                className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 transition-colors font-medium"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSubmit}
                                className="px-5 py-2.5 rounded-xl bg-purple-600 text-white hover:bg-purple-700 transition-colors font-medium flex items-center gap-2"
                            >
                                <FilePlus size={16} />
                                {editId ? 'Update Invoice' : 'Save Invoice'}
                            </button>
                        </div>

                    </div>
                </div>
            )}
        </div>
    )
}

export default InvoicesPage