/**
 * storage.js — 统一 localStorage 封装（依赖 config.js）
 * 负责 settings / ledger / calibration 的读写、默认值合并、异常防护。
 */
(function (global) {
  'use strict';

  const cfg = global.E7Config;

  // 通用 JSON 读写，统一 try/catch 防损坏与不可用
  function loadJSON(key, fallback) {
    try {
      const raw = global.localStorage.getItem(key);
      if (raw === null || raw === '') return fallback;
      const parsed = JSON.parse(raw);
      return parsed === null || parsed === undefined ? fallback : parsed;
    } catch (e) {
      return fallback;
    }
  }
  function saveJSON(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  // ---------- Settings ----------
  function getSettings() {
    let s = loadJSON(cfg.KEYS.settings, null) || {};
    // 与默认值合并，保证缺字段也能复位
    const merged = Object.assign({}, cfg.DEFAULT_SETTINGS, s);
    saveJSON(cfg.KEYS.settings, merged);
    return merged;
  }
  function saveSettings(settings) {
    return saveJSON(cfg.KEYS.settings, settings);
  }
  function updateSetting(key, value) {
    const s = getSettings();
    s[key] = value;
    saveSettings(s);
    return s;
  }
  function resetSettings() {
    const d = Object.assign({}, cfg.DEFAULT_SETTINGS);
    saveJSON(cfg.KEYS.settings, d);
    return d;
  }

  // ---------- Ledger ----------
  function getLedger() {
    return loadJSON(cfg.KEYS.ledger, []) || [];
  }
  function saveLedger(records) {
    return saveJSON(cfg.KEYS.ledger, Array.isArray(records) ? records : []);
  }

  // ---------- Calibration（智能实测模型样本） ----------
  function getCalibration() {
    return loadJSON(cfg.KEYS.calibration, { samples: [], model: null }) || { samples: [], model: null };
  }
  function saveCalibration(cal) {
    if (!cal || !Array.isArray(cal.samples)) cal = { samples: [], model: null };
    return saveJSON(cfg.KEYS.calibration, cal);
  }

  // ---------- 数据导出 / 恢复 ----------
  function exportAll() {
    return {
      version: 2,
      exportedAt: new Date().toISOString(),
      settings: getSettings(),
      ledger: getLedger(),
      calibration: getCalibration()
    };
  }
  function importAll(data) {
    if (!data || typeof data !== 'object') return false;
    if (!data.version) return false;
    if (data.settings && typeof data.settings === 'object') saveSettings(data.settings);
    if (Array.isArray(data.ledger)) saveLedger(data.ledger);
    if (data.calibration && Array.isArray(data.calibration.samples)) saveCalibration(data.calibration);
    return true;
  }

  global.E7Storage = {
    loadJSON: loadJSON,
    saveJSON: saveJSON,
    getSettings: getSettings,
    saveSettings: saveSettings,
    updateSetting: updateSetting,
    resetSettings: resetSettings,
    getLedger: getLedger,
    saveLedger: saveLedger,
    getCalibration: getCalibration,
    saveCalibration: saveCalibration,
    exportAll: exportAll,
    importAll: importAll
  };
})(typeof window !== 'undefined' ? window : globalThis);

if (typeof module !== 'undefined' && module.exports) {
  const w = (typeof window !== 'undefined' ? window : globalThis);
  module.exports = {
    loadJSON: w.E7Storage.loadJSON,
    saveJSON: w.E7Storage.saveJSON,
    getSettings: w.E7Storage.getSettings,
    saveSettings: w.E7Storage.saveSettings,
    getLedger: w.E7Storage.getLedger,
    importAll: w.E7Storage.importAll
  };
}