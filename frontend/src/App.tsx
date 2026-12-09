import { useState, useEffect } from "react";
import { getProducts, createProduct, updateProduct, deleteProduct, Product, getHealth, getTeamMembers } from "./api";
import ProductForm from "./ProductForm";
import ProductTable from "./ProductTable";
import TeamMembers from "./teamMembers";
import type { TeamMember } from "./api";

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [healthStatus, setHealthStatus] = useState<string | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);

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
        const data = await getHealth();
        setHealthStatus(data.status);
    } catch (e) {
        console.error("Failed to check health:", e);
        setHealthStatus("error");
    }
  }
async function loadTeamMembers() {
    try {
        const data = await getTeamMembers();
        setTeamMembers(data);
    } catch (e) {
        console.error("Failed to load team members:", e);
    }
}
  useEffect(() => {
    loadProducts();
    checkHealth();
    loadTeamMembers();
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

        <TeamMembers members={teamMembers} />
    </div>
);
}
