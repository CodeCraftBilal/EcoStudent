'use client'
import { motion } from "framer-motion";
import { BookOpen, Leaf, User } from "lucide-react";

export function SiginSideBar() {
  return <div className="bg-linear-to-br from-green-500 to-blue-500 p-8 lg:p-12 text-white hidden lg:flex flex-col justify-between">
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      {/* Logo */}
      <div className="flex items-center space-x-3 mb-8">
        <Leaf className="w-8 h-8" />
        <span className="text-2xl font-bold">EcoStudent</span>
      </div>

      {/* Welcome Message */}
      <div className="space-y-6">
        <h1 className="text-4xl font-bold leading-tight">
          Welcome Back to Our Learning Community
        </h1>
        <p className="text-green-100 text-lg leading-relaxed">
          Join thousands of students saving money and protecting the planet by exchanging educational resources.
        </p>
      </div>

      {/* Features */}
      <div className="space-y-4 mt-8">
        <div className="flex items-center space-x-3">
          <BookOpen className="w-5 h-5 text-green-200" />
          <span className="text-green-100">Buy & Sell Books</span>
        </div>
        <div className="flex items-center space-x-3">
          <User className="w-5 h-5 text-green-200" />
          <span className="text-green-100">Connect with Local Students</span>
        </div>
        <div className="flex items-center space-x-3">
          <Leaf className="w-5 h-5 text-green-200" />
          <span className="text-green-100">Sustainable Education</span>
        </div>
      </div>
    </motion.div>

    {/* Stats */}

  </div>;
}