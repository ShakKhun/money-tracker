import { useState, useEffect } from 'react';
import {
  addTransaction,
  getTransactions,
  deleteTransaction,
  addCategory,
  getCategories,
  deleteCategory,
  getAllStoresData,
} from './utils/db';
import type { Transaction } from './types/transaction';
import type { Category } from './types/category';

function App() {
  const [amount, setAmount] = useState('');
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [newCategory, setNewCategory] = useState('');
  const [dbDump, setDbDump] = useState<Record<string, any[]>>({});

  useEffect(() => {
    loadCategories();
    loadTransactions();
    loadDbDump();
  }, []);

  async function loadCategories() {
    setCategories(await getCategories());
  }

  async function loadTransactions() {
    setTransactions(await getTransactions());
  }

  async function loadDbDump() {
    setDbDump(await getAllStoresData());
  }

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCategory) return;
    await addCategory({ name: newCategory });
    setNewCategory('');
    loadCategories();
    loadDbDump();
  }

  async function handleAddTransaction(e: React.FormEvent) {
    e.preventDefault();
    if (!amount || !categoryId) return;

    const newTx = {
      amount: parseFloat(amount),
      name,
      note,
      categoryId: parseInt(categoryId, 10),
      date: new Date().toISOString(),
    };

    await addTransaction(newTx);
    setAmount('');
    setName('');
    setNote('');
    setCategoryId('');
    loadTransactions();
    loadDbDump();
  }

  async function handleDeleteTransaction(id: number) {
    await deleteTransaction(id);
    loadTransactions();
    loadDbDump();
  }

  async function handleDeleteCategory(id: number) {
    await deleteCategory(id);
    loadCategories();
    loadDbDump();
  }

  // Helper: resolve category name
  function getCategoryName(id: number) {
    return categories.find((c) => c.id === id)?.name || 'Unknown';
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center p-6">
      {/* <h1 className="text-2xl font-bold mb-6">Money Tracker</h1> */}

      {/* Category Form */}
      <form
        onSubmit={handleAddCategory}
        className="bg-white shadow-md rounded-xl p-4 w-full max-w-md mb-6"
      >
        <h2 className="font-semibold mb-2">Add Category</h2>
        <input
          type="text"
          placeholder="Category name"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          className="w-full border rounded p-2 mb-2"
        />
        <button
          type="submit"
          className="w-full bg-blue-500 text-white rounded p-2 hover:bg-blue-600"
        >
          Add Category
        </button>
      </form>

      {/* Transaction Form */}
      <form
        onSubmit={handleAddTransaction}
        className="bg-white shadow-md rounded-xl p-4 w-full max-w-md mb-6"
      >
        <h2 className="font-semibold mb-2">Add Transaction</h2>
        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full border rounded p-2 mb-2"
        />
        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border rounded p-2 mb-2"
        />
        <input
          type="text"
          placeholder="Note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="w-full border rounded p-2 mb-2"
        />
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="w-full border rounded p-2 mb-2"
        >
          <option value="">Select category</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="w-full bg-green-500 text-white rounded p-2 hover:bg-green-600"
        >
          Add Expense
        </button>
      </form>

      {/* Categories list */}
      <div className="w-full max-w-md space-y-2 mb-6">
        <h2 className="font-semibold">Categories</h2>
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="bg-white shadow rounded-lg p-3 flex justify-between items-center"
          >
            <p>{cat.name}</p>
            <button
              onClick={() => handleDeleteCategory(cat.id)}
              className="text-sm text-gray-500 hover:text-red-600"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* Transactions list */}
      <div className="w-full max-w-md space-y-2 mb-6">
        <h2 className="font-semibold">Transactions</h2>
        {transactions.map((tx) => (
          <div
            key={tx.id}
            className="bg-white shadow rounded-lg p-3 flex justify-between items-center"
          >
            <div>
              <p className="font-medium">{tx.name || 'No name'}</p>
              <p className="font-medium">{tx.note || 'No note'}</p>
              <p className="text-sm text-gray-500">
                {getCategoryName(tx.categoryId)} —{' '}
                {new Date(tx.date).toLocaleString()}
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <div className="font-bold text-red-500">-${tx.amount}</div>
              <button
                onClick={() => handleDeleteTransaction(tx.id)}
                className="text-sm text-gray-500 hover:text-red-600"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Raw DB Dump */}
      <div className="w-full max-w-2xl bg-white shadow rounded-xl p-4">
        <h2 className="text-lg font-bold mb-2">Database Dump</h2>
        <pre className="text-xs bg-gray-50 p-2 rounded overflow-x-auto">
          {JSON.stringify(dbDump, null, 2)}
        </pre>
      </div>
    </div>
  );
}

export default App;
