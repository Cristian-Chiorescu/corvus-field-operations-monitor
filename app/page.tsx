"use client";

import { useState, useEffect, useCallback } from "react";
import { RefreshCw, Radio, Clock, Shield, Sun, Moon } from "lucide-react";
import SiteCard from "@/components/SiteCard";
import { useTheme } from "@/contexts/ThemeContext";
import {
  FIELD_SITES,
  SiteWeatherData,
  WeatherApiResponse,
} from "@/types/weather";
import { fetchSiteWeather, calculateSiteStatus, cn } from "@/lib/utils";

// Progress bar component
function RefreshProgress({ isRefreshing }: { isRefreshing: boolean }) {
  if (!isRefreshing) return null;

  return (
    <div
      className="absolute bottom-0 left-0 right-0 h-1 overflow-hidden"
      style={{ background: "var(--surface)" }}
    >
      <div className="h-full w-1/4 bg-emerald-500 animate-progress" />
    </div>
  );
}

// Theme toggle button
function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className={cn(
        "flex items-center justify-center w-10 h-10 rounded-lg",
        "border transition-all duration-200",
        "focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:ring-offset-2"
      )}
      style={{
        background: "var(--surface)",
        borderColor: "var(--card-border)",
        color: "var(--text-secondary)",
      }}
      title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
    >
      {theme === "dark" ? (
        <Sun className="w-5 h-5" />
      ) : (
        <Moon className="w-5 h-5" />
      )}
    </button>
  );
}

