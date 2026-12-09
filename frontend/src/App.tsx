import { useState, useEffect } from "react";
import { getProducts, createProduct, updateProduct, deleteProduct, Product } from "./api";
import ProductForm from "./ProductForm";
import ProductTable from "./ProductTable";

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [healthStatus, setHealthStatus] = useState<string | null>(null);
  async function loadProducts() {
    try {
      const data = await getProducts();
      setProducts(data);
    } catch (e) {
      console.error("Failed to load products:", e);
    }
  }
  async function checkHealth() {
    try {
      const res = await fetch("http://localhost:3001/api/v1/health");
      const data = await res.json();
      setHealthStatus(data.status);
    } catch (e) {
      console.error("Failed to check health:", e);
      setHealthStatus("error");
    }
  }
  useEffect(() => {
    loadProducts();
    checkHealth();

  }, []);

  async function handleCreate(product: Omit<Product, "id">) {
    await createProduct(product);
    loadProducts();
  }

  async function handleUpdate(id: number, product: Omit<Product, "id">) {
    await updateProduct(id, product);
    setEditingProduct(null);
    loadProducts();
  }

  async function handleDelete(id: number) {
    await deleteProduct(id);
    loadProducts();
  }

  return (
    <div>
      <p>Think different Academy</p>
      <p>Status: {healthStatus?.toUpperCase()}</p>
      </div>
  );
}
