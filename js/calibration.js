/**
 * calibration.js — 智能实测模型：样本处理 / 中位数 / 均值 / 模型生成 / 可信度
 * 纯逻辑，无 DOM。依赖 E7Calculator.sampleCoefficient 思路（自带实现以避免耦合）。
 */
(function (global) {
  'use strict';

  // 中位数（更抗异常值）
  function median(arr) {
    if (!Array.isArray(arr) || arr.length === 0) return null;
    const sorted = arr.slice().filter(n => typeof n === 'number' && !isNaN(n)).sort((a, b) => a - b);
    if (sorted.length === 0) return null;
    const mid = Math.floor(sorted.length / 2);
    if (sorted.length % 2 === 1) return sorted[mid];
    return (sorted[mid - 1] + sorted[mid]) / 2;
  }

  function mean(arr) {
    if (!Array.isArray(arr) || arr.length === 0) return null;
    const nums = arr.filter(n => typeof n === 'number' && !isNaN(n));
    if (nums.length === 0) return null;
    return nums.reduce((s, n) => s + n, 0) / nums.length;
  }

  // 由一条样本计算每 1% SOC 的 kWh
  function calculateSampleCoefficient({ actualMeterKwh: actualMeterKwh, deltaSoc: deltaSoc }) {
    if (!(actualMeterKwh > 0) || !(deltaSoc > 0)) return null;
    return actualMeterKwh / deltaSoc;
  }

  // 由样本数组重建模型（使用中位数作为主模型）
  function buildCalibrationModel(samples) {
    if (!Array.isArray(samples)) samples = [];
    const coeffs = samples
      .map(s => s.kwhPerSoc)
      .filter(n => typeof n === 'number' && !isNaN(n) && n > 0);
    const count = coeffs.length;
    if (count === 0) return null;
    const medianKwhPerSoc = median(coeffs);
    const meanKwhPerSoc = mean(coeffs);
    // opt: 剔除明显离群值（>3倍中位数或<中位数/3）后再取均值——保守，仅用于统计均值
    return {
      sampleCount: count,
      medianKwhPerSoc: medianKwhPerSoc,
      meanKwhPerSoc: meanKwhPerSoc,
      lastUpdated: new Date().toISOString()
    };
  }

  // 可信度：0 / 1-2 较低 / 3-4 中 / >=5 高
  function getModelConfidence(sampleCount) {
    if (!sampleCount || sampleCount <= 0) return { level: 0, label: '无' };
    if (sampleCount === 1 || sampleCount === 2) return { level: 1, label: '较低' };
    if (sampleCount === 3 || sampleCount === 4) return { level: 2, label: '中' };
    return { level: 3, label: '高' };
  }

  // 状态文案
  function modelStatus(sampleCount) {
    if (sampleCount === 0) return '暂无实测数据，正在使用理论模型';
    if (sampleCount <= 2) return '实测模型数据较少，结果仅供参考';
    if (sampleCount <= 4) return '实测模型 · 可信度：中';
    return '实测模型 · 可信度：高';
  }

  global.E7Calibration = {
    median,
    mean,
    calculateSampleCoefficient,
    buildCalibrationModel,
    getModelConfidence,
    modelStatus
  };
})(typeof window !== 'undefined' ? window : globalThis);

if (typeof module !== 'undefined' && module.exports) {
  const w = (typeof window !== 'undefined' ? window : globalThis);
  module.exports = w.E7Calibration;
}