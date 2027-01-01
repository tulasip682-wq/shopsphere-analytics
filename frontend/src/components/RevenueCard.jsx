import { useEffect, useState } from "react";
import api from "../services/api";
import socket from "../services/socket";

export default function RevenueCard() {
  const [total, setTotal] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const loadRevenue = async () => {
      try {
        const res = await api.get("/analytics/revenue");
        if (isMounted) {
          setTotal(res.data?.total || 0);
        }
      } catch (error) {
        console.error("Error loading revenue:", error);
      }
    };

    loadRevenue();
    socket.on("newOrder", loadRevenue);
    return () => {
      isMounted = false;
      socket.off("newOrder", loadRevenue);
    };
  }, []);

  return <h3>Total Revenue: ₹{total.toLocaleString()}</h3>;
}
