import React from 'react';
import { Bell, Search, UserCircle, Activity } from 'lucide-react';

export default function Navbar() {
  return (
    <header className="h-16 flex items-center justify-between px-8 sticky top-0 z-10 w-full shrink-0 bg-white border-b border-gray-200"
      style={{
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
      }}>
      
      {/* Search */}
      <div className="flex items-center gap-3 bg-gray-50 rounded-xl border border-gray-200 px-4 py-2 w-96 hover:border-green-300 transition-colors">
        <Search className="text-gray-400" size={18} />
        <input 
          type="text" 
          placeholder="Search medicines, batches, invoices..." 
          className="bg-transparent border-none outline-none w-full text-sm text-gray-700 placeholder:text-gray-400"
        />
      </div>

      <div className="flex items-center gap-5">
        {/* Live indicator */}
        <div className="hidden md:flex items-center gap-2 bg-green-50 rounded-lg px-3 py-1.5 border border-green-100">
          <Activity size={14} className="text-green-600" />
          <span className="text-xs font-medium text-green-700">System Online</span>
        </div>

        {/* Notification bell */}
        <button className="relative text-gray-400 hover:text-green-600 transition-colors p-2 rounded-lg hover:bg-gray-50">
          <Bell size={21} />
          <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold ring-2 ring-white">
            3
          </span>
        </button>
        
        {/* User profile */}
        <div className="flex items-center gap-3 border-l border-gray-200 pl-5">
          <div className="text-right">
            <p className="text-sm font-semibold text-gray-800">Admin User</p>
            <p className="text-[11px] text-green-600 font-medium">Manager Role</p>
          </div>
          <div className="w-9 h-9 rounded-full bg-green-50 flex items-center justify-center ring-2 ring-green-200">
            <UserCircle size={28} className="text-green-600" />
          </div>
        </div>
      </div>
    </header>
  );
}
