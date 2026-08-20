/**
 * config.js — 全局配置与常量（无依赖）
 * 领汇 E7 用车助手 V2
 * 采用全局对象形式，兼容 file:// 直接打开与 Capacitor 打包。
 */
(function (global) {
  'use strict';

  const APP_VERSION = '2.0.0';

  const DEFAULT_SETTINGS = {
    batteryCapacity: 57.6,
    lossRate: 0.118,
    defaultPrice: null,
    calculationMode: 'auto',   // 'auto' | 'smart' | 'theoretical'
    theme: 'system',           // 'system' | 'light' | 'dark'
    defaultStation: '',
    version: 1
  };

  // 计算模型阈值（智能实测模型）
  const MODEL_LIMITS = {
    medianMinSamples: 3,   // 自动模式下，样本 >= 3 才启用实测模型
    callTrendHighQuality: 20,   // SOC 差 >= 20% 视为高质量样本
    minDeltaSoc: 5,        // SOC 差 < 5 提示谨慎
    maxSample: 200
  };

  // localStorage Key
  const KEYS = {
    settings: 'e7_settings_v1',
    ledger: 'e7_charge_ledger_v2',
    calibration: 'e7_calibration_v2',
    legacyHistory: 'e7_history_v1'
  };

  // 消耗侧语义（放电模式文案）
  const DISCHARGE_LABELS = {
    title: '⚡ 领汇E7 耗电费用计算器',
    bvLabel: '放电区间',
    s1: '① 本段电池耗电',
    s2: '② 补回预计需电',
    s3: '③ 补电预计成本'
  };
  const CHARGE_LABELS = {
    title: '⚡ 领汇E7 充电费用计算器',
    bvLabel: '充电区间',
    s1: '① 电池充入电量',
    s2: '② 电表计费电量',
    s3: '③ 预估总费用'
  };

  global.E7Config = {
    APP_VERSION: APP_VERSION,
    DEFAULT_SETTINGS: DEFAULT_SETTINGS,
    KEYS: KEYS,
    MODEL_LIMITS: MODEL_LIMITS,
    DISCHARGE_LABELS: DISCHARGE_LABELS,
    CHARGE_LABELS: CHARGE_LABELS
  };
})(typeof window !== 'undefined' ? window : globalThis);

// Node/测试环境导出
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    DEFAULT_SETTINGS: (typeof window !== 'undefined' ? window.E7Config.DEFAULT_SETTINGS : globalThis.E7Config.DEFAULT_SETTINGS),
    KEYS: (typeof window !== 'undefined' ? window.E7Config.KEYS : globalThis.E7Config.KEYS)
  };
}