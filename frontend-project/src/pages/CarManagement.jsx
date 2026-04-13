import { useEffect, useState } from "react";
import api from "../services/api";

const initialForm = {
  PlateNumber: "",
  CarType: "",
  CarSize: "",
  DriverName: "",
  PhoneNumber: "",
};

function CarManagement() {
  const [cars, setCars] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const loadCars = async () => {
    try {
      setError("");
      const response = await api.get("/cars");
      setCars(response.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to load cars");
    }
  };

  useEffect(() => {
    loadCars();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setError("");
      if (editingId) {
        await api.put(`/cars/${editingId}`, form);
      } else {
        await api.post("/cars", form);
      }
      setForm(initialForm);
      setEditingId(null);
      loadCars();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to save car");
    }
  };

  const startEdit = (car) => {
    setEditingId(car.PlateNumber);
    setForm(car);
  };

  const removeCar = async (id) => {
    try {
      setError("");
      await api.delete(`/cars/${id}`);
      loadCars();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to delete car");
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Car Management</h2>
      {error ? <p className="rounded bg-red-100 px-3 py-2 text-sm text-red-700">{error}</p> : null}

      <form onSubmit={handleSubmit} className="grid gap-3 rounded-lg bg-white p-4 shadow md:grid-cols-3">
        <input className="rounded border p-2" placeholder="Plate Number" value={form.PlateNumber} onChange={(e) => setForm({ ...form, PlateNumber: e.target.value })} required disabled={!!editingId} />
        <input className="rounded border p-2" placeholder="Car Type" value={form.CarType} onChange={(e) => setForm({ ...form, CarType: e.target.value })} required />
        <input className="rounded border p-2" placeholder="Car Size" value={form.CarSize} onChange={(e) => setForm({ ...form, CarSize: e.target.value })} required />
        <input className="rounded border p-2" placeholder="Driver Name" value={form.DriverName} onChange={(e) => setForm({ ...form, DriverName: e.target.value })} required />
        <input className="rounded border p-2" placeholder="Phone Number" value={form.PhoneNumber} onChange={(e) => setForm({ ...form, PhoneNumber: e.target.value })} required />
        <button className="rounded bg-blue-700 px-4 py-2 text-white hover:bg-blue-600">{editingId ? "Update Car" : "Add Car"}</button>
      </form>

      <div className="overflow-x-auto rounded-lg bg-white shadow">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-200 text-left">
            <tr>
              <th className="p-3">Plate</th><th className="p-3">Type</th><th className="p-3">Size</th><th className="p-3">Driver</th><th className="p-3">Phone</th><th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {cars.map((car) => (
              <tr key={car.PlateNumber} className="border-t">
                <td className="p-3">{car.PlateNumber}</td><td className="p-3">{car.CarType}</td><td className="p-3">{car.CarSize}</td><td className="p-3">{car.DriverName}</td><td className="p-3">{car.PhoneNumber}</td>
                <td className="space-x-2 p-3">
                  <button onClick={() => startEdit(car)} className="rounded bg-amber-500 px-3 py-1 text-white">Edit</button>
                  <button onClick={() => removeCar(car.PlateNumber)} className="rounded bg-red-600 px-3 py-1 text-white">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default CarManagement;
