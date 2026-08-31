import { useEffect, useState } from "react";

const emptyForm = { name: "", category: "Coffee", price: "", imageUrl: "", available: true };
const categories = ["Coffee", "Tea", "Snack", "Dessert", "Lunch"];

export default function App() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  async function loadItems() {
    const res = await fetch("/api/items");
    setItems(await res.json());
  }

  useEffect(() => {
    loadItems();
  }, []);

  function updateField(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  }

  async function saveItem(event) {
    event.preventDefault();
    setError("");

    const payload = { ...form, price: Number(form.price) };
    const url = editingId ? `/api/items/${editingId}` : "/api/items";
    const method = editingId ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      setError("Fill every field correctly.");
      return;
    }

    setForm(emptyForm);
    setEditingId(null);
    loadItems();
  }

  function editItem(item) {
    setForm({ name: item.name, category: item.category, price: item.price, imageUrl: item.imageUrl, available: item.available });
    setEditingId(item._id);
  }

  async function deleteItem(id) {
    await fetch(`/api/items/${id}`, { method: "DELETE" });
    loadItems();
  }

  return (
    <main className="app">
      <section className="hero">
        <div>
          <p className="kicker">Cafe Menu CRUD</p>
          <h1>Manage today&apos;s counter menu.</h1>
        </div>
        <span>{items.length} items</span>
      </section>

      <section className="panel">
        <form onSubmit={saveItem} className="form">
          <input name="name" value={form.name} onChange={updateField} placeholder="Item name" required />
          <select name="category" value={form.category} onChange={updateField}>
            {categories.map((category) => <option key={category}>{category}</option>)}
          </select>
          <input name="price" value={form.price} onChange={updateField} placeholder="Price" type="number" min="0" required />
          <input name="imageUrl" value={form.imageUrl} onChange={updateField} placeholder="Image link" type="url" required />
          <label className="check"><input name="available" type="checkbox" checked={form.available} onChange={updateField} /> Available</label>
          <button>{editingId ? "Update Item" : "Add Item"}</button>
          {editingId && <button type="button" className="light" onClick={() => { setEditingId(null); setForm(emptyForm); }}>Cancel</button>}
          {error && <p className="error">{error}</p>}
        </form>

        <div className="grid">
          {items.map((item) => (
            <article className="card" key={item._id}>
              <img src={item.imageUrl} alt={item.name} />
              <div>
                <h2>{item.name}</h2>
                <p>{item.category}</p>
              </div>
              <strong>Rs. {item.price}</strong>
              <span className={item.available ? "tag ok" : "tag"}>{item.available ? "Available" : "Hidden"}</span>
              <div className="actions">
                <button onClick={() => editItem(item)}>Edit</button>
                <button onClick={() => deleteItem(item._id)} className="danger">Delete</button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
