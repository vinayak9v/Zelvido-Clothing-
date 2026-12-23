import React, { useState, useEffect } from 'react';
import { Search, Filter, Eye, Trash2, CheckCircle2, XCircle, ChevronLeft, ChevronRight } from 'lucide-react';

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [meta, setMeta] = useState(null);
  
  // Pagination State
  const [page, setPage] = useState(1);
  const limit = 10; // Items per page

  // Fetch data from ACTUAL API whenever the 'page' state changes
  useEffect(() => {
    const fetchCustomers = async () => {
      setIsLoading(true);
      
      try {
        // Fetching real data from your backend API
        const response = await fetch(`/api/zelvido/admin/getalluser?page=${page}&limit=${limit}`);
        
        // Checking if the HTTP request was successful (status 200-299)
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();

        // Updating state with real API response
        if (result.success) {
          setCustomers(result.data.data);
          setMeta(result.data.meta);
        } else {
          console.error("API Error: Backend returned success: false");
          setCustomers([]); // Clear old data on error
        }
      } catch (error) {
        console.error("Failed to fetch customers:", error);
        setCustomers([]); // Fallback state if API fails
      } finally {
        setIsLoading(false);
      }
    };

    fetchCustomers();
  }, [page]); // Runs automatically when 'page' changes

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  // Pagination Handlers
  const handlePrevPage = () => {
    if (page > 1) setPage(page - 1);
  };

  const handleNextPage = () => {
    if (meta && page < meta.totalPages) setPage(page + 1);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 font-sans text-gray-800">
      
      {/* Page Header Area */}
      <div className="mb-6 flex justify-between items-end">
        <div>
          <p className="text-sm text-gray-500 mb-1">
            Dashboard <span className="mx-1">&gt;</span> <span className="font-semibold text-gray-900">Customers</span>
          </p>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">All Customers</h1>
        </div>
        
        {/* Total count from meta data */}
        {meta && (
          <p className="text-sm text-gray-500 font-medium">
            Total Customers: <span className="text-gray-900 font-bold">{meta.total}</span>
          </p>
        )}
      </div>

      {/* Main Content Card */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
        
        {/* Top Controls: Search and Filter */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="relative w-96">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search customers by name, email, or phone..."
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition duration-150 ease-in-out"
            />
          </div>

          <div className="flex items-center space-x-3">
            <Filter className="h-5 w-5 text-gray-400" />
            <select className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 border focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md bg-white">
              <option>All Status</option>
              <option>Verified</option>
              <option>Unverified</option>
            </select>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto min-h-[400px]">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-white">
              <tr>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider w-1/4">CUSTOMER</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider w-1/4">CONTACT INFO</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider w-1/6">STATUS</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider w-1/6">JOINED</th>
                <th scope="col" className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider w-1/6">ACTIONS</th>
              </tr>
            </thead>
            
            <tbody className="bg-white divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center justify-center text-gray-500">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-3"></div>
                      Fetching data from server...
                    </div>
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-sm text-gray-500">
                    No customers found on server.
                  </td>
                </tr>
              ) : (
                customers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-gray-50 transition-colors">
                    
                    {/* Customer Info */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0 bg-blue-50 border border-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold uppercase">
                          {customer.name ? customer.name.charAt(0) : 'U'}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-semibold text-gray-900">{customer.name}</div>
                          <div className="text-xs text-gray-500 mt-0.5">ID: #{customer.id}</div>
                        </div>
                      </div>
                    </td>

                    {/* Contact Info */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{customer.email}</div>
                      <div className="text-sm text-gray-500">{customer.phone}</div>
                    </td>

                    {/* Verification Status */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {customer.isVerified === 1 ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                          Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-200">
                          <XCircle className="w-3.5 h-3.5 mr-1" />
                          Unverified
                        </span>
                      )}
                    </td>

                    {/* Joined Date */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(customer.createdAt)}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-4">
                        <button className="text-gray-400 hover:text-blue-600 transition-colors" title="View Customer">
                          <Eye className="h-4 w-4" />
                        </button>
                        <button className="text-gray-400 hover:text-red-600 transition-colors" title="Delete Customer">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Controls */}
        <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-between mt-auto">
          <span className="text-sm text-gray-500">
            {meta ? (
              <>Showing page <span className="font-semibold text-gray-900">{meta.page}</span> of <span className="font-semibold text-gray-900">{meta.totalPages}</span></>
            ) : "Loading data..."}
          </span>
          
          <div className="flex space-x-2">
            <button 
              onClick={handlePrevPage}
              disabled={page === 1 || isLoading}
              className={`inline-flex items-center px-3 py-1.5 border rounded-md text-sm font-medium transition-colors ${
                page === 1 || isLoading
                  ? 'border-gray-200 text-gray-400 bg-gray-50 cursor-not-allowed' 
                  : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-100 hover:text-blue-600'
              }`}
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Previous
            </button>
            
            <button 
              onClick={handleNextPage}
              disabled={!meta || page === meta.totalPages || isLoading}
              className={`inline-flex items-center px-3 py-1.5 border rounded-md text-sm font-medium transition-colors ${
                !meta || page === meta.totalPages || isLoading
                  ? 'border-gray-200 text-gray-400 bg-gray-50 cursor-not-allowed' 
                  : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-100 hover:text-blue-600'
              }`}
            >
              Next
              <ChevronRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Customers;