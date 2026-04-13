import { useEffect, useState } from "react";
import api from "../services/api";

const initialForm = { AmountPaid: "", PaymentDate: "", RecordNumber: "" };

function PaymentPage() {
  const [payments, setPayments] = useState([]);
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      setError("");
      const [paymentRes, serviceRes] = await Promise.all([api.get("/payments"), api.get("/service-packages")]);
      setPayments(paymentRes.data);
      setServices(serviceRes.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to load payment data");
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
        await api.put(`/payments/${editingId}`, form);
      } else {
        await api.post("/payments", form);
      }
      setForm(initialForm);
      setEditingId(null);
      loadData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to save payment");
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Payment Management</h2>
      {error ? <p className="rounded bg-red-100 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      <form onSubmit={handleSubmit} className="grid gap-3 rounded-lg bg-white p-4 shadow md:grid-cols-4">
        <input className="rounded border p-2" type="number" placeholder="Amount Paid" value={form.AmountPaid} onChange={(e) => setForm({ ...form, AmountPaid: e.target.value })} required />
        <input className="rounded border p-2" type="date" value={form.PaymentDate} onChange={(e) => setForm({ ...form, PaymentDate: e.target.value })} required />
        <select className="rounded border p-2" value={form.RecordNumber} onChange={(e) => setForm({ ...form, RecordNumber: e.target.value })} required>
          <option value="">Select Service Record</option>
          {services.map((service) => <option key={service.RecordNumber} value={service.RecordNumber}>#{service.RecordNumber} - {service.PlateNumber}</option>)}
        </select>
        <button className="rounded bg-blue-700 px-4 py-2 text-white">{editingId ? "Update Payment" : "Add Payment"}</button>
      </form>

      <div className="overflow-x-auto rounded-lg bg-white shadow">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-200 text-left">
            <tr>
              <th className="p-3">No</th><th className="p-3">Amount</th><th className="p-3">Date</th><th className="p-3">Record</th><th className="p-3">Plate</th><th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment) => (
              <tr key={payment.PaymentNumber} className="border-t">
                <td className="p-3">{payment.PaymentNumber}</td><td className="p-3">{payment.AmountPaid}</td><td className="p-3">{payment.PaymentDate?.slice(0, 10)}</td><td className="p-3">{payment.RecordNumber}</td><td className="p-3">{payment.PlateNumber}</td>
                <td className="space-x-2 p-3">
                  <button onClick={() => { setEditingId(payment.PaymentNumber); setForm({ AmountPaid: payment.AmountPaid, PaymentDate: payment.PaymentDate?.slice(0, 10), RecordNumber: payment.RecordNumber }); }} className="rounded bg-amber-500 px-3 py-1 text-white">Edit</button>
                  <button
                    onClick={async () => {
                      try {
                        setError("");
                        await api.delete(`/payments/${payment.PaymentNumber}`);
                        loadData();
                      } catch (requestError) {
                        setError(requestError.response?.data?.message || "Failed to delete payment");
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

export default PaymentPage;
