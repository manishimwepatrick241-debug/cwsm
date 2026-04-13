import { useEffect, useState } from "react";
import api from "../services/api";

const initialForm = { ServiceDate: "", PlateNumber: "", PackageNumber: "" };

function ServicePackagePage() {
  const [services, setServices] = useState([]);
  const [cars, setCars] = useState([]);
  const [packages, setPackages] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      setError("");
      const [serviceRes, carRes, packageRes] = await Promise.all([
        api.get("/service-packages"),
        api.get("/cars"),
        api.get("/packages"),
      ]);
      setServices(serviceRes.data);
      setCars(carRes.data);
      setPackages(packageRes.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to load service data");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError("");
      if (editingId) {
        await api.put(`/service-packages/${editingId}`, form);
      } else {
        await api.post("/service-packages", form);
      }
      setForm(initialForm);
      setEditingId(null);
      loadData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to save service package");
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Service Package</h2>
      {error ? <p className="rounded bg-red-100 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      <form onSubmit={handleSubmit} className="grid gap-3 rounded-lg bg-white p-4 shadow md:grid-cols-4">
        <input className="rounded border p-2" type="date" value={form.ServiceDate} onChange={(e) => setForm({ ...form, ServiceDate: e.target.value })} required />
        <select className="rounded border p-2" value={form.PlateNumber} onChange={(e) => setForm({ ...form, PlateNumber: e.target.value })} required>
          <option value="">Select Car</option>
          {cars.map((car) => <option key={car.PlateNumber} value={car.PlateNumber}>{car.PlateNumber}</option>)}
        </select>
        <select className="rounded border p-2" value={form.PackageNumber} onChange={(e) => setForm({ ...form, PackageNumber: e.target.value })} required>
          <option value="">Select Package</option>
          {packages.map((item) => <option key={item.PackageNumber} value={item.PackageNumber}>{item.PackageName}</option>)}
        </select>
        <button className="rounded bg-blue-700 px-4 py-2 text-white">{editingId ? "Update Service" : "Add Service"}</button>
      </form>

      <div className="overflow-x-auto rounded-lg bg-white shadow">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-200 text-left">
            <tr>
              <th className="p-3">No</th><th className="p-3">Date</th><th className="p-3">Plate</th><th className="p-3">Driver</th><th className="p-3">Package</th><th className="p-3">Price</th><th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {services.map((service) => (
              <tr key={service.RecordNumber} className="border-t">
                <td className="p-3">{service.RecordNumber}</td><td className="p-3">{service.ServiceDate?.slice(0, 10)}</td><td className="p-3">{service.PlateNumber}</td><td className="p-3">{service.DriverName}</td><td className="p-3">{service.PackageName}</td><td className="p-3">{service.PackagePrice}</td>
                <td className="space-x-2 p-3">
                  <button onClick={() => { setEditingId(service.RecordNumber); setForm({ ServiceDate: service.ServiceDate?.slice(0, 10), PlateNumber: service.PlateNumber, PackageNumber: service.PackageNumber }); }} className="rounded bg-amber-500 px-3 py-1 text-white">Edit</button>
                  <button
                    onClick={async () => {
                      try {
                        setError("");
                        await api.delete(`/service-packages/${service.RecordNumber}`);
                        loadData();
                      } catch (requestError) {
                        setError(requestError.response?.data?.message || "Failed to delete service package");
                      }
                    }}
                    className="rounded bg-red-600 px-3 py-1 text-white"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ServicePackagePage;