export default function Home() {
  const { theme } = useTheme();
  const [siteData, setSiteData] = useState<SiteWeatherData[]>(
    FIELD_SITES.map((site) => ({
      site,
      weather: null,
      status: "Safe",
      isLoading: true,
      error: null,
    }))
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  const fetchAllSites = useCallback(async () => {
    setIsRefreshing(true);

    const updatedData = await Promise.all(
      FIELD_SITES.map(async (site): Promise<SiteWeatherData> => {
        try {
          const weather: WeatherApiResponse = await fetchSiteWeather(site);
          const status = calculateSiteStatus(
            weather.current.temperature_2m,
            weather.current.wind_speed_10m
          );

          return {
            site,
            weather,
            status,
            isLoading: false,
            error: null,
          };
        } catch (err) {
          return {
            site,
            weather: null,
            status: "Safe",
            isLoading: false,
            error: err instanceof Error ? err.message : "Unknown error",
          };
        }
      })
    );

    setSiteData(updatedData);
    setLastRefresh(new Date());
    setIsRefreshing(false);
  }, []);

  useEffect(() => {
    fetchAllSites();

    // Auto-refresh every 5 minutes
    const interval = setInterval(fetchAllSites, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchAllSites]);

  // Calculate overall status summary
  const statusCounts = siteData.reduce(
    (acc, { status, isLoading, error }) => {
      if (!isLoading && !error) {
        acc[status]++;
      }
      return acc;
    },
    { Safe: 0, Caution: 0, Hazard: 0 }
  );

  return (
    <div
      className="min-h-screen theme-transition"
      style={{ background: "var(--background)" }}
    >
      {/* Background pattern */}
      {theme === "dark" ? (
        <>
          <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-slate-950" />
          <div className="fixed inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiMyMDI5M2EiIGZpbGwtb3BhY2l0eT0iMC40Ij48cGF0aCBkPSJNMzYgMzRoLTJ2LTRoMnY0em0wLTZ2LTRoLTJ2NGgyek0yNCAzNGgtMnYtNGgydjR6bTAtNnYtNGgtMnY0aDJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-20" />
        </>
      ) : (
        <>
          <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-100 via-slate-50 to-white" />
          <div className="fixed inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNlMmU4ZjAiIGZpbGwtb3BhY2l0eT0iMC42Ij48cGF0aCBkPSJNMzYgMzRoLTJ2LTRoMnY0em0wLTZ2LTRoLTJ2NGgyek0yNCAzNGgtMnYtNGgydjR6bTAtNnYtNGgtMnY0aDJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-40" />
        </>
      )}

      <div className="relative z-10">
        {/* Header */}
        <header
          className="border-b backdrop-blur-md sticky top-0 z-20 theme-transition"
          style={{
            background: "var(--header-bg)",
            borderColor: "var(--card-border)",
          }}
        >
          {/* Refresh Progress Bar */}
          <RefreshProgress isRefreshing={isRefreshing} />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16 sm:h-20">
              {/* Logo & Title */}
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                  <Radio className="w-5 h-5 text-emerald-500" />
                </div>
                <div>
                  <h1
                    className="text-lg sm:text-xl font-bold tracking-tight"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Corvus Field Operations Monitor
                  </h1>
                  <p
                    className="text-xs sm:text-sm hidden sm:block"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Real-time environmental safety monitoring
                  </p>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-3">
                {/* Last refresh time */}
                {lastRefresh && (
                  <div
                    className="hidden sm:flex items-center gap-2 text-xs"
                    style={{ color: "var(--text-muted)" }}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {lastRefresh.toLocaleTimeString("en-CA", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                )}

                {/* Theme Toggle */}
                <ThemeToggle />

                {/* Refresh Button */}
                <button
                  onClick={fetchAllSites}
                  disabled={isRefreshing}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 h-10 rounded-lg",
                    "border text-sm font-medium",
                    "transition-all duration-200",
                    "disabled:opacity-50 disabled:cursor-not-allowed",
                    "focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:ring-offset-2"
                  )}
                  style={{
                    background: "var(--surface)",
                    borderColor: "var(--card-border)",
                    color: "var(--text-secondary)",
                  }}
                >
                  <RefreshCw
                    className={cn("w-4 h-4", isRefreshing && "animate-spin")}
                  />
                  <span className="hidden sm:inline">Refresh</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Status Summary Bar */}
        <div
          className="border-b theme-transition"
          style={{
            background: "var(--surface)",
            borderColor: "var(--surface-border)",
          }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center justify-center sm:justify-start gap-6 text-sm">
              <div
                className="flex items-center gap-2"
                style={{ color: "var(--text-muted)" }}
              >
                <Shield className="w-4 h-4" />
                <span>Status Overview:</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span style={{ color: "var(--text-secondary)" }}>
                    {statusCounts.Safe} Safe
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
                  <span style={{ color: "var(--text-secondary)" }}>
                    {statusCounts.Caution} Caution
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                  <span style={{ color: "var(--text-secondary)" }}>
                    {statusCounts.Hazard} Hazard
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Site Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {siteData.map((data) => (
              <SiteCard
                key={data.site.id}
                site={data.site}
                weather={data.weather}
                status={data.status}
                isLoading={data.isLoading}
                error={data.error}
              />
            ))}
          </div>

          {/* Legend */}
          <div
            className="mt-12 p-6 rounded-xl border theme-transition"
            style={{
              background: "var(--card-bg)",
              borderColor: "var(--card-border)",
            }}
          >
            <h3
              className="text-sm font-semibold uppercase tracking-wider mb-4"
              style={{ color: "var(--text-secondary)" }}
            >
              Field Safety Index Reference
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div className="flex items-start gap-3 p-3 bg-emerald-500/5 rounded-lg border border-emerald-500/20">
                <div className="w-3 h-3 rounded-full bg-emerald-500 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="font-medium text-emerald-500">Safe</span>
                  <p style={{ color: "var(--text-muted)" }} className="mt-0.5">
                    Temp &gt; -20°C AND Wind &lt; 40km/h
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-amber-500/5 rounded-lg border border-amber-500/20">
                <div className="w-3 h-3 rounded-full bg-amber-500 mt-0.5 flex-shrink-0 animate-pulse" />
                <div>
                  <span className="font-medium text-amber-500">Caution</span>
                  <p style={{ color: "var(--text-muted)" }} className="mt-0.5">
                    Temp -20°C to -30°C OR Wind 40-60km/h
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-rose-500/5 rounded-lg border border-rose-500/20">
                <div className="w-3 h-3 rounded-full bg-rose-500 mt-0.5 flex-shrink-0 animate-pulse" />
                <div>
                  <span className="font-medium text-rose-500">Hazard</span>
                  <p style={{ color: "var(--text-muted)" }} className="mt-0.5">
                    Temp &lt; -30°C OR Wind &gt; 60km/h
                  </p>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer
          className="border-t mt-12 theme-transition"
          style={{ borderColor: "var(--card-border)" }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div
              className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm"
              style={{ color: "var(--text-muted)" }}
            >
              <p>
                © {new Date().getFullYear()} Cristian Chiorescu | All rights
                reserved
              </p>
              <div className="flex items-center gap-2">
                <span>Weather data provided by</span>
                <a
                  href="https://open-meteo.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-500 hover:text-emerald-400 transition-colors"
                >
                  Open-Meteo
                </a>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
