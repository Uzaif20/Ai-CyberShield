import { useState } from "react";
import { Routes, Route, useLocation } from "react-router";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";

import Dashboard from "./pages/Dashboard";
import PlaceholderPage from "./pages/PlaceholderPage";
import NetworkMonitor from "./pages/NetworkMonitor";
import PcapAnalyzer from "./pages/PcapAnalyzer";

const pageTitles = {
  "/": "Overview",
  "/network": "Network Monitor",
  "/pcap": "PCAP Analyzer",
  "/threats": "Threat Detection",
  "/analytics": "Analytics",
  "/reports": "Security Reports",
  "/settings": "Settings",
};

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const location = useLocation();

  const title = pageTitles[location.pathname] || "Page Not Found";

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Sidebar open={sidebarOpen} onClose={closeSidebar} />

      <div className="min-h-screen lg:ml-64">
        <Topbar title={title} onMenuClick={() => setSidebarOpen(true)} />

        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />

            <Route path="/network" element={<NetworkMonitor />} />

            <Route
              path="/pcap"
              element={<PcapAnalyzer />}
            />

            <Route
              path="/threats"
              element={
                <PlaceholderPage
                  title="Threat Detection Center"
                  description="Review AI-based security findings and threat severity."
                  nextPhase="Machine learning threat detection"
                />
              }
            />

            <Route
              path="/analytics"
              element={
                <PlaceholderPage
                  title="Security Analytics"
                  description="Explore network trends, threat statistics and historical patterns."
                  nextPhase="Security analytics integration"
                />
              }
            />

            <Route
              path="/reports"
              element={
                <PlaceholderPage
                  title="Security Reports"
                  description="Generate historical traffic and cybersecurity reports."
                  nextPhase="Security reporting module"
                />
              }
            />

            <Route
              path="/settings"
              element={
                <PlaceholderPage
                  title="System Settings"
                  description="Configure application preferences and monitoring options."
                  nextPhase="System configuration module"
                />
              }
            />

            <Route
              path="*"
              element={
                <PlaceholderPage
                  title="Page Not Found"
                  description="The requested application page does not exist."
                  nextPhase="Navigation"
                />
              }
            />
          </Routes>
        </main>
      </div>
    </div>
  );
}
