<template>
  <div class="space-y-6">
    <!-- Quick Stats Cards (KPI Grid) -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <div v-for="card in kpiCards" :key="card.title" class="premium-card p-6 flex items-center justify-between">
        <div class="space-y-2">
          <p class="text-sm font-semibold text-slate-400">{{ card.title }}</p>
          <p class="text-3xl font-extrabold text-slate-800 tracking-tight">{{ card.value }}</p>
          <div class="flex items-center gap-1.5 text-xs">
            <span :class="card.trendClass" class="font-bold flex items-center">
              {{ card.trendText }}
            </span>
            <span class="text-slate-400">对比昨日</span>
          </div>
        </div>
        <div class="w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner" :class="card.iconBg">
          <el-icon class="text-2xl" :class="card.iconColor"><component :is="card.icon" /></el-icon>
        </div>
      </div>
    </div>

    <!-- Charts Section -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Line Chart: Sales & Orders Trend -->
      <div class="lg:col-span-2 premium-card p-6 flex flex-col min-h-[420px]">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-base font-bold text-slate-800">业务增长走势</h3>
            <p class="text-xs text-slate-400 mt-1">近7日完单金额与下单量增长轨迹</p>
          </div>
          <el-radio-group v-model="chartMetric" size="small" class="theme-radio-group">
            <el-radio-button label="sales">营业额 (元)</el-radio-button>
            <el-radio-button label="orders">订单量 (单)</el-radio-button>
          </el-radio-group>
        </div>
        <!-- ECharts container -->
        <div class="flex-1 min-h-[300px] w-full" ref="trendChartRef"></div>
      </div>

      <!-- Doughnut Chart: Order Status Distribution -->
      <div class="premium-card p-6 flex flex-col min-h-[420px]">
        <div>
          <h3 class="text-base font-bold text-slate-800">配送状态占比</h3>
          <p class="text-xs text-slate-400 mt-1">今日实时配送生命周期分流统计</p>
        </div>
        <!-- ECharts container -->
        <div class="flex-1 min-h-[300px] w-full mt-4" ref="statusChartRef"></div>
      </div>
    </div>

    <!-- Lower Panels: Top Merchant Ranking & Recent Orders -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Left: Recent Orders Table -->
      <div class="lg:col-span-2 premium-card p-6 flex flex-col">
        <div class="flex items-center justify-between mb-4 border-b border-slate-50 pb-3">
          <div>
            <h3 class="text-base font-bold text-slate-800">最新订单动态</h3>
            <p class="text-xs text-slate-400 mt-1">全网实时产生的末端外卖订单流</p>
          </div>
          <router-link to="/orders" class="text-xs font-bold text-amber-500 hover:text-amber-600 flex items-center gap-1">
            查看全部 <el-icon><ArrowRight /></el-icon>
          </router-link>
        </div>

        <el-table :data="recentOrders" style="width: 100%" size="default" v-loading="loading">
          <el-table-column prop="orderNo" label="订单号" width="150" show-overflow-tooltip>
            <template #default="scope">
              <span class="font-semibold text-slate-700">{{ scope.row.orderNo }}</span>
            </template>
          </el-table-column>
          <el-table-column label="店铺名称" min-width="140" show-overflow-tooltip>
            <template #default="scope">
              <span class="text-slate-600">{{ scope.row.shop?.name || '未知商铺' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="customerName" label="顾客" width="90">
            <template #default="scope">
              <div class="text-slate-700 font-medium">
                {{ scope.row.customerName }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="totalAmount" label="总额" width="90">
            <template #default="scope">
              <span class="font-bold text-slate-800">￥{{ scope.row.totalAmount }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100" align="center">
            <template #default="scope">
              <el-tag :type="getStatusTagType(scope.row.status)" size="small" effect="light" class="rounded-lg">
                {{ getStatusLabel(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- Right: Shop Ranking List -->
      <div class="premium-card p-6 flex flex-col">
        <div class="mb-4 border-b border-slate-50 pb-3">
          <h3 class="text-base font-bold text-slate-800">营业名店排行</h3>
          <p class="text-xs text-slate-400 mt-1">基于历史成交总金额的前5大金牌商户</p>
        </div>

        <div class="flex-1 space-y-4 overflow-y-auto">
          <div v-for="(shop, index) in shopRanking" :key="shop.shopId" class="flex items-center justify-between py-2 border-b border-slate-50 last:border-0 hover:bg-amber-50/20 rounded-xl px-2 transition-colors duration-150">
            <div class="flex items-center gap-3">
              <!-- Trophy Rank -->
              <div class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-black" :class="getRankBadgeClass(index)">
                {{ index + 1 }}
              </div>
              <el-avatar :size="36" :src="shop.logo" class="flex-shrink-0" />
              <div class="min-w-0">
                <p class="text-sm font-bold text-slate-700 truncate w-36">{{ shop.name }}</p>
                <p class="text-xs text-slate-400 mt-0.5">{{ shop.orders }} 笔订单</p>
              </div>
            </div>
            <div class="text-right">
              <p class="text-sm font-black text-amber-600">￥{{ shop.sales }}</p>
              <p class="text-[10px] text-slate-400 mt-0.5">累计营业额</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, watch } from 'vue';
import { request } from '../utils/request';
import * as echarts from 'echarts';
import {
  Money,
  Document,
  Shop,
  Bicycle,
  ArrowRight,
  TrendingUp,
  TrendingDown
} from '@element-plus/icons-vue';

const loading = ref(false);
const recentOrders = ref([]);
const shopRanking = ref([]);

// KPI stats variables
const stats = reactive({
  totalRevenue: 0,
  todayRevenue: 0,
  totalOrders: 0,
  todayOrders: 0,
  activeShops: 0,
  activeRiders: 0,
  completionRate: 0
});

// KPI Grid Cards Config
const kpiCards = ref([
  {
    title: '今日营业额',
    value: '￥0.00',
    trendText: '+12.5%',
    trendClass: 'text-emerald-500',
    icon: Money,
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-500'
  },
  {
    title: '今日订单量',
    value: '0 单',
    trendText: '+8.2%',
    trendClass: 'text-emerald-500',
    icon: Document,
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-500'
  },
  {
    title: '在线营业商家',
    value: '0 家',
    trendText: '+1 家',
    trendClass: 'text-emerald-500',
    icon: Shop,
    iconBg: 'bg-purple-50',
    iconColor: 'text-purple-500'
  },
  {
    title: '在岗骑手人数',
    value: '0 人',
    trendText: '+10.0%',
    trendClass: 'text-emerald-500',
    icon: Bicycle,
    iconBg: 'bg-green-50',
    iconColor: 'text-green-500'
  }
]);

// Charts DOM references and instances
const trendChartRef = ref(null);
const statusChartRef = ref(null);
let trendChartInstance = null;
let statusChartInstance = null;
const chartMetric = ref('sales'); // sales / orders

const chartData = ref({
  dailyTrend: [],
  statusDistribution: {}
});

const getStatusLabel = (status) => {
  const labels = {
    pending: '待接单',
    accepted: '已接单',
    delivering: '配送中',
    completed: '已送达',
    cancelled: '已取消'
  };
  return labels[status] || status;
};

const getStatusTagType = (status) => {
  const types = {
    pending: 'warning',
    accepted: 'primary',
    delivering: 'info',
    completed: 'success',
    cancelled: 'danger'
  };
  return types[status] || 'info';
};

const getRankBadgeClass = (index) => {
  if (index === 0) return 'bg-amber-500 text-white shadow-sm';
  if (index === 1) return 'bg-slate-300 text-slate-800';
  if (index === 2) return 'bg-amber-700/60 text-amber-100';
  return 'bg-slate-100 text-slate-500';
};

// Initialize Trend EChart
const initTrendChart = () => {
  if (!trendChartRef.value) return;
  if (!trendChartInstance) {
    trendChartInstance = echarts.init(trendChartRef.value);
  }

  const xAxisData = chartData.value.dailyTrend.map(t => t.date);
  const seriesData = chartData.value.dailyTrend.map(t => 
    chartMetric.value === 'sales' ? t.sales : t.orders
  );

  const option = {
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '10%',
      containLabel: true
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(15, 23, 42, 0.9)',
      borderColor: 'rgba(15, 23, 42, 0.9)',
      textStyle: { color: '#f8fafc' },
      formatter: (params) => {
        const item = params[0];
        return `<div class="p-1">
          <p class="text-xs font-bold text-slate-400">${item.name}</p>
          <p class="text-sm mt-1 font-semibold">${chartMetric.value === 'sales' ? '销售额: ￥' : '订单量: '}<span class="text-amber-400 font-bold">${item.value}</span></p>
        </div>`;
      }
    },
    xAxis: {
      type: 'category',
      data: xAxisData,
      boundaryGap: false,
      axisLine: { lineStyle: { color: '#e2s8f0' } },
      axisLabel: { color: '#64748b', fontSize: 11 }
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      splitLine: { lineStyle: { color: '#f1f5f9' } },
      axisLabel: { color: '#64748b', fontSize: 11 }
    },
    series: [
      {
        data: seriesData,
        type: 'line',
        smooth: true,
        showSymbol: true,
        symbolSize: 6,
        itemStyle: { color: '#f59e0b', borderWidth: 2 },
        lineStyle: { width: 3.5 },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(245, 158, 11, 0.24)' },
            { offset: 1, color: 'rgba(245, 158, 11, 0.01)' }
          ])
        }
      }
    ]
  };

  trendChartInstance.setOption(option);
};

// Initialize Status Pie EChart
const initStatusChart = () => {
  if (!statusChartRef.value) return;
  if (!statusChartInstance) {
    statusChartInstance = echarts.init(statusChartRef.value);
  }

  const dist = chartData.value.statusDistribution;
  const pieData = [
    { value: dist.pending || 0, name: '待接单', itemStyle: { color: '#f59e0b' } },
    { value: dist.accepted || 0, name: '已接单', itemStyle: { color: '#3b82f6' } },
    { value: dist.delivering || 0, name: '配送中', itemStyle: { color: '#64748b' } },
    { value: dist.completed || 0, name: '已送达', itemStyle: { color: '#10b981' } },
    { value: dist.cancelled || 0, name: '已取消', itemStyle: { color: '#ef4444' } }
  ].filter(item => item.value > 0); // Hide empty slices

  const option = {
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(15, 23, 42, 0.9)',
      borderColor: 'rgba(15, 23, 42, 0.9)',
      textStyle: { color: '#f8fafc' },
      formatter: '{b}: <span class="text-amber-400 font-bold">{c} 单 ({d}%)</span>'
    },
    legend: {
      bottom: '0%',
      left: 'center',
      icon: 'circle',
      itemWidth: 10,
      itemHeight: 10,
      textStyle: { color: '#64748b', fontSize: 11 }
    },
    series: [
      {
        name: '订单状态',
        type: 'pie',
        radius: ['50%', '75%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 8,
          borderColor: '#ffffff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 14,
            fontWeight: 'bold',
            formatter: '{b}\n{c}单'
          }
        },
        labelLine: {
          show: false
        },
        data: pieData.length > 0 ? pieData : [{ value: 1, name: '暂无订单', itemStyle: { color: '#f1f5f9' } }]
      }
    ]
  };

  statusChartInstance.setOption(option);
};

