// ============================================
// Temperature History Table Component
// ============================================
// Displays all temperature readings in a sortable,
// responsive table with source indicators.

import { useState } from 'react';
import {
  Table,
  ArrowUpDown,
  Radio,
  CloudSun,
  Clock,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useTemperatureMonitor } from '../context/TemperatureMonitorContext';
type SortField = 'timestamp' | 'temperature' | 'source';
type SortDirection = 'asc' | 'desc';

export default function HistoryTable() {
  const { history } = useTemperatureMonitor();
  const [sortField, setSortField] = useState<SortField>('timestamp');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [showAll, setShowAll] = useState(false);

  // Sort records
  const sortedHistory = [...history].sort((a, b) => {
    const direction = sortDirection === 'asc' ? 1 : -1;
    switch (sortField) {
      case 'timestamp':
        return (a.timestamp - b.timestamp) * direction;
      case 'temperature':
        return (a.temperature - b.temperature) * direction;
      case 'source':
        return a.source.localeCompare(b.source) * direction;
      default:
        return 0;
    }
  });

  const displayedRecords = showAll ? sortedHistory : sortedHistory.slice(0, 10);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3 h-3 text-slate-500" />;
    }
    return sortDirection === 'asc'
      ? <ChevronUp className="w-3 h-3 text-blue-400" />
      : <ChevronDown className="w-3 h-3 text-blue-400" />;
  };

  return (
    <div className="rounded-2xl bg-gradient-to-br from-slate-800/90 to-slate-900/90 border border-slate-700/50 shadow-xl backdrop-blur-sm p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Table className="w-5 h-5 text-cyan-400" />
          <h2 className="text-lg font-semibold text-white">History Log</h2>
        </div>
        <span className="text-xs text-slate-400">
          {history.length} total records
        </span>
      </div>

      {/* Desktop Table */}
      <div className="hidden sm:block overflow-x-auto">
        {history.length > 0 ? (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700/50">
                <th
                  className="text-left py-3 px-3 text-slate-400 font-medium cursor-pointer hover:text-slate-300 transition-colors"
                  onClick={() => handleSort('timestamp')}
                >
                  <div className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Date & Time</span>
                    <SortIcon field="timestamp" />
                  </div>
                </th>
                <th
                  className="text-left py-3 px-3 text-slate-400 font-medium cursor-pointer hover:text-slate-300 transition-colors"
                  onClick={() => handleSort('temperature')}
                >
                  <div className="flex items-center gap-1">
                    <span>Temperature</span>
                    <SortIcon field="temperature" />
                  </div>
                </th>
                <th
                  className="text-left py-3 px-3 text-slate-400 font-medium cursor-pointer hover:text-slate-300 transition-colors"
                  onClick={() => handleSort('source')}
                >
                  <div className="flex items-center gap-1">
                    <span>Source</span>
                    <SortIcon field="source" />
                  </div>
                </th>
                <th className="text-left py-3 px-3 text-slate-400 font-medium">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {displayedRecords.map((record, index) => (
                <tr
                  key={record.id || index}
                  className="border-b border-slate-700/20 hover:bg-slate-700/20 transition-colors"
                >
                  <td className="py-2.5 px-3">
                    <div className="text-white text-sm">{record.date}</div>
                    <div className="text-slate-400 text-xs">{record.time}</div>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className={`font-semibold ${
                      record.temperature > 24 ? 'text-red-400' : 'text-emerald-400'
                    }`}>
                      {record.temperature}°C
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-1.5">
                      {record.source === 'ESP32' ? (
                        <>
                          <Radio className="w-3.5 h-3.5 text-blue-400" />
                          <span className="text-blue-300 text-xs">ESP32</span>
                        </>
                      ) : (
                        <>
                          <CloudSun className="w-3.5 h-3.5 text-amber-400" />
                          <span className="text-amber-300 text-xs">Weather API</span>
                        </>
                      )}
                    </div>
                  </td>
                  <td className="py-2.5 px-3">
                    {record.temperature > 24 ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                        ⚠ High
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
                        ✅ Normal
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="py-12 text-center">
            <Table className="w-10 h-10 text-slate-600 mx-auto mb-2" />
            <p className="text-sm text-slate-400">No history data available</p>
            <p className="text-xs text-slate-500 mt-1">
              Records will appear as temperature data is collected
            </p>
          </div>
        )}
      </div>

      {/* Mobile Card Layout */}
      <div className="sm:hidden space-y-2">
        {displayedRecords.length > 0 ? (
          displayedRecords.map((record, index) => (
            <div
              key={record.id || index}
              className="bg-slate-700/30 rounded-xl p-3 border border-slate-700/30"
            >
              <div className="flex items-center justify-between mb-2">
                <div>
                  <span className={`text-lg font-bold ${
                    record.temperature > 24 ? 'text-red-400' : 'text-emerald-400'
                  }`}>
                    {record.temperature}°C
                  </span>
                </div>
                {record.temperature > 24 ? (
                  <span className="px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 text-xs">
                    ⚠ High
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-xs">
                    ✅ Normal
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{record.date} {record.time}</span>
                <div className="flex items-center gap-1">
                  {record.source === 'ESP32' ? (
                    <Radio className="w-3 h-3 text-blue-400" />
                  ) : (
                    <CloudSun className="w-3 h-3 text-amber-400" />
                  )}
                  <span>{record.source}</span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="py-8 text-center">
            <Table className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <p className="text-sm text-slate-400">No history data yet</p>
          </div>
        )}
      </div>

      {/* Show More / Less Button */}
      {history.length > 10 && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="w-full mt-4 py-2 text-sm text-slate-400 hover:text-slate-300 transition-colors flex items-center justify-center gap-1"
        >
          {showAll ? (
            <>
              <ChevronUp className="w-4 h-4" />
              Show Less
            </>
          ) : (
            <>
              <ChevronDown className="w-4 h-4" />
              Show All ({history.length} records)
            </>
          )}
        </button>
      )}
    </div>
  );
}
