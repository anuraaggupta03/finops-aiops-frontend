import { useEffect, useState } from "react";
import axios from "axios";
import {
  Server,
  ShieldAlert,
  DollarSign,
  Cpu,
  RefreshCw,
  Send,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

const API_BASE = "http://localhost:8000/api";

export default function App() {
  const [dashboard, setDashboard] = useState({});
  const [instances, setInstances] = useState([]);
  const [security, setSecurity] = useState([]);
  const [costs, setCosts] = useState([]);
  const [aiInsights, setAiInsights] = useState("");

  const [prompt, setPrompt] = useState("");

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! I can help optimize your AWS infrastructure and cloud costs.",
    },
  ]);

  const [loading, setLoading] = useState(false);

  const fetchAllData = async () => {
    try {
      setLoading(true);

      const [
        dashboardRes,
        ec2Res,
        securityRes,
        costRes,
        aiRes,
      ] = await Promise.all([
        axios.get(`${API_BASE}/dashboard-summary`),
        axios.get(`${API_BASE}/ec2`),
        axios.get(`${API_BASE}/security`),
        axios.get(`${API_BASE}/costs`),
        axios.get(`${API_BASE}/ai-insights`),
      ]);

      setDashboard(dashboardRes.data);
      setInstances(ec2Res.data.instances || []);
      setSecurity(securityRes.data.findings || []);
      setCosts(costRes.data.top_services || []);
      setAiInsights(aiRes.data.ai_insights || "");
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const sendMessage = async () => {
    if (!prompt.trim()) return;

    const userMessage = {
      role: "user",
      content: prompt,
    };

    setMessages((prev) => [...prev, userMessage]);

    const currentPrompt = prompt;
    setPrompt("");

    try {
      const response = await axios.post(`${API_BASE}/chat`, {
        question: currentPrompt,
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: response.data.answer,
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Unable to connect AI backend.",
        },
      ]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">

      {/* HEADER */}
      <div className="bg-white border-b border-slate-200 px-8 py-6 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-slate-800">
            FinOps + AIOps Dashboard
          </h1>

          <p className="text-slate-500 mt-2">
            Real-time AWS infrastructure monitoring and AI optimization
          </p>
        </div>

        <button
          onClick={fetchAllData}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl flex items-center gap-2"
        >
          <RefreshCw size={18} />
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <div className="p-8">

        {/* KPI */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">

          <Card
            title="Total EC2"
            value={dashboard.total_instances || 0}
            icon={<Server />}
            color="text-blue-600"
          />

          <Card
            title="Running"
            value={dashboard.running_instances || 0}
            icon={<Cpu />}
            color="text-green-600"
          />

          <Card
            title="Weekly Cost"
            value={`$${dashboard.weekly_cost || 0}`}
            icon={<DollarSign />}
            color="text-purple-600"
          />

          <Card
            title="Security Findings"
            value={security.length}
            icon={<ShieldAlert />}
            color="text-red-600"
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">

          {/* LEFT */}
          <div className="xl:col-span-2 space-y-8">

            {/* COST CHART */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="text-2xl font-bold mb-6">
                AWS Cost Distribution
              </h2>

              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={costs}>
                    <XAxis dataKey="service" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="cost" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* EC2 TABLE */}
            <div className="bg-white rounded-2xl p-6 shadow-sm overflow-auto">

              <h2 className="text-2xl font-bold mb-6">
                EC2 Optimization Analytics
              </h2>

              <table className="w-full min-w-[900px]">

                <thead>
                  <tr className="border-b">
                    <th className="text-left py-4">Instance</th>
                    <th className="text-left py-4">Type</th>
                    <th className="text-left py-4">CPU</th>
                    <th className="text-left py-4">Status</th>
                    <th className="text-left py-4">Savings</th>
                    <th className="text-left py-4">Recommendation</th>
                  </tr>
                </thead>

                <tbody>
                  {instances.map((item, index) => (
                    <tr key={index} className="border-b">

                      <td className="py-4">
                        {item.instance_id}
                      </td>

                      <td className="py-4">
                        {item.instance_type}
                      </td>

                      <td className="py-4">
                        {item.cpu_avg}%
                      </td>

                      <td className="py-4">
                        {item.utilization_status}
                      </td>

                      <td className="py-4 text-green-600 font-semibold">
                        {item.monthly_savings}
                      </td>

                      <td className="py-4 text-blue-600">
                        {item.recommendation}
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* SECURITY */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">

              <h2 className="text-2xl font-bold mb-6">
                Security Findings
              </h2>

              <div className="space-y-4">

                {security.map((item, index) => (
                  <div
                    key={index}
                    className="border border-red-200 bg-red-50 rounded-xl p-4"
                  >
                    <div className="text-red-600 font-bold">
                      {item.issue}
                    </div>

                    <div className="mt-2 text-sm">
                      Resource: {item.resource}
                    </div>

                    <div className="mt-1 text-sm">
                      Severity: {item.severity}
                    </div>
                  </div>
                ))}

              </div>
            </div>

          </div>

          {/* RIGHT */}
          <div className="space-y-8">

            {/* AI CHAT */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">

              <h2 className="text-2xl font-bold mb-6">
                AI Cloud Assistant
              </h2>

              <div className="h-[500px] overflow-y-auto space-y-4 mb-6">

                {messages.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex ${
                      msg.role === "user"
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >

                    <div
                      className={`px-4 py-3 rounded-2xl max-w-[85%] ${
                        msg.role === "user"
                          ? "bg-blue-600 text-white"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {msg.content}
                    </div>

                  </div>
                ))}

              </div>

              <div className="flex gap-3">

                <input
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={(e) =>
                    e.key === "Enter" && sendMessage()
                  }
                  placeholder="Ask about AWS optimization..."
                  className="flex-1 border rounded-xl px-4 py-3"
                />

                <button
                  onClick={sendMessage}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-5 rounded-xl"
                >
                  <Send size={18} />
                </button>

              </div>
            </div>

            {/* AI INSIGHTS */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">

              <h2 className="text-2xl font-bold mb-6">
                AI Insights
              </h2>

              <div className="text-slate-700 whitespace-pre-wrap leading-7">
                {aiInsights}
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}

function Card({ title, value, icon, color }) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
      <div className="flex items-center justify-between">
        <div className="text-slate-500 font-medium">
          {title}
        </div>

        <div className={color}>
          {icon}
        </div>
      </div>

      <div className={`text-4xl font-bold mt-5 ${color}`}>
        {value}
      </div>

      <div className="text-green-600 mt-4 text-sm">
        Live AWS Data
      </div>
    </div>
  );
}