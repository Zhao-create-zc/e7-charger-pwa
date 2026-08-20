/**
 * ledger.js — 永久充电账本：增删改查 / 排序 / 旧历史迁移（无 DOM）
 */
(function (global) {
  'use strict';

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function sortRecords(records) {
    return records.slice().sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  }

  function addRecord(records, record) {
    const list = Array.isArray(records) ? records.slice() : [];
    const rec = Object.assign({
      id: uid(),
      createdAt: new Date().toISOString(),
      date: new Date().toISOString().slice(0, 10),
      startSoc: null, endSoc: null, deltaSoc: null,
      batteryKwh: null, meterKwh: null, price: null,
      totalCost: null, station: null, chargerType: null,
      mileageStart: null, mileageEnd: null, distance: null,
      model: 'theoretical', modelCoefficient: null, note: ''
    }, record, { id: record.id || uid(), createdAt: record.createdAt || new Date().toISOString() });
    list.push(rec);
    return sortRecords(list);
  }

  function updateRecord(records, id, patch) {
    return records.map(r => r.id === id ? Object.assign({}, r, patch) : r);
  }

  function deleteRecord(records, id) {
    return records.filter(r => r.id !== id);
  }

  function getRecord(records, id) {
    return (Array.isArray(records) ? records : []).find(r => r.id === id) || null;
  }

  // 旧历史 e7_history_v1 迁移到账本（无法确定的字段置 null）
  function migrateLegacyHistory(legacyRecords) {
    if (!Array.isArray(legacyRecords) || legacyRecords.length === 0) return [];
    return legacyRecords.map(h => {
      const toNum = (v) => (v === null || v === undefined || v === '') ? null : Number(v);
      const price = toNum(h.price);
      const cost = toNum(h.cost);
      // 旧历史若有 费用+电价，可反推电表度数；无法确定则置 null
      const meter = (price != null && price > 0 && cost != null) ? cost / price : null;
      return {
        id: uid(),
        createdAt: new Date().toISOString(),
        date: (h.date) || new Date().toISOString().slice(0, 10),
        startSoc: toNum(h.start),
        endSoc: toNum(h.end),
        deltaSoc: (h.start !== null && h.start !== undefined && h.start !== '' &&
                   h.end !== null && h.end !== undefined && h.end !== '')
          ? Math.abs(Number(h.end) - Number(h.start)) : null,
        batteryKwh: null,
        meterKwh: meter,
        price: price,
        totalCost: cost,
        station: null, chargerType: null,
        mileageStart: null, mileageEnd: null, distance: null,
        model: h.mode === 'discharge' ? 'discharge' : 'theoretical',
        modelCoefficient: typeof h.loss === 'string' ? parseFloat(h.loss) : null,
        note: ''
      };
    });
  }

  global.E7Ledger = {
    uid,
    sortRecords,
    addRecord,
    updateRecord,
    deleteRecord,
    getRecord,
    migrateLegacyHistory
  };
})(typeof window !== 'undefined' ? window : globalThis);

if (typeof module !== 'undefined' && module.exports) {
  const w = (typeof window !== 'undefined' ? window : globalThis);
  module.exports = w.E7Ledger;
}