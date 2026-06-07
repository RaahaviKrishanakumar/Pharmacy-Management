function Sidebar() {
  return (
    <aside className="hidden md:flex md:flex-col w-64 bg-green-700 text-white shadow-lg">
      <div className="px-6 py-5 border-b border-green-600">
        <h2 className="text-xl font-semibold tracking-wide">MedStock</h2>
        <p className="text-xs text-green-100 mt-1">
          Inventory &amp; Purchase Control
        </p>
      </div>
      <nav className="flex-1 px-4 py-4 space-y-2 text-sm">
        <div className="px-3 py-2 rounded-xl bg-green-600 flex items-center justify-between">
          <span className="font-medium">Dashboard</span>
          <span className="text-[10px] bg-green-500 px-2 py-0.5 rounded-full">
            Live
          </span>
        </div>
        <div className="px-3 py-2 rounded-xl hover:bg-green-600 transition flex items-center justify-between">
          <span>Suppliers</span>
        </div>
        <div className="px-3 py-2 rounded-xl hover:bg-green-600 transition flex items-center justify-between">
          <span>Purchases</span>
        </div>
      </nav>
      <div className="px-4 py-4 border-t border-green-600 text-xs text-green-100">
        <p className="font-medium">Today&apos;s Focus</p>
        <p className="mt-1">Maintain healthy stock levels and on-time deliveries.</p>
      </div>
    </aside>
  );
}

export default Sidebar;

