<template>
  <div class="space-y-6">
    <!-- Tabbed container -->
    <el-tabs v-model="activeTab" class="custom-tabs" @tab-change="handleTabChange">
      <!-- Tab 1: System Config Parameters -->
      <el-tab-pane name="params">
        <template #label>
          <span class="flex items-center gap-1.5 font-bold">
            <el-icon><Tools /></el-icon> 配送调度策略设置
          </span>
        </template>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Left Forms: Strategy Parameters -->
          <div class="lg:col-span-2 space-y-6">
            <div class="premium-card p-6">
              <h3 class="text-base font-bold text-slate-800 mb-6 border-b border-slate-50 pb-3 flex items-center gap-2">
                <span class="w-1 h-4 bg-amber-500 rounded-full"></span> 核心运营指标
              </h3>

              <el-form :model="settings" label-position="top" class="space-y-4" v-loading="loading">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <el-form-item label="默认全局起步配送费 (元)">
                    <el-input-number 
                      v-model="settings.delivery_fee" 
                      :precision="2" 
                      :step="0.5" 
                      :min="0" 
                      class="w-full" 
                      controls-position="right" 
                    />
                    <p class="text-[10px] text-slate-400 mt-1">发单时默认收取的每单运送基准价格</p>
                  </el-form-item>

                  <el-form-item label="限制最大服务派送半径 (千米)">
                    <el-input-number 
                      v-model="settings.delivery_radius" 
                      :precision="1" 
                      :step="0.5" 
                      :min="1" 
                      class="w-full" 
                      controls-position="right" 
                    />
                    <p class="text-[10px] text-slate-400 mt-1">控制商家到顾客之间允许派送的最远理论距离</p>
                  </el-form-item>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  <el-form-item label="平台客服咨询专线">
                    <el-input v-model="settings.service_phone" placeholder="例: 400-820-8209" prefix-icon="Headset" />
                    <p class="text-[10px] text-slate-400 mt-1">展示在骑手端与商家端底部的咨询客服电话</p>
                  </el-form-item>

                  <el-form-item label="AI 智能自动分单调度">
                    <div class="flex items-center h-10 px-4 border border-slate-200 rounded-xl justify-between">
                      <span class="text-xs text-slate-500">根据骑手负荷与距离自动派发</span>
                      <el-switch v-model="settings.isAutoDispatch" />
                    </div>
                    <p class="text-[10px] text-slate-400 mt-1">开启后，新订单将由平台智能算法自动指派，无需人工调度</p>
                  </el-form-item>
                </div>

                <el-form-item label="骑手端/商家端全局轮播广播通知">
                  <el-input 
                    v-model="settings.notice" 
                    type="textarea" 
                    :rows="3" 
                    placeholder="请输入需要广播的滚动横幅文字..." 
                  />
                  <p class="text-[10px] text-slate-400 mt-1">修改后，所有相关关联端都会实时置顶滚动展示此文案</p>
                </el-form-item>

                <!-- Actions -->
                <div class="pt-4 border-t border-slate-50 flex justify-end">
                  <el-button 
                    type="primary" 
                    class="h-11 px-6 rounded-xl font-bold" 
                    :loading="submitLoading"
                    @click="saveSettings"
                  >
                    保存运营配置
                  </el-button>
                </div>
              </el-form>
            </div>
          </div>

          <!-- Right: System specifications list -->
          <div class="space-y-6">
            <div class="premium-card p-6 bg-gradient-to-br from-slate-900 to-slate-950 text-white flex flex-col justify-between h-[360px]">
              <div class="space-y-4">
                <div class="flex items-center gap-2 text-amber-500">
                  <el-icon class="text-2xl"><Cpu /></el-icon>
                  <span class="text-sm font-black tracking-wider uppercase">平台运行参数</span>
                </div>
                <h4 class="text-xl font-bold tracking-tight">闪配侠调度核心 1.2.0</h4>
                <p class="text-xs text-slate-400 leading-relaxed">
                  当前环境基于 Node.js 运行时及轻量型嵌入式 SQLite 关系型数据库，具有极佳的响应效率与单点可用性。
                </p>
                <div class="space-y-2 pt-2 text-xs text-slate-300">
                  <div class="flex justify-between">
                    <span class="text-slate-500">数据库驱动</span>
                    <span class="font-mono">SQLite 3 (delivery.sqlite)</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-slate-500">ORM 架构</span>
                    <span class="font-mono">Sequelize 6.x</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-slate-500">授权机制</span>
                    <span class="font-mono">JSON Web Tokens (JWT)</span>
                  </div>
                </div>
              </div>

              <div class="pt-4 border-t border-slate-800 flex justify-between items-center text-[10px] text-slate-500">
                <span>系统主端口: 8209</span>
                <span class="text-emerald-400 flex items-center gap-1">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> Service Active
                </span>
              </div>
            </div>
          </div>
        </div>
      </el-tab-pane>

      <!-- Tab 2: Operation logs auditable list -->
      <el-tab-pane name="logs">
        <template #label>
          <span class="flex items-center gap-1.5 font-bold">
            <el-icon><Memo /></el-icon> 操作日志安全审计
          </span>
        </template>

        <div class="space-y-6">
          <!-- Filters -->
          <div class="premium-card p-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div>
              <label class="text-xs font-bold text-slate-400 block mb-2">操作账户</label>
              <el-input 
                v-model="logFilters.username" 
                placeholder="搜索操作员账户..." 
                clearable 
                @clear="loadLogs"
                @keyup.enter="loadLogs"
              />
            </div>

            <div>
              <label class="text-xs font-bold text-slate-400 block mb-2">角色类别</label>
              <el-select v-model="logFilters.role" placeholder="全部角色" clearable @change="loadLogs">
                <el-option label="系统管理员" value="admin" />
                <el-option label="调度专员" value="operator" />
              </el-select>
            </div>

            <div>
              <label class="text-xs font-bold text-slate-400 block mb-2">操作明细关键字</label>
              <el-input 
                v-model="logFilters.action" 
                placeholder="检索事件关键字..." 
                clearable 
                @clear="loadLogs"
                @keyup.enter="loadLogs"
              />
            </div>

            <div class="flex gap-2">
              <el-button type="primary" class="flex-1 h-10 rounded-xl font-semibold" @click="loadLogs">筛选</el-button>
              <el-button class="flex-1 h-10 rounded-xl" @click="resetLogFilters">重置</el-button>
            </div>
          </div>

          <!-- Audit Table -->
          <div class="premium-card p-6 overflow-hidden">
            <el-table :data="logsList" style="width: 100%" v-loading="logsLoading" size="default">
              <el-table-column prop="createdAt" label="操作时间" width="180">
                <template #default="scope">
                  <span class="text-xs text-slate-500 font-medium">{{ formatDate(scope.row.createdAt) }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="username" label="操作账号" width="130">
                <template #default="scope">
                  <span class="font-bold text-slate-800">{{ scope.row.username }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="role" label="操作角色" width="130">
                <template #default="scope">
                  <el-tag :type="getRoleTagType(scope.row.role)" size="small" class="rounded-lg">
                    {{ getRoleLabel(scope.row.role) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="action" label="具体操作行为事件" min-width="220" show-overflow-tooltip>
                <template #default="scope">
                  <span class="text-slate-600 font-medium">{{ scope.row.action }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="ip" label="操作IP来源" width="140" align="center">
                <template #default="scope">
                  <span class="font-mono text-xs text-slate-400">{{ scope.row.ip || '127.0.0.1' }}</span>
                </template>
              </el-table-column>
            </el-table>

            <!-- Pagination -->
            <div class="flex justify-between items-center mt-6">
              <span class="text-xs text-slate-400">总计审计到 {{ totalLogs }} 条事件记录</span>
              <el-pagination 
                v-model:current-page="logPagination.page" 
                v-model:page-size="logPagination.limit"
                :total="totalLogs" 
                layout="prev, pager, next"
                @current-change="loadLogs"
              />
            </div>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { request } from '../utils/request';
import { ElMessage } from 'element-plus';
import {
  Tools,
  Memo,
  Cpu,
  Headset
} from '@element-plus/icons-vue';

const activeTab = ref('params');
const loading = ref(false);
const submitLoading = ref(false);

// Config parameter values
const settings = reactive({
  delivery_fee: 5.0,
  delivery_radius: 4.5,
  service_phone: '400-820-8209',
  isAutoDispatch: false,
  notice: ''
});

// Logs state
const logsLoading = ref(false);
const logsList = ref([]);
const totalLogs = ref(0);

const logFilters = reactive({
  username: '',
  role: '',
  action: ''
});

const logPagination = reactive({
  page: 1,
  limit: 15
});

const getRoleLabel = (role) => {
  if (role === 'admin') return '管理员';
  if (role === 'operator') return '调度员';
  return role;
};

const getRoleTagType = (role) => {
  if (role === 'admin') return 'danger';
  return 'primary';
};

const formatDate = (isoStr) => {
  if (!isoStr) return '-';
  const d = new Date(isoStr);
  return d.toLocaleString('zh-CN', { hour12: false });
};

const handleTabChange = (name) => {
  if (name === 'params') {
    loadSettings();
  } else if (name === 'logs') {
    logPagination.page = 1;
    loadLogs();
  }
};

// Load configurations
const loadSettings = async () => {
  loading.value = true;
  try {
    const res = await request.get('/settings');
    if (res.success && res.data) {
      const data = res.data;
      settings.delivery_fee = parseFloat(data.delivery_fee) || 5.0;
      settings.delivery_radius = parseFloat(data.delivery_radius) || 4.5;
      settings.service_phone = data.service_phone || '400-820-8209';
      settings.isAutoDispatch = data.auto_dispatch === 'true';
      settings.notice = data.notice || '';
    }
  } catch (err) {
    console.error('Failed to load settings:', err);
  } finally {
    loading.value = false;
  }
};

const saveSettings = async () => {
  submitLoading.value = true;
  try {
    const payload = {
      delivery_fee: String(settings.delivery_fee),
      delivery_radius: String(settings.delivery_radius),
      service_phone: settings.service_phone,
      auto_dispatch: String(settings.isAutoDispatch),
      notice: settings.notice
    };

    const res = await request.put('/settings', payload);
    if (res.success) {
      ElMessage.success('系统运营参数保存成功！并已计入安全日志');
      loadSettings();
    }
  } catch (err) {
    console.error('Failed to save settings:', err);
  } finally {
    submitLoading.value = false;
  }
};

// Load operation logs
const loadLogs = async () => {
  logsLoading.value = true;
  try {
    const params = {
      page: logPagination.page,
      limit: logPagination.limit,
      username: logFilters.username || undefined,
      role: logFilters.role || undefined,
      action: logFilters.action || undefined
    };

    const res = await request.get('/logs', { params });
    if (res.success) {
      logsList.value = res.data.list;
      totalLogs.value = res.data.total;
    }
  } catch (err) {
    console.error('Failed to load logs:', err);
  } finally {
    logsLoading.value = false;
  }
};

const resetLogFilters = () => {
  logFilters.username = '';
  logFilters.role = '';
  logFilters.action = '';
  loadLogs();
};

onMounted(() => {
  loadSettings();
});
</script>
