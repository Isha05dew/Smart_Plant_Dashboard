// src/components/charts/MoistureChart.jsx
import { useRef, useEffect, useState } from "react";
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

// Register Chart.js components
Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend,
  Filler
);

const MoistureChart = ({ data = [] }) => {
  // Changed default to empty array
  const chartRef = useRef(null);
  const chartInstance = useRef(null);
  const [timeRange, setTimeRange] = useState("24h");

  // Generate chart data from the historical data array
  const transformData = (rawData) => {
    if (!rawData || rawData.length === 0) {
      return {
        labels: [],
        datasets: [
          {
            label: "Soil Moisture %",
            data: [],
            borderColor: "rgb(34, 197, 94)",
            backgroundColor: "rgba(34, 197, 94, 0.1)",
            borderWidth: 3,
            fill: true,
            tension: 0.4,
            pointBackgroundColor: "rgb(34, 197, 94)",
            pointBorderColor: "white",
            pointBorderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 6,
          },
        ],
      };
    }

    // Use the last 24 data points
    const displayData = rawData.slice(-24);

    return {
      labels: displayData.map((item) => item.time),
      datasets: [
        {
          label: "Soil Moisture %",
          data: displayData.map((item) => item.moisture),
          borderColor: "rgb(34, 197, 94)",
          backgroundColor: "rgba(34, 197, 94, 0.1)",
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: "rgb(34, 197, 94)",
          pointBorderColor: "white",
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
        },
      ],
    };
  };

  const chartData = transformData(data);

  const chartConfig = {
    type: "line",
    data: chartData,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        intersect: false,
        mode: "index",
      },
      plugins: {
        legend: {
          position: "top",
          labels: {
            color: "#e5e5e5",
            font: {
              size: 12,
              weight: "bold",
            },
            usePointStyle: true,
          },
        },
        tooltip: {
          backgroundColor: "rgba(0, 0, 0, 0.8)",
          titleColor: "#f5f5f5",
          bodyColor: "#f5f5f5",
          borderColor: "rgb(34, 197, 94)",
          borderWidth: 1,
          callbacks: {
            label: function (context) {
              return `Moisture: ${context.parsed.y}%`;
            },
          },
        },
        title: {
          display: true,
          text: "Soil Moisture Levels",
          color: "#f5f5f5",
          font: {
            size: 16,
            weight: "bold",
          },
        },
      },
      scales: {
        x: {
          grid: {
            color: "rgba(255, 255, 255, 0.1)",
          },
          ticks: {
            color: "#a3a3a3",
            maxTicksLimit: 8,
          },
        },
        y: {
          min: 0,
          max: 100,
          grid: {
            color: "rgba(255, 255, 255, 0.1)",
          },
          ticks: {
            color: "#a3a3a3",
            callback: function (value) {
              return value + "%";
            },
          },
          title: {
            display: true,
            text: "Moisture Percentage",
            color: "#a3a3a3",
          },
        },
      },
    },
  };

  useEffect(() => {
    if (!chartRef.current) return;

    // Destroy existing chart instance if it exists
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    // Create new chart instance
    chartInstance.current = new Chart(chartRef.current, chartConfig);

    // Cleanup function
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [chartData, timeRange]);

  const handleTimeRangeChange = (range) => {
    setTimeRange(range);
  };

  return (
    <div className="moisture-chart-container">
      <div className="chart-header">
        <h3>Soil Moisture Analytics</h3>
        <div className="time-range-selector">
          <button
            className={`time-btn ${timeRange === "24h" ? "active" : ""}`}
            onClick={() => handleTimeRangeChange("24h")}
          >
            24H
          </button>
          <button
            className={`time-btn ${timeRange === "72h" ? "active" : ""}`}
            onClick={() => handleTimeRangeChange("72h")}
          >
            72H
          </button>
        </div>
      </div>
      <div className="chart-wrapper">
        <canvas ref={chartRef} />
      </div>
    </div>
  );
};

export default MoistureChart;
