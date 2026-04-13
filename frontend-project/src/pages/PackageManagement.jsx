import { useEffect, useState } from "react";
import api from "../services/api";

const initialForm = {
  PackageName: "",
  PackageDescription: "",
  PackagePrice: "",
};

function PackageManagement() {
  const [packages, setPackages] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const loadPackages = async () => {
    try {
      setError("");
      const response = await api.get("/packages");
      setPackages(response.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to load packages");
    }
  };

  useEffect(() => {
    loadPackages();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setError("");
      if (editingId) {
        await api.put(`/packages/${editingId}`, form);
      } else {
        await api.post("/packages", form);
      }
      setForm(initialForm);
      setEditingId(null);
      loadPackages();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to save package");
    }
  };

  const startEdit = (item) => {
    setEditingId(item.PackageNumber);
    setForm(item);
  };

  const removePackage = async (id) => {
    try {
      setError("");
      await api.delete(`/packages/${id}`);
      loadPackages();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to delete package");
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Package Management</h2>
      {error ? <p className="rounded bg-red-100 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      <form onSubmit={handleSubmit} className="grid gap-3 rounded-lg bg-white p-4 shadow md:grid-cols-3">
        <input className="rounded border p-2" placeholder="Package Name" value={form.PackageName} onChange={(e) => setForm({ ...form, PackageName: e.target.value })} required />
        <input className="rounded border p-2" placeholder="Description" value={form.PackageDescription} onChange={(e) => setForm({ ...form, PackageDescription: e.target.value })} required />
        <input className="rounded border p-2" type="number" placeholder="Price" value={form.PackagePrice} onChange={(e) => setForm({ ...form, PackagePrice: e.target.value })} required />
        <button className="rounded bg-blue-700 px-4 py-2 text-white hover:bg-blue-600">{editingId ? "Update Package" : "Add Package"}</button>
      </form>

      <div className="overflow-x-auto rounded-lg bg-white shadow">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-200 text-left">
            <tr>
              <th className="p-3">No</th><th className="p-3">Name</th><th className="p-3">Description</th><th className="p-3">Price (RWF)</th><th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {packages.map((item) => (
              <tr key={item.PackageNumber} className="border-t">
                <td className="p-3">{item.PackageNumber}</td><td className="p-3">{item.PackageName}</td><td className="p-3">{item.PackageDescription}</td><td className="p-3">{item.PackagePrice}</td>
                <td className="space-x-2 p-3">
                  <button onClick={() => startEdit(item)} className="rounded bg-amber-500 px-3 py-1 text-white">Edit</button>
                  <button onClick={() => removePackage(item.PackageNumber)} className="rounded bg-red-600 px-3 py-1 text-white">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PackageManagement;
