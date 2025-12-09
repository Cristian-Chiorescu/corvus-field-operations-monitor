"use client";

import {
  Thermometer,
  Wind,
  Droplets,
  MapPin,
  CloudRain,
  CloudSnow,
  Sun,
  CloudFog,
  Snowflake,
  Flame,
  AlertTriangle,
  ShieldCheck,
  AlertCircle,
  Navigation,
  CloudDrizzle,
} from "lucide-react";
import { WeatherApiResponse, FieldSite, SiteStatus } from "@/types/weather";
import {
  getStatusColors,
  formatTemperature,
  formatWindSpeed,
  formatHumidity,
  formatPrecipitation,
  formatCoordinates,
  getWeatherCondition,
  getWindDirection,
  getWindRotation,
  cn,
} from "@/lib/utils";

interface SiteCardProps {
  site: FieldSite;
  weather: WeatherApiResponse | null;
  status: SiteStatus;
  isLoading: boolean;
  error: string | null;
}

// Weather condition icon mapping
function WeatherIcon({
  condition,
  className,
}: {
  condition: string;
  className?: string;
}) {
  const iconProps = { className: cn("w-10 h-10", className), strokeWidth: 1.5 };

  switch (condition) {
    case "Rain":
      return <CloudRain {...iconProps} />;
    case "Snow":
      return <CloudSnow {...iconProps} />;
    case "Foggy":
      return <CloudFog {...iconProps} />;
    case "Extreme Cold":
      return <Snowflake {...iconProps} />;
    case "Hot":
      return <Flame {...iconProps} />;
    case "Windy":
      return <Wind {...iconProps} />;
    default:
      return <Sun {...iconProps} />;
  }
}

// Status badge icon
function StatusIcon({ status }: { status: SiteStatus }) {
  switch (status) {
    case "Safe":
      return <ShieldCheck className="w-5 h-5" />;
    case "Caution":
      return <AlertTriangle className="w-5 h-5" />;
    case "Hazard":
      return <AlertCircle className="w-5 h-5" />;
  }
}

// Skeleton loader component
function SkeletonLoader() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="flex justify-between items-start">
        <div className="space-y-2">
          <div
            className="h-6 w-28 rounded"
            style={{ background: "var(--surface)" }}
          />
          <div
            className="h-4 w-40 rounded"
            style={{ background: "var(--surface)" }}
          />
        </div>
        <div
          className="h-9 w-20 rounded-full"
          style={{ background: "var(--surface)" }}
        />
      </div>

      <div className="flex items-center justify-center py-4">
        <div
          className="w-32 h-28 rounded-2xl"
          style={{ background: "var(--surface)" }}
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="flex flex-col items-center p-3 rounded-lg"
            style={{ background: "var(--surface)" }}
          >
            <div
              className="h-3 w-12 rounded mb-2"
              style={{ background: "var(--surface-border)" }}
            />
            <div
              className="h-5 w-14 rounded"
              style={{ background: "var(--surface-border)" }}
            />
          </div>
        ))}
      </div>

      <div
        className="pt-4"
        style={{ borderTop: "1px solid var(--surface-border)" }}
      >
        <div
          className="h-3 w-32 rounded mx-auto"
          style={{ background: "var(--surface)" }}
        />
      </div>
    </div>
  );
}

// Error state component
function ErrorState({ error, siteName }: { error: string; siteName: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <div className="p-3 bg-rose-500/10 rounded-full mb-4">
        <AlertCircle className="w-8 h-8 text-rose-400" />
      </div>
      <h3 className="font-medium mb-1" style={{ color: "var(--text-primary)" }}>
        Failed to load {siteName}
      </h3>
      <p className="text-sm" style={{ color: "var(--text-muted)" }}>
        {error}
      </p>
    </div>
  );
}

