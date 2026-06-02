import { useEffect, useState } from 'react'
import axios from 'axios'
import { UserPlus, Pencil, Trash2, Users, X, Mail, Phone, MapPin, User, AlertCircle } from 'lucide-react'

const CustomersPage = () => {
    const [customers, setCustomers] = useState<any[]>([])
    const [showModal, setShowModal] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [formData, setFormData] = useState({
        name: '',
        address: '',
        phone: '',
        email: ''
    })
    // null = adding new, has value = editing existing
    const [editId, setEditId] = useState<string | null>(null)

    const fetchCustomers = () => {
        axios.get('/api/customers')
            .then(res => setCustomers(res.data))
            .catch(err => console.log(err))
    }

    useEffect(() => {
        fetchCustomers()
    }, [])

    // handles both create and update
    const handleSubmit = () => {
        setError(null)
        if (editId) {
            axios.put(`/api/customers/${editId}`, formData)
                .then(() => { fetchCustomers(); handleCloseModal() })
                .catch(err => {
                    setError(err.response?.data?.message || 'Something went wrong')
                })
        } else {
            axios.post('/api/customers', formData)
                .then(() => { fetchCustomers(); handleCloseModal() })
                .catch(err => {
                    setError(err.response?.data?.message || 'Something went wrong')
                })
        }
    }

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure?')) {
            axios.delete(`/api/customers/${id}`)
                .then(() => fetchCustomers())
                .catch(err => console.log(err))
        }
    }

    // fill form with existing data for editing
    const handleEdit = (customer: any) => {
        setFormData({
            name: customer.name,
            address: customer.address,
            phone: customer.phone,
            email: customer.email
        })
        setEditId(customer._id)
        setShowModal(true)
    }

    const handleCloseModal = () => {
        setShowModal(false)
        setEditId(null)
        setError(null)
        setFormData({ name: '', address: '', phone: '', email: '' })
    }

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">

            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                    <div className="bg-blue-100 p-2 rounded-lg">
                        <Users className="text-blue-600" size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Customers</h1>
                        <p className="text-sm text-gray-500">{customers.length} total customers</p>
                    </div>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                    <UserPlus size={18} />
                    Add Customer
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full">
                    <thead>
                        <tr className="bg-gray-50 border-b border-gray-200">
                            <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Name</th>
                            <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Address</th>
                            <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Phone</th>
                            <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Email</th>
                            <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {customers.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="text-center py-12 text-gray-400">
                                    <Users size={40} className="mx-auto mb-2 opacity-30" />
                                    <p>No customers yet</p>
                                </td>
                            </tr>
                        ) : (
                            customers.map((customer: any) => (
                                <tr key={customer._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-blue-100 text-blue-600 rounded-full w-8 h-8 flex items-center justify-center font-semibold text-sm">
                                                {customer.name.charAt(0).toUpperCase()}
                                            </div>
                                            <span className="font-medium text-gray-800">{customer.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600">{customer.address}</td>
                                    <td className="px-6 py-4 text-gray-600">{customer.phone}</td>
                                    <td className="px-6 py-4 text-gray-600">{customer.email}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleEdit(customer)}
                                                className="flex items-center gap-1 bg-amber-50 text-amber-600 px-3 py-1.5 rounded-lg hover:bg-amber-100 transition-colors text-sm font-medium"
                                            >
                                                <Pencil size={14} />
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(customer._id)}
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
                        <div className="bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-5">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="bg-white bg-opacity-20 p-2 rounded-lg">
                                        <UserPlus className="text-white" size={20} />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-white">
                                            {editId ? 'Edit Customer' : 'New Customer'}
                                        </h2>
                                        <p className="text-blue-100 text-sm">
                                            {editId ? 'Update customer details' : 'Fill in the customer details'}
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
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                                <div className="relative">
                                    <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Enter full name"
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full border border-gray-200 pl-9 pr-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Address</label>
                                <div className="relative">
                                    <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Enter address"
                                        value={formData.address}
                                        onChange={e => setFormData({ ...formData, address: e.target.value })}
                                        className="w-full border border-gray-200 pl-9 pr-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone Number</label>
                                <div className="relative">
                                    <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Enter phone number"
                                        value={formData.phone}
                                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                        className="w-full border border-gray-200 pl-9 pr-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
                                <div className="relative">
                                    <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Enter email address"
                                        value={formData.email}
                                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                                        className="w-full border border-gray-200 pl-9 pr-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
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
                                className="px-5 py-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-colors font-medium flex items-center gap-2"
                            >
                                <UserPlus size={16} />
                                {editId ? 'Update' : 'Save Customer'}
                            </button>
                        </div>

                    </div>
                </div>
            )}
        </div>
    )
}

export default CustomersPage