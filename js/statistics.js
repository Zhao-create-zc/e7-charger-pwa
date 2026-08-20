/**
 * statistics.js — 统计纯函数：今日/本周/本月/30天/全部（无 DOM）
 * 返回 { count, totalCost, totalKwh, avgPrice, totalDistance, costPerKm, kwhPer100km }
 * costPerKm / kwhPer100km 仅在有里程(battery中的 distance)记录时计算。
 */
(function (global) {
  'use strict';

  function startOfDay(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
  function startOfWeek(d) {
    const x = startOfDay(d);
    const day = x.getDay() || 7; // 以周一为一周开始
    x.setDate(x.getDate() - day + 1);
    return x;
  }
  function startOfMonth(d) { const x = new Date(d); x.setDate(1); x.setHours(0, 0, 0, 0); return x; }

  function filterBy(records, predicate) {
    return (Array.isArray(records) ? records : []).filter(predicate);
  }

  function aggregate(records) {
    let totalCost = 0, totalKwh = 0, count = records.length, totalDistance = 0;
    records.forEach(r => {
      if (typeof r.totalCost === 'number') totalCost += r.totalCost;
      if (typeof r.meterKwh === 'number') totalKwh += r.meterKwh;
      if (typeof r.distance === 'number') totalDistance += r.distance;
    });
    const avgPrice = totalKwh > 0 ? totalCost / totalKwh : null;
    const costPerKm = totalDistance > 0 ? totalCost / totalDistance : null;
    const kwhPer100km = totalDistance > 0 ? totalKwh / totalDistance * 100 : null;
    return { count, totalCost, totalKwh, avgPrice, totalDistance, costPerKm, kwhPer100km };
  }

  function getDailyStats(records, ref) {
    ref = ref || new Date();
    const day = startOfDay(ref).getTime();
    return aggregate(filterBy(records, r => {
      const t = r.createdAt ? new Date(r.createdAt).getTime() : NaN;
      return !isNaN(t) && t >= day && t < day + 86400000;
    }));
  }
  function getWeeklyStats(records, ref) {
    ref = ref || new Date();
    const w = startOfWeek(ref).getTime();
    return aggregate(filterBy(records, r => {
      const t = r.createdAt ? new Date(r.createdAt).getTime() : NaN;
      return !isNaN(t) && t >= w;
    }));
  }
  function getMonthlyStats(records, ref) {
    ref = ref || new Date();
    const m = startOfMonth(ref).getTime();
    return aggregate(filterBy(records, r => {
      const t = r.createdAt ? new Date(r.createdAt).getTime() : NaN;
      return !isNaN(t) && t >= m;
    }));
  }
  function get30DayStats(records, ref) {
    ref = ref || new Date();
    const t0 = new Date(ref).getTime() - 30 * 86400000;
    return aggregate(filterBy(records, r => {
      const t = r.createdAt ? new Date(r.createdAt).getTime() : NaN;
      return !isNaN(t) && t >= t0;
    }));
  }
  function getAllTimeStats(records) {
    return aggregate(records);
  }

  global.E7Statistics = {
    getDailyStats,
    getWeeklyStats,
    getMonthlyStats,
    get30DayStats,
    getAllTimeStats
  };
})(typeof window !== 'undefined' ? window : globalThis);

if (typeof module !== 'undefined' && module.exports) {
  const w = (typeof window !== 'undefined' ? window : globalThis);
  module.exports = w.E7Statistics;
}