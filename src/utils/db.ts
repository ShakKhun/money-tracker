import { openDB } from 'idb';
import type { Category } from '../types/category';
import type { Transaction } from '../types/transaction';

const DB_NAME = 'money-tracker';
const TRANSACTIONS = 'transactions';
const CATEGORIES = 'categories';

export async function initDB() {
  return openDB(DB_NAME, 2, {
    upgrade(db, oldVersion) {
      if (oldVersion < 1) {
        db.createObjectStore(TRANSACTIONS, {
          keyPath: 'id',
          autoIncrement: true,
        });
      }
      if (oldVersion < 2) {
        db.createObjectStore(CATEGORIES, {
          keyPath: 'id',
          autoIncrement: true,
        });
      }
    },
  });
}

// ----- Transactions -----
export async function addTransaction(tx: Omit<Transaction, 'id'>) {
  const db = await initDB();
  await db.add(TRANSACTIONS, tx);
}

export async function getTransactions(): Promise<Transaction[]> {
  const db = await initDB();
  return await db.getAll(TRANSACTIONS);
}

export async function deleteTransaction(id: number) {
  const db = await initDB();
  await db.delete(TRANSACTIONS, id);
}

// ----- Categories -----
export async function addCategory(cat: Omit<Category, 'id'>) {
  const db = await initDB();
  await db.add(CATEGORIES, cat);
}

export async function getCategories(): Promise<Category[]> {
  const db = await initDB();
  return await db.getAll(CATEGORIES);
}

export async function deleteCategory(id: number) {
  const db = await initDB();
  await db.delete(CATEGORIES, id);

  // Optional: also delete transactions linked to that category
  // const txs = await getTransactions();
  // txs.filter(tx => tx.categoryId === id).forEach(tx => deleteTransaction(tx.id));
}

// ----- Debug dump -----
export async function getAllStoresData() {
  const db = await initDB();
  const data: Record<string, any[]> = {};
  for (const storeName of db.objectStoreNames) {
    data[storeName] = await db.getAll(storeName);
  }
  return data;
}
