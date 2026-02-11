"use client";

import { useMemo } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { TransactionRecord } from "@/hooks/useTxHistory";

interface TransactionChartProps {
  transactions: TransactionRecord[];
}

export function TransactionChart({ transactions }: TransactionChartProps) {
  // Prepare data for chart - group by hour
  const chartData = useMemo(() => {
    const grouped: Record<string, { hour: string; count: number; gas: number }> = {};

    transactions.forEach((tx) => {
      const date = new Date(tx.timestamp);
      const hour = date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });

      if (!grouped[hour]) {
        grouped[hour] = { hour, count: 0, gas: 0 };
      }

      grouped[hour].count += 1;
      grouped[hour].gas += 0.0005; // Estimate 0.0005 BNB per tx
    });

    return Object.values(grouped).slice(-10); // Last 10 hours
  }, [transactions]);

  if (chartData.length === 0) {
    return (
      <div className="glass rounded-lg p-6 border border-[rgba(0,215,255,0.1)] text-center">
        <div className="text-white/40 text-sm font-mono">
          No transaction data yet. Complete some transactions to see charts.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Transaction Count Chart */}
      <div className="glass rounded-lg p-6 border border-[rgba(0,215,255,0.1)]">
        <h3 className="text-sm font-mono font-semibold text-white/80 mb-4">Transaction Volume</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,255,136,0.1)" />
            <XAxis dataKey="hour" stroke="rgba(255,255,255,0.3)" />
            <YAxis stroke="rgba(255,255,255,0.3)" />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(10,10,10,0.95)",
                border: "1px solid rgba(0,255,136,0.2)",
                borderRadius: "8px",
              }}
              labelStyle={{ color: "#00ff88" }}
            />
            <Bar dataKey="count" fill="#00ff88" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Gas Spent Chart */}
      <div className="glass rounded-lg p-6 border border-[rgba(0,215,255,0.1)]">
        <h3 className="text-sm font-mono font-semibold text-white/80 mb-4">Gas Spent (BNB)</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,215,255,0.1)" />
            <XAxis dataKey="hour" stroke="rgba(255,255,255,0.3)" />
            <YAxis stroke="rgba(255,255,255,0.3)" />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(10,10,10,0.95)",
                border: "1px solid rgba(0,215,255,0.2)",
                borderRadius: "8px",
              }}
              labelStyle={{ color: "#00d4ff" }}
            />
            <Line
              type="monotone"
              dataKey="gas"
              stroke="#00d4ff"
              strokeWidth={2}
              dot={{ fill: "#00d4ff", r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
