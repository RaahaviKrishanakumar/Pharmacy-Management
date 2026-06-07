import { createContext, useContext, useState, useEffect } from "react";

const InventoryContext = createContext(null);

export function InventoryProvider({ children }) {
  const [items, setItems] = useState([]);
  const [stocks, setStocks] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/im/medicines');
      if (res.ok) {
        const meds = await res.json();
        setItems(meds);
      }
    } catch (err) {
      console.error('inventory fetch error', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/im/inventory/history');
      if (res.ok) {
        const logs = await res.json();
        setHistory(logs);
      }
    } catch (err) {
      console.error('history fetch error', err);
    }
  };

  const fetchStocks = async () => {
    try {
      const res = await fetch('/api/im/stocks');
      if (res.ok) {
        const data = await res.json();
        setStocks(data);
      }
    } catch (err) {
      console.error('stocks fetch error', err);
    }
  };

  const restock = async (id, qty) => {
    try {
      const res = await fetch(`/api/im/medicines/${id}/restock`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qty }),
      });
      if (res.ok) {
        const updated = await res.json();
        setItems(prev => prev.map(i => (i._id === id ? updated : i)));
        fetchHistory();
        return updated;
      }
    } catch (err) {
      console.error('restock error', err);
    }
  };

  const createStock = async (stockData) => {
    try {
      const res = await fetch('/api/im/stocks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(stockData),
      });
      if (res.ok) {
        const newStock = await res.json();
        setStocks(prev => [...prev, newStock]);
        refresh();
        return newStock;
      }
    } catch (err) {
      console.error('createStock error', err);
    }
  };

  const updateStock = async (id, updateData) => {
    try {
      const res = await fetch(`/api/im/stocks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData),
      });
      if (res.ok) {
        const updated = await res.json();
        setStocks(prev => prev.map(s => (s._id === id ? updated : s)));
        refresh();
        return updated;
      }
    } catch (err) {
      console.error('updateStock error', err);
    }
  };

  const deleteStock = async (id) => {
    try {
      const res = await fetch(`/api/im/stocks/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setStocks(prev => prev.filter(s => s._id !== id));
        refresh();
        return true;
      }
    } catch (err) {
      console.error('deleteStock error', err);
    }
  };

  const recordSale = async (soldItems) => {
    try {
      const res = await fetch('/api/im/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: soldItems }),
      });
      if (!res.ok) throw new Error('sale failed');
      const sale = await res.json();
      setItems(prev => prev.map(i => {
        const sold = soldItems.find(si => si.medicine === i._id || si.medicine === i.id);
        if (sold) {
          return { ...i, stock: Math.max(0, i.stock - sold.qty) };
        }
        return i;
      }));
      refresh();
      return sale;
    } catch (err) {
      console.error('recordSale error', err);
      throw err;
    }
  };

  const createMedicine = async (medData) => {
    try {
      const res = await fetch('/api/im/medicines', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(medData),
      });
      if (res.ok) {
        const newMed = await res.json();
        setItems(prev => [...prev, newMed]);
        return newMed;
      }
    } catch (err) {
      console.error('createMedicine error', err);
    }
  };

  const refresh = () => {
    fetchInventory();
    fetchHistory();
    fetchStocks();
  };

  useEffect(() => {
    refresh();
  }, []);

  return (
    <InventoryContext.Provider value={{ items, stocks, history, loading, restock, createStock, updateStock, deleteStock, recordSale, createMedicine, refresh }}>
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventory() {
  const ctx = useContext(InventoryContext);
  if (!ctx) throw new Error('useInventory must be used within InventoryProvider');
  return ctx;
}
