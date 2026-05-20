"use client";

import { Eye, Trash2, CheckCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuthFetch } from "@/context/useAuthFetch";
import { BACKEND_URL } from "@/lib/constants";

interface Report {
  id: number;
  item: string;
  reportedBy: string;
  reason: string;
  date: string;
  status: string;
}

export default function ReportedItemsTable() {
  const authFetch = useAuthFetch();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const fetchReports = async () => {
    if (!authFetch) return;
    setLoading(true);
    try {
      const res = await authFetch(`${BACKEND_URL}/product/admin/reported-items?page=${page}&limit=${limit}`);
      if (res.ok) {
        const data = await res.json();
        setReports(data.data || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
      }
    } catch (err) {
      console.error('Error fetching reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [page, limit, authFetch]);

  const handleAction = async (id: number, action: 'resolve' | 'delete') => {
    if (!authFetch) return;
    if (action === 'resolve') {
      try {
        const res = await authFetch(`${BACKEND_URL}/product/admin/reported-items/${id}/resolve`, { method: 'PATCH' });
        if (res.ok) {
          setReports(reports.map(r => r.id === id ? { ...r, status: 'Resolved' } : r));
        }
      } catch (err) {
        console.error('Resolve failed:', err);
      }
    } else {
      if (confirm('Are you sure you want to delete this report?')) {
        try {
          const res = await authFetch(`${BACKEND_URL}/product/admin/reported-items/${id}`, { method: 'DELETE' });
          if (res.ok) {
            setReports(reports.filter(r => r.id !== id));
            setTotal(total - 1);
          }
        } catch (err) {
          console.error('Delete failed:', err);
        }
      }
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-bold text-gray-900">Reported Listings</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th>
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Reason</th>
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Reported By</th>
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr><td colSpan={6} className="text-center py-8 text-gray-500">Loading reports...</td></tr>
            ) : reports.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-8 text-gray-500">No reports found.</td></tr>
            ) : reports.map((report) => (
              <tr key={report.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {report.item}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600">
                  {report.reason}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {report.reportedBy}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {report.date}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                   <span
                    className={`px-2 py-1 text-xs font-medium rounded-full ${
                      report.status === "Resolved"
                        ? "bg-green-100 text-green-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {report.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex justify-end space-x-2">
                    <button className="text-blue-600 hover:text-blue-900 p-1" title="View Item">
                      <Eye className="w-4 h-4" />
                    </button>
                    {report.status !== 'Resolved' && (
                      <button onClick={() => handleAction(report.id, 'resolve')} className="text-green-600 hover:text-green-900 p-1" title="Resolve">
                        <CheckCircle className="w-4 h-4" />
                      </button>
                    )}
                    <button onClick={() => handleAction(report.id, 'delete')} className="text-red-600 hover:text-red-900 p-1" title="Delete Item">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Pagination Controls */}
      <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-700">Rows per page:</span>
          <select 
            value={limit} 
            onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}
            className="border-gray-300 rounded-md text-sm p-1 outline-none"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
        </div>
        <div className="flex items-center space-x-4">
          <span className="text-sm text-gray-700">
            Showing {reports.length > 0 ? (page - 1) * limit + 1 : 0} to {Math.min(page * limit, total)} of {total}
          </span>
          <div className="flex space-x-2">
            <button 
              onClick={() => setPage(p => Math.max(1, p - 1))} 
              disabled={page === 1}
              className="p-1 rounded-md border border-gray-300 disabled:opacity-50"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setPage(p => Math.min(totalPages, p + 1))} 
              disabled={page === totalPages || totalPages === 0}
              className="p-1 rounded-md border border-gray-300 disabled:opacity-50"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
