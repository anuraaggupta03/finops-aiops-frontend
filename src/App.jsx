import { useEffect, useState } from "react";
import axios from "axios";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

function App() {

  // =====================================================
  // STATES
  // =====================================================

  const [summary, setSummary] = useState({});
  const [ec2Data, setEc2Data] = useState([]);
  const [costData, setCostData] = useState([]);
  const [securityData, setSecurityData] = useState([]);
  const [aiInsights, setAiInsights] = useState("");

  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState([]);

  const [loadingEC2, setLoadingEC2] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);
  const [loadingChat, setLoadingChat] = useState(false);

  const API_BASE = "http://127.0.0.1:8000/api";

  // =====================================================
  // FETCH SUMMARY
  // =====================================================

  const fetchSummary = async () => {

    try {

      const response = await axios.get(
        `${API_BASE}/dashboard-summary`
      );

      setSummary(response.data);

    } catch (error) {

      console.log(error);
    }
  };

  // =====================================================
  // FETCH EC2
  // =====================================================

  const fetchEC2 = async () => {

    try {

      setLoadingEC2(true);

      const response = await axios.get(
        `${API_BASE}/ec2`
      );

      setEc2Data(response.data.instances || []);

    } catch (error) {

      console.log(error);

    } finally {

      setLoadingEC2(false);
    }
  };

  // =====================================================
  // FETCH COSTS
  // =====================================================

  const fetchCosts = async () => {

    try {

      const response = await axios.get(
        `${API_BASE}/costs`
      );

      setCostData(response.data.top_services || []);

    } catch (error) {

      console.log(error);
    }
  };

  // =====================================================
  // FETCH SECURITY
  // =====================================================

  const fetchSecurity = async () => {

    try {

      const response = await axios.get(
        `${API_BASE}/security`
      );

      setSecurityData(response.data.findings || []);

    } catch (error) {

      console.log(error);
    }
  };

  // =====================================================
  // FETCH AI INSIGHTS
  // =====================================================

  const fetchInsights = async () => {

    try {

      setLoadingAI(true);

      const response = await axios.get(
        `${API_BASE}/ai-insights`
      );

      if (response.data.ai_insights) {

        setAiInsights(
          response.data.ai_insights
            .replace(/\\n/g, "\n")
            .replace(/\*/g, "")
        );
      }

    } catch (error) {

      console.log(error);

      setAiInsights(
        "Failed to generate AI insights."
      );

    } finally {

      setLoadingAI(false);
    }
  };

  // =====================================================
  // AI CHAT
  // =====================================================

  const sendChat = async () => {

    if (!chatInput.trim()) return;

    const userMessage = {
      type: "user",
      message: chatInput
    };

    setChatMessages((prev) => [
      ...prev,
      userMessage
    ]);

    const currentQuestion = chatInput;

    setChatInput("");

    try {

      setLoadingChat(true);

      const response = await axios.post(
        `${API_BASE}/chat`,
        {
          question: currentQuestion
        }
      );

      const aiMessage = {
        type: "ai",
        message: response.data.answer
      };

      setChatMessages((prev) => [
        ...prev,
        aiMessage
      ]);

    } catch (error) {

      console.log(error);

      setChatMessages((prev) => [
        ...prev,
        {
          type: "ai",
          message: "Failed to get AI response."
        }
      ]);

    } finally {

      setLoadingChat(false);
    }
  };

  // =====================================================
  // LOAD DATA
  // =====================================================

  useEffect(() => {

    fetchSummary();
    fetchEC2();
    fetchCosts();
    fetchSecurity();

  }, []);

  // =====================================================
  // ANALYTICS
  // =====================================================

  const totalSavings = ec2Data.reduce((acc, item) => {

    if (item.monthly_savings) {

      const value = parseInt(
        item.monthly_savings.replace("$", "")
      );

      return acc + value;
    }

    return acc;

  }, 0);

  const healthScore = Math.max(
    100 - (securityData.length * 10),
    40
  );

  // =====================================================
  // CHART DATA
  // =====================================================

  const cpuChartData = ec2Data.map((item) => ({
    name: item.instance_id?.slice(-5),
    cpu: Number(item.cpu_avg || 0),
  }));

  const costChartData = costData
    .filter((item) => Number(item.cost) > 0)
    .slice(0, 5)
    .map((item) => ({
      name: item.service,
      value: Number(item.cost),
    }));

  const COLORS = [
    "#2563eb",
    "#16a34a",
    "#dc2626",
    "#9333ea",
    "#ea580c",
  ];

  return (

    <div className="min-h-screen bg-gray-100 p-6">

      {/* HEADER */}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">

        <div>

          <h1 className="text-4xl font-bold text-gray-800">
            FinOps + AIOps Platform
          </h1>

          <p className="text-gray-500 mt-2">
            AWS Enterprise Optimization Dashboard
          </p>

        </div>

        <button
          onClick={() => {

            fetchSummary();
            fetchEC2();
            fetchCosts();
            fetchSecurity();

          }}
          className="mt-4 md:mt-0 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl shadow"
        >
          Refresh Dashboard
        </button>

      </div>

      {/* SUMMARY */}

      <div className="grid grid-cols-1 md:grid-cols-6 gap-6 mb-8">

        <div className="bg-white p-6 rounded-2xl shadow">
          <h2 className="text-gray-500 font-semibold">
            Total EC2
          </h2>
          <p className="text-4xl font-bold text-blue-600 mt-3">
            {summary.total_instances || 0}
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow">
          <h2 className="text-gray-500 font-semibold">
            Running
          </h2>
          <p className="text-4xl font-bold text-green-600 mt-3">
            {summary.running_instances || 0}
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow">
          <h2 className="text-gray-500 font-semibold">
            Weekly Cost
          </h2>
          <p className="text-4xl font-bold text-purple-600 mt-3">
            ${summary.weekly_cost || 0}
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow">
          <h2 className="text-gray-500 font-semibold">
            Security
          </h2>
          <p className="text-4xl font-bold text-red-500 mt-3">
            {securityData.length}
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow">
          <h2 className="text-gray-500 font-semibold">
            Health Score
          </h2>
          <p className="text-4xl font-bold text-orange-500 mt-3">
            {healthScore}%
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow">
          <h2 className="text-gray-500 font-semibold">
            Savings
          </h2>
          <p className="text-4xl font-bold text-green-600 mt-3">
            ${totalSavings}
          </p>
        </div>

      </div>

      {/* CHARTS */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">

        <div className="bg-white rounded-2xl shadow p-6">

          <h2 className="text-2xl font-bold mb-6">
            EC2 CPU Utilization
          </h2>

          <div style={{ width: "100%", height: 320 }}>

            <ResponsiveContainer>

              <BarChart data={cpuChartData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="cpu" fill="#2563eb" />
              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>

        <div className="bg-white rounded-2xl shadow p-6">

          <h2 className="text-2xl font-bold mb-6">
            AWS Cost Distribution
          </h2>

          <div style={{ width: "100%", height: 320 }}>

            {costChartData.length === 0 ? (

              <div className="flex items-center justify-center h-full text-gray-500">
                No cost data available
              </div>

            ) : (

              <ResponsiveContainer>

                <PieChart>

                  <Pie
                    data={costChartData}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={100}
                    label
                  >

                    {costChartData.map((entry, index) => (

                      <Cell
                        key={index}
                        fill={COLORS[index % COLORS.length]}
                      />

                    ))}

                  </Pie>

                  <Tooltip />

                </PieChart>

              </ResponsiveContainer>

            )}

          </div>

        </div>

      </div>

      {/* EC2 TABLE */}

      <div className="bg-white rounded-2xl shadow p-6 mb-8">

        <div className="flex items-center justify-between mb-6">

          <h2 className="text-2xl font-bold">
            EC2 Optimization Analytics
          </h2>

          <button
            onClick={fetchEC2}
            className="bg-black text-white px-4 py-2 rounded-lg"
          >
            {loadingEC2 ? "Loading..." : "Refresh EC2"}
          </button>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full border border-gray-300">

            <thead>

              <tr className="bg-gray-200">

                <th className="p-3 border">Instance</th>
                <th className="p-3 border">Type</th>
                <th className="p-3 border">CPU</th>
                <th className="p-3 border">Network In</th>
                <th className="p-3 border">Network Out</th>
                <th className="p-3 border">Status</th>
                <th className="p-3 border">Savings</th>
                <th className="p-3 border">Recommendation</th>

              </tr>

            </thead>

            <tbody>

              {ec2Data.map((item, index) => (

                <tr
                  key={index}
                  className="hover:bg-gray-50"
                >

                  <td className="p-3 border">
                    {item.instance_id}
                  </td>

                  <td className="p-3 border">
                    {item.instance_type}
                  </td>

                  <td className="p-3 border">
                    {item.cpu_avg}%
                  </td>

                  <td className="p-3 border">
                    {item.network_in}
                  </td>

                  <td className="p-3 border">
                    {item.network_out}
                  </td>

                  <td className="p-3 border">

                    <span className={
                      item.utilization_status === "Healthy"
                        ? "text-green-600 font-semibold"
                        : item.utilization_status === "Underutilized"
                        ? "text-yellow-600 font-semibold"
                        : "text-red-600 font-semibold"
                    }>
                      {item.utilization_status}
                    </span>

                  </td>

                  <td className="p-3 border text-green-600 font-semibold">
                    {item.monthly_savings}
                  </td>

                  <td className="p-3 border text-blue-600 font-semibold">
                    {item.recommendation}
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </div>

      {/* SECURITY */}

      <div className="bg-white rounded-2xl shadow p-6 mb-8">

        <h2 className="text-2xl font-bold mb-6">
          Security Findings
        </h2>

        <div className="space-y-4">

          {securityData.length === 0 ? (

            <div className="text-green-600 font-semibold">
              No security issues detected.
            </div>

          ) : (

            securityData.map((item, index) => (

              <div
                key={index}
                className="border rounded-xl p-4 bg-red-50"
              >

                <div className="font-bold text-red-600">
                  {item.issue}
                </div>

                <div className="text-gray-600 mt-2">
                  Resource: {item.resource}
                </div>

                <div className="text-orange-600 mt-2 font-semibold">
                  Severity: {item.severity}
                </div>

              </div>

            ))

          )}

        </div>

      </div>

      {/* AI CHAT */}

      <div className="bg-white rounded-2xl shadow p-6 mb-8">

        <h2 className="text-2xl font-bold mb-6">
          AI Cloud Assistant
        </h2>

        <div className="border rounded-xl bg-gray-50 h-[400px] overflow-y-auto p-4 mb-4">

          {chatMessages.length === 0 ? (

            <div className="text-gray-500">
              Ask anything about AWS optimization...
            </div>

          ) : (

            chatMessages.map((msg, index) => (

              <div
                key={index}
                className={`mb-4 flex ${
                  msg.type === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >

                <div
                  className={`max-w-[75%] px-4 py-3 rounded-2xl ${
                    msg.type === "user"
                      ? "bg-blue-600 text-white"
                      : "bg-white border"
                  }`}
                >
                  {msg.message}
                </div>

              </div>

            ))

          )}

          {loadingChat && (

            <div className="text-gray-500">
              AI is thinking...
            </div>

          )}

        </div>

        <div className="flex gap-4">

          <input
            type="text"
            value={chatInput}
            onChange={(e) =>
              setChatInput(e.target.value)
            }
            placeholder="Ask about AWS optimization..."
            className="flex-1 border rounded-xl px-4 py-3"
          />

          <button
            onClick={sendChat}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl"
          >
            Send
          </button>

        </div>

      </div>

      {/* AI INSIGHTS */}

      <div className="bg-white rounded-2xl shadow p-6">

        <div className="flex items-center justify-between mb-6">

          <h2 className="text-2xl font-bold">
            AI Recommendations
          </h2>

          <button
            onClick={fetchInsights}
            className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-lg"
          >
            {loadingAI
              ? "Generating..."
              : "Generate AI Insights"}
          </button>

        </div>

        <div className="border rounded-xl p-6 bg-gray-50 whitespace-pre-wrap leading-8 text-gray-700 min-h-[220px]">

          {loadingAI
            ? "Generating AI optimization recommendations..."
            : aiInsights || "Click Generate AI Insights"}

        </div>

      </div>

    </div>
  );
}

export default App;