import { useEffect, useState } from "react";
import api from "../services/api";

function ReportsPage() {
  const [report, setReport] = useState({
    totalCarsServiced: 0,
    totalPayments: 0,
    dailyServices: [],
  });

  useEffect(() => {
    const loadReport = async () => {
      const response = await api.get("/reports/summary");
      setReport(response.data);
    };
    loadReport();
  }, []);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Reports</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg bg-white p-5 shadow">
          <p className="text-sm text-slate-500">Total Cars Serviced</p>
          <p className="mt-2 text-3xl font-bold text-blue-700">{report.totalCarsServiced}</p>
        </div>
        <div className="rounded-lg bg-white p-5 shadow">
          <p className="text-sm text-slate-500">Total Payments (RWF)</p>
          <p className="mt-2 text-3xl font-bold text-emerald-700">{report.totalPayments}</p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg bg-white shadow">
        <div className="border-b p-4 font-semibold text-slate-700">Daily Services</div>
        <table className="min-w-full text-sm">
          <thead className="bg-slate-200 text-left">
            <tr><th className="p-3">Date</th><th className="p-3">Number of Services</th></tr>
          </thead>
          <tbody>
            {report.dailyServices.map((row, index) => (
              <tr key={`${row.ServiceDate}-${index}`} className="border-t">
                <td className="p-3">{row.ServiceDate?.slice(0, 10)}</td>
                <td className="p-3">{row.servicesCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ReportsPage;