export default function SiteCard({
  site,
  weather,
  status,
  isLoading,
  error,
}: SiteCardProps) {
  const colors = getStatusColors(status);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border-l-4 border",
        "backdrop-blur-sm",
        "hover:shadow-xl hover:-translate-y-1",
        "transition-all duration-300",
        colors.accent // Status-colored left border
      )}
      style={{
        background: "var(--card-bg)",
        borderTopColor: "var(--card-border)",
        borderRightColor: "var(--card-border)",
        borderBottomColor: "var(--card-border)",
        // Left border color is set by Tailwind accent class
      }}
    >
      {/* Subtle gradient overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(to bottom right, var(--surface) 0%, transparent 50%, var(--card-bg) 100%)",
          opacity: 0.3,
        }}
      />

      <div className="relative p-6">
        {isLoading ? (
          <SkeletonLoader />
        ) : error ? (
          <ErrorState error={error} siteName={site.name} />
        ) : weather ? (
          <>
            {/* Header */}
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2
                  className="text-xl font-semibold tracking-tight"
                  style={{ color: "var(--text-primary)" }}
                >
                  {site.name}
                </h2>
                <div className="flex items-center gap-1.5 mt-1">
                  <span
                    className="text-sm font-medium"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {site.description}
                  </span>
                  <span style={{ color: "var(--muted)" }}>•</span>
                  <span
                    className="flex items-center gap-1 text-xs"
                    style={{ color: "var(--text-muted)" }}
                  >
                    <MapPin className="w-3 h-3" />
                    {formatCoordinates(site.latitude, site.longitude)}
                  </span>
                </div>
              </div>

              {/* Safety Badge with pulsing glow */}
              <div
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-full font-semibold text-sm",
                  "shadow-lg transition-transform hover:scale-105",
                  colors.badge,
                  colors.pulseClass, // Pulsing animation for Caution/Hazard
                  "text-white"
                )}
              >
                <StatusIcon status={status} />
                {status}
              </div>
            </div>

            {/* Weather Icon & Condition */}
            <div className="flex items-center justify-center py-4 mb-6">
              <div
                className={cn(
                  "flex flex-col items-center justify-center gap-3 w-32 h-28 rounded-2xl",
                  colors.bg,
                  "border",
                  colors.border
                )}
              >
                <WeatherIcon
                  condition={getWeatherCondition(weather)}
                  className={colors.text}
                />
                <span
                  className={cn(
                    "text-xs font-semibold uppercase tracking-wider",
                    colors.text
                  )}
                >
                  {getWeatherCondition(weather)}
                </span>
              </div>
            </div>

            {/* Data Grid - 2x2 layout */}
            <div className="grid grid-cols-2 gap-2">
              {/* Temperature */}
              <div
                className="flex flex-col items-center p-3 rounded-lg border"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--surface-border)",
                }}
              >
                <div
                  className="flex items-center gap-1.5 mb-2"
                  style={{ color: "var(--text-muted)" }}
                >
                  <Thermometer className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-semibold uppercase tracking-wider">
                    Temp
                  </span>
                </div>
                <span
                  className={cn(
                    "text-base font-bold tabular-nums leading-none",
                    weather.current.temperature_2m < 0
                      ? "text-sky-400"
                      : "text-orange-400"
                  )}
                >
                  {formatTemperature(weather.current.temperature_2m)}
                </span>
              </div>

              {/* Wind Speed with Direction */}
              <div
                className="flex flex-col items-center p-3 rounded-lg border"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--surface-border)",
                }}
              >
                <div
                  className="flex items-center gap-1.5 mb-2"
                  style={{ color: "var(--text-muted)" }}
                >
                  <Wind className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-semibold uppercase tracking-wider">
                    Wind
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "text-base font-bold tabular-nums leading-none",
                      weather.current.wind_speed_10m > 40
                        ? "text-amber-400"
                        : ""
                    )}
                    style={
                      weather.current.wind_speed_10m <= 40
                        ? { color: "var(--text-secondary)" }
                        : {}
                    }
                  >
                    {formatWindSpeed(weather.current.wind_speed_10m)}
                  </span>
                  {/* Wind Direction Arrow */}
                  <div className="flex items-center gap-1">
                    <Navigation
                      className="w-4 h-4 wind-arrow"
                      style={{
                        transform: getWindRotation(
                          weather.current.wind_direction_10m
                        ),
                        color: "var(--text-muted)",
                      }}
                    />
                    <span
                      className="text-[10px] font-medium"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {getWindDirection(weather.current.wind_direction_10m)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Humidity */}
              <div
                className="flex flex-col items-center p-3 rounded-lg border"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--surface-border)",
                }}
              >
                <div
                  className="flex items-center gap-1.5 mb-2"
                  style={{ color: "var(--text-muted)" }}
                >
                  <Droplets className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-semibold uppercase tracking-wider">
                    Humid
                  </span>
                </div>
                <span className="text-base font-bold tabular-nums leading-none text-cyan-400">
                  {formatHumidity(weather.current.relative_humidity_2m)}
                </span>
              </div>

              {/* Precipitation */}
              <div
                className="flex flex-col items-center p-3 rounded-lg border"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--surface-border)",
                }}
              >
                <div
                  className="flex items-center gap-1.5 mb-2"
                  style={{ color: "var(--text-muted)" }}
                >
                  <CloudDrizzle className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-semibold uppercase tracking-wider">
                    Precip
                  </span>
                </div>
                <span
                  className={cn(
                    "text-base font-bold tabular-nums leading-none",
                    weather.current.precipitation > 0 ? "text-blue-400" : ""
                  )}
                  style={
                    weather.current.precipitation === 0
                      ? { color: "var(--text-muted)" }
                      : {}
                  }
                >
                  {formatPrecipitation(weather.current.precipitation)}
                </span>
              </div>
            </div>

            {/* Last Updated */}
            <div
              className="mt-4 pt-4"
              style={{ borderTop: "1px solid var(--surface-border)" }}
            >
              <p
                className="text-xs text-center"
                style={{ color: "var(--text-muted)" }}
              >
                Last updated:{" "}
                {(() => {
                  // Parse the time directly from API (already in location's timezone)
                  const timeStr = weather.current.time;
                  const timePart = timeStr.split("T")[1];
                  const [hours, minutes] = timePart.split(":");
                  const hour = parseInt(hours, 10);
                  const ampm = hour >= 12 ? "PM" : "AM";
                  const hour12 = hour % 12 || 12;
                  return `${hour12}:${minutes} ${ampm} ${weather.timezone_abbreviation}`;
                })()}
              </p>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
