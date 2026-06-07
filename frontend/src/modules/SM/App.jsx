import SupplierPurchasePage from './pages/SupplierPurchasePage.jsx';
import Sidebar from './components/Sidebar.jsx';

function App() {
  return (
    <div className="min-h-screen flex bg-green-50">
      <Sidebar />
      <main className="flex-1">
        <header className="bg-white shadow-md">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
            <h1 className="text-2xl font-bold text-green-700">
              Supplier &amp; Purchase Management
            </h1>
            <span className="text-sm text-gray-500">
              Medicine Stock Prediction &amp; Inventory System
            </span>
          </div>
        </header>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
          <SupplierPurchasePage />
        </div>
      </main>
    </div>
  );
}

export default App;

