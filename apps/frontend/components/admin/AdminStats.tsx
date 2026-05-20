"use client";
import { Users, Package, ShoppingBag, DollarSign } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuthFetch } from "@/context/useAuthFetch";
import { BACKEND_URL } from "@/lib/constants";

interface StatCardProps {
  title: string;
  value: string | number;
  change: string;
  icon: React.ElementType;
  trend: "up" | "down" | "neutral";
}

const StatCard = ({ title, value, change, icon: Icon, trend }: StatCardProps) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <h3 className="text-2xl font-bold text-gray-900 mt-1">{value}</h3>
      </div>
      <div className="p-3 bg-green-50 rounded-xl">
        <Icon className="w-6 h-6 text-green-600" />
      </div>
    </div>
    <div className="mt-4 flex items-center text-sm">
      <span
        className={`font-medium ${
          trend === "up"
            ? "text-green-600"
            : trend === "down"
            ? "text-red-600"
            : "text-gray-600"
        }`}
      >
        {change}
      </span>
      <span className="text-gray-500 ml-2">from last month</span>
    </div>
  </div>
);

export default function AdminStats() {
  const authFetch = useAuthFetch();
  const [statsData, setStatsData] = useState({
    totalUsers: 0,
    activeListings: 0,
    totalSales: 0,
    totalPurchases: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      if (!authFetch) return;
      try {
        const res = await authFetch(`${BACKEND_URL}/users/admin/stats`);
        if (res.ok) {
          const data = await res.json();
          setStatsData({
            totalUsers: data.totalUsers || 0,
            activeListings: data.activeListings || 0,
            totalSales: data.totalSales || 0,
            totalPurchases: data.totalPurchases || 0,
          });
        }
      } catch (err) {
        console.error("Failed to fetch admin stats:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [authFetch]);

  const stats = [
    {
      title: "Total Users",
      value: loading ? "..." : statsData.totalUsers.toLocaleString(),
      change: "+0%",
      icon: Users,
      trend: "neutral" as const,
    },
    {
      title: "Active Listings",
      value: loading ? "..." : statsData.activeListings.toLocaleString(),
      change: "+0%",
      icon: Package,
      trend: "neutral" as const,
    },
    {
      title: "Total Sales",
      value: loading ? "..." : `Rs ${statsData.totalSales.toLocaleString()}`,
      change: "+0%",
      icon: DollarSign,
      trend: "neutral" as const,
    },
    {
        title: "Total Purchases",
        value: loading ? "..." : statsData.totalPurchases.toLocaleString(),
        change: "0%",
        icon: ShoppingBag,
        trend: "neutral" as const,
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {stats.map((stat) => (
        <StatCard key={stat.title} {...stat} />
      ))}
    </div>
  );
}
