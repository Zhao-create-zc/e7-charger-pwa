/**
 * calculator.js — 纯计算逻辑（禁止操作 DOM，无依赖，可单元测试）
 */
(function (global) {
  'use strict';

  // SOC 校验：必须 0~100
  function validateSoc(v) {
    if (typeof v !== 'number' || isNaN(v)) return false;
    return v >= 0 && v <= 100;
  }

  // 放电? 结束电量 < 起始电量
  function isDischarge(startSoc, endSoc) {
    return endSoc < startSoc;
  }
  function deltaSocOf(startSoc, endSoc) {
    return Math.abs(endSoc - startSoc);
  }

  // 理论模型：按容量×SOC差，再除以(1-损耗率)得到电表计费电量
  function calculateTheoreticalCharge({ startSoc, endSoc, batteryCapacity, lossRate, price }) {
    if (!validateSoc(startSoc) || !validateSoc(endSoc)) return null;
    if (startSoc === endSoc) return null;
    if (!(batteryCapacity > 0)) return null;
    const d = Math.abs(endSoc - startSoc);
    const batteryKwh = batteryCapacity * d / 100;
    const meterKwh = batteryKwh / (1 - lossRate);
    const totalCost = meterKwh * price;
    return { deltaSoc: d, batteryKwh, meterKwh, totalCost };
  }

  // 实测智能模型：电表预计电量 = SOC差 × 每1%SOC的kWh中位数；电池侧不可直接反推（含损耗）
  function calculateSmartCharge({ startSoc, endSoc, medianKwhPerSoc, price }) {
    if (!validateSoc(startSoc) || !validateSoc(endSoc)) return null;
    if (startSoc === endSoc) return null;
    if (!(medianKwhPerSoc >= 0)) return null;
    const d = Math.abs(endSoc - startSoc);
    const meterKwh = d * medianKwhPerSoc;
    const totalCost = meterKwh * price;
    return { deltaSoc: d, batteryKwh: null, meterKwh, totalCost };
  }

  // 每公里电费
  function calculateCostPerKm(totalCost, distance) {
    if (!(totalCost >= 0) || !(distance > 0)) return null;
    return totalCost / distance;
  }
  // 每百公里电费
  function calculateCostPer100Km(totalCost, distance) {
    if (!(totalCost >= 0) || !(distance > 0)) return null;
    return totalCost / distance * 100;
  }
  // 每百公里耗电（电网侧，基于真实电表度数）
  function calculateKwhPer100Km(meterKwh, distance) {
    if (!(meterKwh >= 0) || !(distance > 0)) return null;
    return meterKwh / distance * 100;
  }

  // 实测样本系数：实际电表度数 / SOC增加量（deltaSoc>0）
  function sampleCoefficient(actualMeterKwh, deltaSoc) {
    if (!(actualMeterKwh > 0) || !(deltaSoc > 0)) return null;
    return actualMeterKwh / deltaSoc;
  }

  global.E7Calculator = {
    validateSoc,
    isDischarge,
    deltaSocOf,
    calculateTheoreticalCharge,
    calculateSmartCharge,
    calculateCostPerKm,
    calculateCostPer100Km,
    calculateKwhPer100Km,
    sampleCoefficient
  };
})(typeof window !== 'undefined' ? window : globalThis);

if (typeof module !== 'undefined' && module.exports) {
  const w = (typeof window !== 'undefined' ? window : globalThis);
  module.exports = w.E7Calculator;
}