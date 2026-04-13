import { useEffect, useState } from "react";
import api from "../services/api";

function Dashboard() {
  const [counts, setCounts] = useState({
    cars: 0,
    packages: 0,
    services: 0,
    payments: 0,
  });

  useEffect(() => {
    const load = async () => {
      const [cars, packages, services, payments] = await Promise.all([
        api.get("/cars"),
        api.get("/packages"),
        api.get("/service-packages"),
        api.get("/payments"),
      ]);

      setCounts({
        cars: cars.data.length,
        packages: packages.data.length,
        services: services.data.length,
        payments: payments.data.length,
      });
    };
    load();
  }, []);

  const cards = [
    { label: "Cars", value: counts.cars },
    { label: "Packages", value: counts.packages },
    { label: "Service Records", value: counts.services },
    { label: "Payments", value: counts.payments },
  ];

  return (
    <div>
      <h2 className="mb-4 text-2xl font-bold text-slate-800">Dashboard</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-lg bg-white p-5 shadow">
            <p className="text-sm text-slate-500">{card.label}</p>
            <p className="mt-2 text-3xl font-bold text-blue-700">{card.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;
