/* SJIM Admin — grafik dashboard (ApexCharts, file lokal di assets/vendor) */
(function () {
  'use strict';

  var FONT = 'Inter, ui-sans-serif, system-ui, sans-serif';
  var GRID = '#232329';
  var MUTED = '#8e8e98';
  var TEXT = '#f4f4f5';
  var SURFACE = '#111114';

  function chartData(el, key) {
    try {
      return JSON.parse(el.dataset[key] || '[]');
    } catch (e) {
      return [];
    }
  }

  function rupiah(v) {
    return 'Rp' + Number(v).toLocaleString('id-ID');
  }

  function shortRupiah(v) {
    var n = Math.round(v);
    if (n >= 1000000) return 'Rp' + (n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1) + 'jt';
    if (n >= 1000) return 'Rp' + Math.round(n / 1000) + 'rb';
    return 'Rp' + n;
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!window.ApexCharts) return;

    var stockEl = document.querySelector('#stockByGameChart');
    if (stockEl) {
      new ApexCharts(stockEl, {
        chart: { type: 'bar', height: 280, toolbar: { show: false }, fontFamily: FONT, parentHeightOffset: 0, background: 'transparent' },
        series: [{ name: 'Nilai stok', data: chartData(stockEl, 'values') }],
        xaxis: {
          categories: chartData(stockEl, 'labels'),
          axisBorder: { show: false },
          axisTicks: { show: false },
          labels: { style: { colors: MUTED, fontSize: '12px' } },
        },
        yaxis: {
          labels: {
            style: { colors: MUTED, fontSize: '12px' },
            formatter: shortRupiah,
          },
        },
        colors: ['#e4e4e7'],
        plotOptions: { bar: { columnWidth: '38%', borderRadius: 4, borderRadiusApplication: 'end' } },
        grid: { borderColor: GRID, strokeDashArray: 3, padding: { left: 4, right: 4 } },
        dataLabels: { enabled: false },
        theme: { mode: 'dark' },
        tooltip: { theme: 'dark', y: { formatter: rupiah } },
      }).render();
    }

    var statusEl = document.querySelector('#statusChart');
    if (statusEl) {
      new ApexCharts(statusEl, {
        chart: { type: 'donut', height: 280, fontFamily: FONT, parentHeightOffset: 0, background: 'transparent' },
        series: chartData(statusEl, 'values'),
        labels: chartData(statusEl, 'labels'),
        colors: ['#22c55e', '#f43f5e'],
        stroke: { colors: [SURFACE], width: 3 },
        legend: { position: 'bottom', labels: { colors: MUTED }, fontSize: '12px' },
        theme: { mode: 'dark' },
        dataLabels: { enabled: false },
        plotOptions: {
          pie: {
            donut: {
              size: '72%',
              labels: {
                show: true,
                total: {
                  show: true,
                  label: 'Total',
                  color: MUTED,
                  fontSize: '12px',
                  formatter: function (w) { return w.globals.seriesTotals.reduce(function (a, b) { return a + b; }, 0); },
                },
                value: { color: TEXT, fontSize: '22px', fontWeight: 600 },
              },
            },
          },
        },
        tooltip: { theme: 'dark' },
      }).render();
    }

    var gaugeEl = document.querySelector('#discountGaugeChart');
    if (gaugeEl) {
      new ApexCharts(gaugeEl, {
        chart: { type: 'radialBar', height: 280, fontFamily: FONT, background: 'transparent' },
        series: [Number(gaugeEl.dataset.value || 0)],
        labels: ['Rata-rata diskon'],
        colors: ['#e4e4e7'],
        stroke: { lineCap: 'round' },
        plotOptions: {
          radialBar: {
            hollow: { size: '68%' },
            track: { background: '#232329' },
            dataLabels: {
              name: { show: true, color: MUTED, fontSize: '12px', offsetY: 22 },
              value: { color: TEXT, fontSize: '26px', fontWeight: 600, offsetY: -14 },
            },
          },
        },
        theme: { mode: 'dark' },
      }).render();
    }

    var topEl = document.querySelector('#topProductsChart');
    if (topEl) {
      new ApexCharts(topEl, {
        chart: { type: 'bar', height: 280, toolbar: { show: false }, fontFamily: FONT, parentHeightOffset: 0, background: 'transparent' },
        series: [{ name: 'Harga', data: chartData(topEl, 'values') }],
        xaxis: {
          categories: chartData(topEl, 'labels'),
          axisBorder: { show: false },
          axisTicks: { show: false },
          labels: {
            style: { colors: MUTED, fontSize: '12px' },
            formatter: shortRupiah,
          },
        },
        yaxis: { labels: { style: { colors: '#d4d4d8', fontSize: '12px' } } },
        colors: ['#a1a1aa'],
        plotOptions: { bar: { horizontal: true, barHeight: '48%', borderRadius: 4, borderRadiusApplication: 'end' } },
        dataLabels: { enabled: false },
        legend: { show: false },
        grid: { borderColor: GRID, strokeDashArray: 3 },
        theme: { mode: 'dark' },
        tooltip: { theme: 'dark', y: { formatter: rupiah } },
      }).render();
    }

    var revenueEl = document.querySelector('#revenueChart');
    if (revenueEl) {
      new ApexCharts(revenueEl, {
        chart: { type: 'area', height: 280, toolbar: { show: false }, fontFamily: FONT, parentHeightOffset: 0, background: 'transparent' },
        series: [{ name: 'Penghasilan', data: chartData(revenueEl, 'values') }],
        xaxis: {
          categories: chartData(revenueEl, 'labels'),
          axisBorder: { show: false },
          axisTicks: { show: false },
          labels: { style: { colors: MUTED, fontSize: '11px' }, hideOverlappingLabels: true },
        },
        yaxis: {
          labels: {
            style: { colors: MUTED, fontSize: '12px' },
            formatter: shortRupiah,
          },
        },
        colors: ['#22c55e'],
        stroke: { curve: 'straight', width: 2 },
        fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.18, opacityTo: 0.0, stops: [0, 100] } },
        grid: { borderColor: GRID, strokeDashArray: 3 },
        dataLabels: { enabled: false },
        theme: { mode: 'dark' },
        tooltip: { theme: 'dark', y: { formatter: rupiah } },
      }).render();
    }
  });
})();