// Load Stats & Charts from backend APIs
const loadDashboardData = async () => {
  loading.value = true;
  try {
    // 1. Load KPIs
    const statsRes = await request.get('/dashboard/stats');
    if (statsRes.success) {
      const data = statsRes.data;
      recentOrders.value = data.recentOrders;
      
      // Map stats
      stats.totalRevenue = data.kpis.totalRevenue;
      stats.todayRevenue = data.kpis.todayRevenue;
      stats.totalOrders = data.kpis.totalOrders;
      stats.todayOrders = data.kpis.todayOrders;
      stats.activeShops = data.kpis.activeShops;
      stats.activeRiders = data.kpis.activeRiders;
      stats.completionRate = data.kpis.completionRate;

      // Update KPI Cards UI Values
      kpiCards.value[0].value = `￥${stats.todayRevenue.toFixed(2)}`;
      kpiCards.value[1].value = `${stats.todayOrders} 单`;
      kpiCards.value[2].value = `${stats.activeShops} 家`;
      kpiCards.value[3].value = `${stats.activeRiders} 人`;
    }

    // 2. Load Charts
    const chartsRes = await request.get('/dashboard/charts');
    if (chartsRes.success) {
      chartData.value.dailyTrend = chartsRes.data.dailyTrend;
      chartData.value.statusDistribution = chartsRes.data.statusDistribution;
      shopRanking.value = chartsRes.data.shopRanking;

      // Draw Echarts
      initTrendChart();
      initStatusChart();
    }
  } catch (error) {
    console.error('Failed to load dashboard:', error);
  } finally {
    loading.value = false;
  }
};

// Handle window resizing to keep ECharts responsive
const handleResize = () => {
  trendChartInstance?.resize();
  statusChartInstance?.resize();
};

watch(chartMetric, () => {
  initTrendChart();
});

onMounted(() => {
  loadDashboardData();
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  trendChartInstance?.dispose();
  statusChartInstance?.dispose();
});
</script>

<style scoped>
.theme-radio-group :deep(.el-radio-button__orig-radio:checked + .el-radio-button__inner) {
  background-color: #f59e0b !important;
  border-color: #f59e0b !important;
}
</style>
