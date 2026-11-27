(() => {
  "use strict";

  const restingVoltage = -65;
  const thresholdVoltage = -50;
  const totalTime = 120;
  const pulseStart = 24;
  const pulseEnd = 59;
  const playbackTime = 2600;
  const spikeShape = [-28, 18, 27, 14, -14, -47, -67, -75, -73, -70, -68, -66, restingVoltage];
  const membraneResponse = 1 - Math.exp(-1 / 14);

  // Use passive charging and a schematic spike shape to illustrate the threshold.
  function simulate(hasChR2, strength) {
    const voltages = [restingVoltage];
    const spikes = [];
    let voltage = restingVoltage;
    let spikeStep = -1;

    for (let time = 1; time <= totalTime; time += 1) {
      if (spikeStep >= 0) {
        voltage = spikeShape[spikeStep];
        spikeStep += 1;
        if (spikeStep === spikeShape.length) spikeStep = -1;
      } else {
        const lightGatesCurrent = hasChR2 && time >= pulseStart && time < pulseEnd;
        const equilibrium = restingVoltage + (lightGatesCurrent ? 34 * strength / 100 : 0);
        voltage += (equilibrium - voltage) * membraneResponse;
        if (voltage >= thresholdVoltage) {
          spikes.push(time);
          voltage = thresholdVoltage;
          spikeStep = 0;
        }
      }
      voltages.push(voltage);
    }

    return { voltages, spikes };
  }

  function attachLab(lab) {
    const chart = lab.querySelector("[data-lab-chart]");
    const pulse = lab.querySelector("[data-lab-pulse]");
    const status = lab.querySelector("[data-lab-status]");
    const resetButton = lab.querySelector("[data-lab-reset]");
    const strengthInput = lab.querySelector("[data-lab-strength]");
    const strengthValue = lab.querySelector("[data-lab-strength-value]");
    const lightValue = lab.querySelector("[data-lab-light]");
    const context = chart?.getContext("2d");
    if (!context || !pulse || !status) return;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const colors = getComputedStyle(chart);
    const textColor = colors.getPropertyValue("--lab-text").trim() || "#a8bec9";
    const gridColor = colors.getPropertyValue("--lab-grid").trim() || "#2a4655";
    const lightColor = colors.getPropertyValue("--lab-light").trim() || "#68aaff";
    const thresholdColor = colors.getPropertyValue("--lab-threshold").trim() || "#f3b078";
    const traceColor = colors.getPropertyValue("--lab-trace").trim() || "#73ead1";
    const height = 252;
    let width = 660;
    let pixelRatio = 1;
    let frame = 0;
    let time = totalTime;
    let result = simulate(false, 0);
    let playing = false;
    let hasRun = false;

    const numericStrength = () => Number(strengthInput?.value ?? 70);
    const numericLabel = (value) => String(value).replace("-", "−");

    function drawChart() {
      const left = 49;
      const right = width - 15;
      const top = 31;
      const bottom = 204;
      const x = (sample) => left + sample / totalTime * (right - left);
      const y = (voltage) => top + (35 - voltage) / 115 * (bottom - top);

      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.clearRect(0, 0, width, height);
      context.font = '12px system-ui, "Microsoft YaHei", sans-serif';
      context.textBaseline = "middle";
      context.textAlign = "left";
      context.fillStyle = textColor;
      context.fillText("膜电位（mV）", left, 14);

      context.fillStyle = lightColor;
      context.globalAlpha = 0.13;
      context.fillRect(x(pulseStart), top, x(pulseEnd) - x(pulseStart), bottom - top);
      context.globalAlpha = 1;
      context.textAlign = "center";
      const pulseLabel = numericStrength() === 0 ? "无照光" : hasRun ? "光脉冲" : "预定照光";
      context.fillText(pulseLabel, (x(pulseStart) + x(pulseEnd)) / 2, top + 12);

      context.lineWidth = 1;
      context.textAlign = "right";
      for (const voltage of [30, 0, thresholdVoltage, restingVoltage, -80]) {
        const lineY = y(voltage);
        const isThreshold = voltage === thresholdVoltage;
        context.strokeStyle = isThreshold ? thresholdColor : gridColor;
        context.fillStyle = isThreshold ? thresholdColor : textColor;
        context.setLineDash(isThreshold ? [5, 5] : []);
        context.beginPath();
        context.moveTo(left, lineY);
        context.lineTo(right, lineY);
        context.stroke();
        context.fillText(numericLabel(voltage), left - 8, lineY);
      }
      context.setLineDash([]);
      context.fillStyle = thresholdColor;
      context.fillText("阈值", right, y(thresholdVoltage) - 10);

      context.fillStyle = textColor;
      context.textAlign = "center";
      const tickStep = width < 450 ? 30 : 20;
      for (let tick = 0; tick <= totalTime; tick += tickStep) {
        context.fillText(String(tick), x(tick), bottom + 15);
      }
      context.textAlign = "right";
      context.fillText("时间（ms）", right, height - 11);

      context.strokeStyle = traceColor;
      context.lineWidth = 2.5;
      context.lineJoin = "round";
      context.lineCap = "round";
      context.beginPath();
      context.moveTo(x(0), y(result.voltages[0]));
      for (let sample = 1; sample <= time; sample += 1) {
        context.lineTo(x(sample), y(result.voltages[sample]));
      }
      context.stroke();

      context.fillStyle = traceColor;
      context.beginPath();
      context.arc(x(time), y(result.voltages[time]), 3.5, 0, 2 * Math.PI);
      context.fill();
    }

    function resizeChart() {
      width = Math.round(chart.getBoundingClientRect().width) || 660;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 3);
      const bitmapWidth = Math.round(width * pixelRatio);
      const bitmapHeight = Math.round(height * pixelRatio);
      if (chart.width !== bitmapWidth) chart.width = bitmapWidth;
      if (chart.height !== bitmapHeight) chart.height = bitmapHeight;
      drawChart();
    }

    function render() {
      const lightOn = playing && numericStrength() > 0 && time >= pulseStart && time < pulseEnd;
      lab.dataset.light = lightOn ? "on" : "off";
      if (lightValue) lightValue.textContent = lightOn ? "蓝光开启" : "蓝光关闭";
      drawChart();
    }

    function clearTrace() {
      cancelAnimationFrame(frame);
      playing = false;
      hasRun = false;
      pulse.disabled = false;
      lab.dataset.condition = lab.querySelector("[data-lab-condition]:checked")?.value || "chr2";
      if (strengthValue) strengthValue.textContent = `${numericStrength()}%`;
      time = totalTime;
      result = simulate(false, 0);
      status.textContent = "选择条件，再发出一次光脉冲。";
      render();
    }

    function play() {
      const strength = numericStrength();
      const hasChR2 = lab.dataset.condition === "chr2";
      result = simulate(hasChR2, strength);
      time = 0;
      playing = true;
      hasRun = true;
      pulse.disabled = true;
      status.textContent = "正在播放示意曲线…";
      render();

      function finish() {
        time = totalTime;
        playing = false;
        pulse.disabled = false;
        render();
        if (strength === 0) {
          status.textContent = "光刺激强度为零，膜电位维持在示意静息值。";
        } else if (!hasChR2) {
          status.textContent = "无 ChR2 的对照组在本模型中保持静息。";
        } else if (!result.spikes.length) {
          status.textContent = "膜电位升高，仍低于示意阈值，未触发放电。";
        } else {
          status.textContent = `膜电位达到示意阈值，产生 ${result.spikes.length} 次动作电位。`;
        }
      }

      if (reducedMotion.matches) {
        finish();
        return;
      }

      const startTime = performance.now();
      function animate(now) {
        const fraction = (now - startTime) / playbackTime;
        if (fraction >= 1) {
          finish();
          return;
        }
        time = Math.max(0, Math.floor(fraction * totalTime));
        render();
        frame = requestAnimationFrame(animate);
      }
      frame = requestAnimationFrame(animate);
    }

    pulse.addEventListener("click", play);
    resetButton?.addEventListener("click", () => {
      lab.querySelector("[data-lab-condition][value='chr2']").checked = true;
      if (strengthInput) strengthInput.value = strengthInput.defaultValue;
      clearTrace();
    });
    strengthInput?.addEventListener("input", clearTrace);
    lab.querySelectorAll("[data-lab-condition]").forEach((input) => input.addEventListener("change", clearTrace));
    resizeChart();
    new ResizeObserver(resizeChart).observe(chart);
    clearTrace();
  }

  function initialize() {
    document.querySelectorAll("[data-lab]").forEach(attachLab);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  } else {
    initialize();
  }
})();
