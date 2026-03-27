import { useState, useEffect } from 'react';
import api from '../lib/api';

export default function BuildingsGrid({ developerId, developer }) {
  const [buildings, setBuildings] = useState({});

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        // Prefer passed-in developer.buildings if available
        if (developer && developer.buildings && Object.keys(developer.buildings).length > 0) {
          setBuildings(developer.buildings);
          return;
        }

        const resp = await api.getDeveloperBuildings(developerId);
        if (mounted && resp && resp.buildings) {
          setBuildings(resp.buildings);
        }
      } catch (err) {
        console.warn('Failed to fetch buildings:', err?.message || err);
      }
    })();
    return () => { mounted = false; };
  }, [developerId, developer]);

  if (!buildings || Object.keys(buildings).length === 0) return null;

  return (
    <div className="mt-3 -mt-4">
      <div className="mb-4 pb-4">
        <p className="text-sm text-gray-600 mb-4 font-semibold">Achievements & Buildings</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(buildings).map(([key, building]) => {
            const unlocked = building.level && building.level > 0;
            const borderClass = unlocked ? 'border-green-300 bg-green-50' : 'border-gray-200 bg-white';
            const progress = Math.min(100, Math.floor((building.progressToNext || 0)));

            return (
              <div key={key} className={`p-3 rounded-lg border ${borderClass} shadow-sm`}>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">{building.icon}</div>
                    <div>
                      <p className="text-xs text-gray-500">{building.name}</p>
                      <p className="text-lg font-bold">Level {building.level || 0}</p>
                    </div>
                  </div>
                  <div className="text-xs text-gray-400">{building.metric || 0} {building.metricLabel || ''}</div>
                </div>

                <div className="w-full bg-gray-200 rounded h-2 mb-2">
                  <div className="bg-green-500 h-2 rounded" style={{ width: `${progress}%` }} />
                </div>
                <div className="text-xs text-slate-400">{(building.level || 0) > 0 ? `${building.progressToNext || 0} / ${building.nextRequired || 0}` : `0 / ${building.nextRequired || 0}`}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
