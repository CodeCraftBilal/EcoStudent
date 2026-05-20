"use client";

import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar
} from "recharts";
import { BACKEND_URL } from "@/lib/constants";
import { authFetch } from "@/lib/authFetch";

const COLORS = ["#10B981", "#3B82F6", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899", "#14B8A6"];

interface AnalyticsData {
  userActivityData: { name: string; users: number; items: number }[];
  categoryData: { name: string; value: number }[];
  salesData: { name: string; sales: number }[];
}

export default function AdminCharts() {
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    userActivityData: [],
    categoryData: [],
    salesData: []
  });

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await authFetch(`${BACKEND_URL}/users/admin/analytics`);
        if (res.ok) {
          const data = await res.json();
          setAnalytics(data);
        }
      } catch (error) {
        console.error("Failed to fetch analytics:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return <div className="text-center py-12 text-gray-500">Loading charts...</div>;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
      {/* Activity Chart */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-900 mb-6">Platform Activity (Last 7 Months)</h3>
        <div className="h-75" style={{ height: "300px" }}>
          {analytics.userActivityData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-gray-500">No data available</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics.userActivityData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="users"
                  stroke="#10B981"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="items"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Category Distribution */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-900 mb-6">Item Categories Ratio</h3>
        <div className="h-75" style={{ height: "300px" }}>
          {analytics.categoryData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-gray-500">No data available</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {analytics.categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Sales Chart */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 lg:col-span-2">
        <h3 className="text-lg font-bold text-gray-900 mb-6">Weekly Revenue (Last 7 Days)</h3>
        <div className="h-75" style={{ height: "300px" }}>
          {analytics.salesData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-gray-500">No data available</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.salesData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="sales" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
