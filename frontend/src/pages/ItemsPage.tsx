import { useEffect, useState } from 'react'
import axios from 'axios'
import { PackagePlus, Pencil, Trash2, Package, X, Tag, FileText, DollarSign, AlertCircle } from 'lucide-react'

const ItemsPage = () => {
    const [items, setItems] = useState<any[]>([])
    const [showModal, setShowModal] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        unitPrice: ''
    })
    // null = adding new, has value = editing existing
    const [editId, setEditId] = useState<string | null>(null)

    const fetchItems = () => {
        axios.get('/api/items')
            .then(res => setItems(res.data))
            .catch(err => console.log(err))
    }

    useEffect(() => {
        fetchItems()
    }, [])

    // handles both create and update
    const handleSubmit = () => {
        setError(null)
        if (editId) {
            axios.put(`/api/items/${editId}`, formData)
                .then(() => { fetchItems(); handleCloseModal() })
                .catch(err => {
                    setError(err.response?.data?.message || 'Something went wrong')
                })
        } else {
            axios.post('/api/items', formData)
                .then(() => { fetchItems(); handleCloseModal() })
                .catch(err => {
                    setError(err.response?.data?.message || 'Something went wrong')
                })
        }
    }

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure?')) {
            axios.delete(`/api/items/${id}`)
                .then(() => fetchItems())
                .catch(err => console.log(err))
        }
    }

    // fill form with existing data for editing
    const handleEdit = (item: any) => {
        setFormData({
            name: item.name,
            description: item.description,
            unitPrice: item.unitPrice
        })
        setEditId(item._id)
        setShowModal(true)
    }

    const handleCloseModal = () => {
        setShowModal(false)
        setEditId(null)
        setError(null)
        setFormData({ name: '', description: '', unitPrice: '' })
    }

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">

            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                    <div className="bg-green-100 p-2 rounded-lg">
                        <Package className="text-green-600" size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Items</h1>
                        <p className="text-sm text-gray-500">{items.length} total items</p>
                    </div>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                >
                    <PackagePlus size={18} />
                    Add Item
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full">
                    <thead>
                        <tr className="bg-gray-50 border-b border-gray-200">
                            <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Name</th>
                            <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Description</th>
                            <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Unit Price</th>
                            <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {items.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="text-center py-12 text-gray-400">
                                    <Package size={40} className="mx-auto mb-2 opacity-30" />
                                    <p>No items yet</p>
                                </td>
                            </tr>
                        ) : (
                            items.map((item: any) => (
                                <tr key={item._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-green-100 text-green-600 rounded-full w-8 h-8 flex items-center justify-center font-semibold text-sm">
                                                {item.name.charAt(0).toUpperCase()}
                                            </div>
                                            <span className="font-medium text-gray-800">{item.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600">{item.description}</td>
                                    <td className="px-6 py-4">
                                        <span className="bg-green-50 text-green-700 px-2 py-1 rounded-lg text-sm font-medium">
                                            Rs. {item.unitPrice}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleEdit(item)}
                                                className="flex items-center gap-1 bg-amber-50 text-amber-600 px-3 py-1.5 rounded-lg hover:bg-amber-100 transition-colors text-sm font-medium"
                                            >
                                                <Pencil size={14} />
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(item._id)}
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
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">

                        {/* modal header */}
                        <div className="bg-gradient-to-r from-green-600 to-green-500 px-6 py-5">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="bg-white bg-opacity-20 p-2 rounded-lg">
                                        <PackagePlus className="text-white" size={20} />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-white">
                                            {editId ? 'Edit Item' : 'New Item'}
                                        </h2>
                                        <p className="text-green-100 text-sm">
                                            {editId ? 'Update item details' : 'Fill in the item details'}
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
                        <div className="p-6 space-y-4">

                            {/* error message */}
                            {error && (
                                <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm">
                                    <AlertCircle size={16} className="shrink-0" />
                                    {error}
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Item Name</label>
                                <div className="relative">
                                    <Tag size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Enter item name"
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full border border-gray-200 pl-9 pr-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-gray-50"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                                <div className="relative">
                                    <FileText size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Enter description"
                                        value={formData.description}
                                        onChange={e => setFormData({ ...formData, description: e.target.value })}
                                        className="w-full border border-gray-200 pl-9 pr-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-gray-50"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Unit Price</label>
                                <div className="relative">
                                    <DollarSign size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="number"
                                        placeholder="Enter unit price"
                                        value={formData.unitPrice}
                                        onChange={e => setFormData({ ...formData, unitPrice: e.target.value })}
                                        className="w-full border border-gray-200 pl-9 pr-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-gray-50"
                                    />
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
                                className="px-5 py-2.5 rounded-xl bg-green-600 text-white hover:bg-green-700 transition-colors font-medium flex items-center gap-2"
                            >
                                <PackagePlus size={16} />
                                {editId ? 'Update' : 'Save Item'}
                            </button>
                        </div>

                    </div>
                </div>
            )}
        </div>
    )
}

export default ItemsPage