import Alpine from 'alpinejs';
import ApexCharts from 'apexcharts';

window.Alpine = Alpine;

Alpine.data('dropdown', () => ({
    open: false,
    toggle() {
        this.open = !this.open;
    },
    close() {
        this.open = false;
    },
}));

document.addEventListener('alpine:init', () => {
    Alpine.store('sidebar', {
        isMobileOpen: false,
        toggleMobileOpen() {
            this.isMobileOpen = !this.isMobileOpen;
        },
        setMobileOpen(val) {
            this.isMobileOpen = val;
        },
    });
});

Alpine.start();

function chartData(el, key) {
    try {
        return JSON.parse(el.dataset[key] || '[]');
    } catch (e) {
        return [];
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const stockEl = document.querySelector('#stockByGameChart');
    if (stockEl) {
        new ApexCharts(stockEl, {
            chart: { type: 'bar', height: 300, toolbar: { show: false }, fontFamily: 'Outfit, sans-serif', parentHeightOffset: 0 },
            series: [{ name: 'Nilai stok', data: chartData(stockEl, 'values') }],
            xaxis: {
                categories: chartData(stockEl, 'labels'),
                axisBorder: { show: false },
                axisTicks: { show: false },
                labels: { style: { colors: '#98a2b3', fontSize: '12px' } },
            },
            yaxis: {
                labels: {
                    style: { colors: '#98a2b3', fontSize: '12px' },
                    formatter: (v) => 'Rp' + Math.round(v).toLocaleString('id-ID'),
                },
            },
            colors: ['#465fff'],
            fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 1, opacityTo: 0.75, stops: [0, 100] } },
            plotOptions: { bar: { columnWidth: '42%', borderRadius: 8, borderRadiusApplication: 'end' } },
            grid: { borderColor: '#1d2939', strokeDashArray: 4, padding: { left: 8, right: 8 } },
            dataLabels: { enabled: false },
            theme: { mode: 'dark' },
            tooltip: { theme: 'dark', y: { formatter: (v) => 'Rp' + Number(v).toLocaleString('id-ID') } },
        }).render();
    }

    const statusEl = document.querySelector('#statusChart');
    if (statusEl) {
        new ApexCharts(statusEl, {
            chart: { type: 'donut', height: 300, fontFamily: 'Outfit, sans-serif', parentHeightOffset: 0 },
            series: chartData(statusEl, 'values'),
            labels: chartData(statusEl, 'labels'),
            colors: ['#465fff', '#f04438'],
            stroke: { colors: ['#101828'] },
            legend: { position: 'bottom', labels: { colors: '#98a2b3' } },
            theme: { mode: 'dark' },
            dataLabels: { enabled: false },
            plotOptions: {
                pie: {
                    donut: {
                        size: '68%',
                        labels: {
                            show: true,
                            total: {
                                show: true,
                                label: 'Total Produk',
                                color: '#98a2b3',
                                fontSize: '13px',
                                formatter: (w) => w.globals.seriesTotals.reduce((a, b) => a + b, 0),
                            },
                            value: { color: '#f2f4f7', fontSize: '24px', fontWeight: 600 },
                        },
                    },
                },
            },
            tooltip: { theme: 'dark' },
        }).render();
    }

    const gaugeEl = document.querySelector('#discountGaugeChart');
    if (gaugeEl) {
        new ApexCharts(gaugeEl, {
            chart: { type: 'radialBar', height: 300, fontFamily: 'Outfit, sans-serif' },
            series: [Number(gaugeEl.dataset.value || 0)],
            labels: ['Rata-rata diskon'],
            colors: ['#465fff'],
            fill: { type: 'gradient', gradient: { shade: 'dark', type: 'horizontal', gradientToColors: ['#7592ff'], stops: [0, 100] } },
            stroke: { lineCap: 'round' },
            plotOptions: {
                radialBar: {
                    hollow: { size: '62%' },
                    track: { background: '#1d2939' },
                    dataLabels: {
                        name: { show: true, color: '#98a2b3', fontSize: '13px', offsetY: 24 },
                        value: { color: '#f2f4f7', fontSize: '28px', fontWeight: 600, offsetY: -16 },
                        dropShadow: { enabled: false },
                    },
                },
            },
            theme: { mode: 'dark' },
        }).render();
    }

    const topEl = document.querySelector('#topProductsChart');
    if (topEl) {        new ApexCharts(topEl, {
            chart: { type: 'bar', height: 300, toolbar: { show: false }, fontFamily: 'Outfit, sans-serif', parentHeightOffset: 0 },
            series: [{ name: 'Harga', data: chartData(topEl, 'values') }],
            xaxis: {
                categories: chartData(topEl, 'labels'),
                axisBorder: { show: false },
                axisTicks: { show: false },
                labels: {
                    style: { colors: '#98a2b3', fontSize: '12px' },
                    formatter: (v) => 'Rp' + Math.round(Number(v)).toLocaleString('id-ID'),
                },
            },
            yaxis: { labels: { style: { colors: '#98a2b3', fontSize: '12px' } } },
            colors: ['#465fff', '#7a5af8', '#12b76a', '#f79009', '#f04438'],
            plotOptions: { bar: { horizontal: true, barHeight: '55%', borderRadius: 6, borderRadiusApplication: 'end', distributed: true } },
            dataLabels: { enabled: false },
            legend: { show: false },
            grid: { borderColor: '#1d2939', strokeDashArray: 4 },
            theme: { mode: 'dark' },
            tooltip: { theme: 'dark', y: { formatter: (v) => 'Rp' + Number(v).toLocaleString('id-ID') } },
        }).render();
    }

    const revenueEl = document.querySelector('#revenueChart');
    if (revenueEl) {
        new ApexCharts(revenueEl, {
            chart: { type: 'area', height: 300, toolbar: { show: false }, fontFamily: 'Outfit, sans-serif', parentHeightOffset: 0 },
            series: [{ name: 'Penghasilan', data: chartData(revenueEl, 'values') }],
            xaxis: {
                categories: chartData(revenueEl, 'labels'),
                axisBorder: { show: false },
                axisTicks: { show: false },
                labels: { style: { colors: '#98a2b3', fontSize: '11px' }, hideOverlappingLabels: true },
            },
            yaxis: {
                labels: {
                    style: { colors: '#98a2b3', fontSize: '12px' },
                    formatter: (v) => 'Rp' + Math.round(v).toLocaleString('id-ID'),
                },
            },
            colors: ['#465fff'],
            stroke: { curve: 'smooth', width: 2 },
            fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.45, opacityTo: 0.05, stops: [0, 100] } },
            grid: { borderColor: '#1d2939', strokeDashArray: 4 },
            dataLabels: { enabled: false },
            theme: { mode: 'dark' },
            tooltip: { theme: 'dark', y: { formatter: (v) => 'Rp' + Number(v).toLocaleString('id-ID') } },
        }).render();
    }
});
