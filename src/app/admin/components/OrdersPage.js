import React, { useState, useEffect } from 'react';
import { Search, Filter, Eye, Trash2, ChevronDown, ChevronUp, MapPin, Package, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';

const ORDERS_PER_PAGE = 10;

function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // State to track which order is currently being updated via API
  const [updatingStatusId, setUpdatingStatusId] = useState(null);

  // --- LIVE API FETCH FOR ORDERS ---
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setIsLoading(true);

        const response = await fetch(`/api/zelvido/orders?page=${page}&limit=${ORDERS_PER_PAGE}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          }
        });

        const json = await response.json();

        if (response.ok && json.success) {
          setOrders(json.data.data || []);
          setTotalPages(json.data.meta?.totalPages || 1);
        } else {
          console.error("Failed to fetch orders:", json.message);
        }
      } catch (error) {
        console.error("Error loading live orders:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();
  }, [page]);

  // --- LIVE API CALL TO UPDATE STATUS ---
  const updateOrderStatus = async (orderId, newStatus) => {
    setUpdatingStatusId(orderId); // Start loading spinner
    
    try {
      const response = await fetch(`/api/zelvido/orders/${orderId}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          // 'Authorization': `Bearer ${localStorage.getItem('token')}` // Uncomment if needed
        },
        body: JSON.stringify({ status: newStatus }),
      });
      
      const data = await response.json();
      
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update");
      }

      // Update the state locally so the UI reflects the change immediately
      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.id === orderId ? { ...order, status: newStatus } : order
        )
      );
    } catch (error) {
      console.error("Error updating order status:", error);
      alert("Failed to update status. Please try again.");
    } finally {
      setUpdatingStatusId(null); // Stop loading spinner
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const toggleRow = (orderId) => {
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
    } else {
      setExpandedOrderId(orderId);
    }
  };

  // Helper function for dynamic badge colors
  const getStatusStyles = (status) => {
    switch (status) {
      case 'CONFIRMED': return 'text-blue-700 bg-blue-50 border-blue-200';
      case 'SHIPPED': return 'text-indigo-700 bg-indigo-50 border-indigo-200';
      case 'DELIVERED': return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'CANCELLED': return 'text-red-700 bg-red-50 border-red-200';
      case 'PAID': return 'text-green-700 bg-green-50 border-green-200';
      default: return 'text-yellow-700 bg-yellow-50 border-yellow-200'; // PENDING
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 font-sans text-gray-800">
      
      {/* Page Header Area */}
      <div className="mb-6">
        <p className="text-sm text-gray-500 mb-1">
          Dashboard <span className="mx-1">&gt;</span> <span className="font-semibold text-gray-900">Orders</span>
        </p>
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">All Orders</h1>
      </div>

      {/* Main Content Card */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        
        {/* Top Controls: Search and Filter */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="relative w-96">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input type="text" placeholder="Search orders..." className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
          </div>
          <div className="flex items-center space-x-3">
            <Filter className="h-5 w-5 text-gray-400" />
            <select className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 border focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md bg-white">
              <option>All Statuses</option>
              <option>Pending</option>
              <option>Confirmed</option>
              <option>Shipped</option>
              <option>Delivered</option>
              <option>Cancelled</option>
            </select>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-white">
              <tr>
                <th scope="col" className="w-12 px-6 py-4"></th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider w-1/4">ORDER ID</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider w-1/4">CUSTOMER</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider w-1/6">DATE</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider w-1/6">TOTAL</th>
                <th scope="col" className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider w-1/6">ACTIONS</th>
              </tr>
            </thead>
            
            <tbody className="bg-white divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center">
                    <Loader2 className="h-8 w-8 animate-spin text-gray-400 mx-auto mb-2" />
                    <span className="text-sm text-gray-500">Loading live orders...</span>
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-sm text-gray-500">
                    No orders found.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <React.Fragment key={order.id}>
                    {/* Main Row */}
                    <tr 
                      className={`hover:bg-gray-50 transition-colors cursor-pointer ${expandedOrderId === order.id ? 'bg-blue-50/30' : ''}`}
                      onClick={() => toggleRow(order.id)}
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-gray-400">
                        {expandedOrderId === order.id ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-10 w-10 flex-shrink-0 bg-gray-50 border border-gray-200 rounded-md flex items-center justify-center text-gray-400">
                            <span className="text-xs font-semibold">#{order.id}</span>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-semibold text-gray-900">{order.merchantOrderId}</div>
                            
                            {/* STATUS DROPDOWN BADGE */}
                            <div className="mt-1 flex items-center">
                              {updatingStatusId === order.id ? (
                                <Loader2 className="h-3 w-3 animate-spin text-gray-400 mr-2" />
                              ) : null}
                              <select
                                value={order.status}
                                onClick={(e) => e.stopPropagation()} // Prevent row expansion when clicking select
                                onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                                disabled={updatingStatusId === order.id}
                                className={`text-[11px] font-bold px-2 py-0.5 rounded-full border cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-1 transition-colors appearance-none pr-4 relative ${getStatusStyles(order.status)} ${updatingStatusId === order.id ? 'opacity-50 cursor-not-allowed' : ''}`}
                                style={{
                                  // Adds a tiny custom dropdown arrow to the badge
                                  backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`,
                                  backgroundRepeat: 'no-repeat',
                                  backgroundPosition: 'right 4px center',
                                  backgroundSize: '10px'
                                }}
                              >
                                <option value="PENDING">PENDING</option>
                                <option value="CONFIRMED">CONFIRMED</option>
                                <option value="SHIPPED">SHIPPED</option>
                                <option value="DELIVERED">DELIVERED</option>
                                <option value="CANCELLED">CANCELLED</option>
                              </select>
                            </div>

                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{order.customer?.name || "Unknown"}</div>
                        <div className="text-sm text-gray-500">{order.customer?.email || "No email"}</div>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-bold text-gray-900">₹{order.total}</span>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-4" onClick={(e) => e.stopPropagation()}>
                          <button className="text-gray-400 hover:text-blue-600 transition-colors" title="View Order">
                            <Eye className="h-4 w-4" />
                          </button>
                          <button className="text-gray-400 hover:text-red-600 transition-colors" title="Delete Order">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* Expanded Details Row */}
                    {expandedOrderId === order.id && (
                      <tr className="bg-slate-50 border-b border-gray-200">
                        <td colSpan="6" className="px-8 py-6">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            
                            {/* Address Section */}
                            <div>
                              <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center">
                                <MapPin className="h-4 w-4 mr-2 text-gray-500" />
                                Shipping Address
                              </h3>
                              <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm text-sm text-gray-600 space-y-1">
                                <p className="font-semibold text-gray-900">{order.customer?.name} <span className="font-normal text-gray-500 ml-2">({order.customer?.phone})</span></p>
                                <p>{order.address?.line1}</p>
                                {order.address?.line2 && <p>{order.address.line2}</p>}
                                <p>{order.address?.city}, {order.address?.state}</p>
                                <p>PIN: {order.address?.pincode}</p>
                              </div>
                            </div>

                            {/* Products Section */}
                            <div>
                              <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center">
                                <Package className="h-4 w-4 mr-2 text-gray-500" />
                                Order Items
                              </h3>
                              <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                                {order.items && order.items.length > 0 ? (
                                  <ul className="divide-y divide-gray-100">
                                    {order.items.map((item) => (
                                      <li key={item.id} className="p-4 flex items-center">
                                        <div className="h-12 w-12 flex-shrink-0 bg-gray-100 rounded-md border border-gray-200 overflow-hidden">
                                          <img src={item.product?.image || '/placeholder.png'} alt={item.product?.name || 'Product'} className="h-full w-full object-cover" />
                                        </div>
                                        <div className="ml-4 flex-1">
                                          <p className="text-sm font-semibold text-gray-900">{item.product?.name}</p>
                                          <p className="text-xs text-gray-500 flex items-center mt-0.5">
                                            Size: {item.size || 'N/A'} <span className="mx-2">•</span> 
                                            Color: {item.color || 'N/A'}
                                          </p>
                                        </div>
                                        <div className="text-right">
                                          <p className="text-sm font-semibold text-gray-900">₹{item.price}</p>
                                          <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                                        </div>
                                      </li>
                                    ))}
                                  </ul>
                                ) : (
                                  <div className="p-4 text-sm text-gray-500 text-center">No items found for this order.</div>
                                )}
                              </div>
                            </div>

                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
          <p className="text-xs text-gray-500">Page {page} of {totalPages}</p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1 || isLoading}
              className="p-1.5 rounded border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages || isLoading}
              className="p-1.5 rounded border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrdersPage;