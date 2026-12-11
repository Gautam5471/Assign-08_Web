import React, { useEffect, useState } from 'react';
import { Eye, History, Info, Loader2, X } from 'lucide-react';
import { fetchHistory, fetchHistoryDetail } from '../services/api';
import type { HistoryListItem } from '../types';

export const HistoryPage: React.FC = () => {
  const [items, setItems] = useState<HistoryListItem[]>([]);
  const [dbConfigured, setDbConfigured] = useState<boolean>(true);
  const [notice, setNotice] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedDetail, setSelectedDetail] = useState<Record<string, unknown> | null>(null);
  const [detailLoading, setDetailLoading] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetchHistory(25);
        if (!active) return;
        setItems(res.items || []);
        setDbConfigured(res.database_configured);
        setNotice(res.shared_public_notice);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load analysis history.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleViewDetails = async (id: string) => {
    setDetailLoading(true);
    try {
      const data = await fetchHistoryDetail(id);
      setSelectedDetail(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load record details.');
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#F8FAFC] flex items-center gap-2">
            <History className="w-5 h-5 text-[#10B981]" />
            Analysis History
          </h1>
          <p className="text-xs text-[#94A3B8] mt-1">
            Persistent regional analyses stored in Supabase PostgreSQL.
          </p>
        </div>
      </div>

      {notice && (
        <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-3.5 text-xs text-[#94A3B8] flex items-center gap-2">
          <Info className="w-4 h-4 text-[#38BDF8] shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {loading && (
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-8 flex items-center justify-center gap-2 text-sm text-[#94A3B8]">
          <Loader2 className="w-5 h-5 animate-spin text-[#10B981]" />
          Loading saved analyses...
        </div>
      )}

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-sm text-red-200">
          {error}
        </div>
      )}

      {!loading && !error && !dbConfigured && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-5 text-sm text-amber-200">
          Supabase database is not configured on the backend yet. Add{' '}
          <code>SUPABASE_URL</code> and <code>SUPABASE_SERVICE_ROLE_KEY</code> to enable
          persistent history.
        </div>
      )}

      {!loading && !error && dbConfigured && items.length === 0 && (
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-8 text-center text-sm text-[#94A3B8]">
          No saved analyses yet. Run an analysis on the Intelligence Dashboard to see it here.
        </div>
      )}

      {!loading && items.length > 0 && (
        <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0F172A] text-[#94A3B8] border-b border-slate-800">
              <tr>
                <th className="py-3 px-4 font-medium">Location</th>
                <th className="py-3 px-4 font-medium">Acquisition Date</th>
                <th className="py-3 px-4 font-medium">Mean NDVI</th>
                <th className="py-3 px-4 font-medium">Valid Pixels</th>
                <th className="py-3 px-4 font-medium">Created</th>
                <th className="py-3 px-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-800/30">
                  <td className="py-3 px-4">
                    <div className="font-medium text-[#F8FAFC]">{item.location_name}</div>
                    <div className="text-[11px] text-[#94A3B8]">
                      {item.latitude.toFixed(4)}, {item.longitude.toFixed(4)}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-[#F8FAFC]">
                    {String(item.acquisition_date).slice(0, 10)}
                  </td>
                  <td className="py-3 px-4 font-semibold text-[#10B981]">
                    {Number(item.mean_ndvi).toFixed(3)}
                  </td>
                  <td className="py-3 px-4 text-[#94A3B8]">
                    {Number(item.valid_pixel_coverage).toFixed(1)}%
                  </td>
                  <td className="py-3 px-4 text-[#94A3B8]">
                    {String(item.created_at).slice(0, 16).replace('T', ' ')}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => handleViewDetails(item.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-[#F8FAFC] text-xs font-medium"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#38BDF8]" />
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail Modal */}
      {(detailLoading || selectedDetail) && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-slate-700 rounded-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-semibold text-[#F8FAFC]">
                Saved Analysis Details
              </h3>
              <button
                onClick={() => setSelectedDetail(null)}
                className="p-1 text-[#94A3B8] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {detailLoading ? (
              <div className="py-8 flex items-center justify-center gap-2 text-sm text-[#94A3B8]">
                <Loader2 className="w-4 h-4 animate-spin text-[#10B981]" />
                Loading record...
              </div>
            ) : (
              selectedDetail && (
                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-[#0F172A] p-3 rounded-lg">
                      <span className="text-[#94A3B8]">Location</span>
                      <div className="font-semibold text-[#F8FAFC] mt-0.5">
                        {String(selectedDetail.location_name)}
                      </div>
                    </div>
                    <div className="bg-[#0F172A] p-3 rounded-lg">
                      <span className="text-[#94A3B8]">Scene ID</span>
                      <div className="font-semibold text-[#38BDF8] mt-0.5 break-all">
                        {String(selectedDetail.satellite_scene_id)}
                      </div>
                    </div>
                    <div className="bg-[#0F172A] p-3 rounded-lg">
                      <span className="text-[#94A3B8]">Mean / Median NDVI</span>
                      <div className="font-semibold text-[#10B981] mt-0.5">
                        {Number(selectedDetail.mean_ndvi).toFixed(3)} /{' '}
                        {Number(selectedDetail.median_ndvi).toFixed(3)}
                      </div>
                    </div>
                    <div className="bg-[#0F172A] p-3 rounded-lg">
                      <span className="text-[#94A3B8]">Acquisition Date</span>
                      <div className="font-semibold text-[#F8FAFC] mt-0.5">
                        {String(selectedDetail.acquisition_date).slice(0, 10)}
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#0F172A] p-3 rounded-lg">
                    <div className="font-semibold text-[#F8FAFC] mb-1">
                      Source Metadata (JSON)
                    </div>
                    <pre className="text-[11px] text-[#94A3B8] overflow-x-auto whitespace-pre-wrap">
                      {JSON.stringify(selectedDetail.source_metadata, null, 2)}
                    </pre>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
};
