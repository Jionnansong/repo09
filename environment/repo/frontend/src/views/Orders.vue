<template>
  <div class="space-y-6">
    <!-- Header with Action -->
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
      <div>
        <h1 class="text-xl font-bold text-slate-800">订单日常调度</h1>
        <p class="text-xs text-slate-400 mt-1">创建、分发、调度、监控以及归档外卖运单</p>
      </div>
      <el-button 
        type="primary" 
        icon="Plus"
        class="h-11 px-5 rounded-xl font-bold"
        @click="openCreateDialog"
      >
        手动新增运单
      </el-button>
    </div>

    <!-- Status Category Tabs -->
    <el-tabs v-model="activeTab" class="custom-tabs" @tab-change="handleTabChange">
      <el-tab-pane label="全部订单" name="all" />
      <el-tab-pane label="待调度" name="pending" />
      <el-tab-pane label="已接单" name="accepted" />
      <el-tab-pane label="配送中" name="delivering" />
      <el-tab-pane label="已送达" name="completed" />
      <el-tab-pane label="已取消" name="cancelled" />
    </el-tabs>

    <!-- Filter Bar Card -->
    <div class="premium-card p-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
      <!-- Search -->
      <div>
        <label class="text-xs font-bold text-slate-400 block mb-2">订单号搜索</label>
        <el-input 
          v-model="filters.orderNo" 
          placeholder="输入订单编号..." 
          clearable 
          prefix-icon="Search"
          @clear="loadOrders"
          @keyup.enter="loadOrders"
        />
      </div>

      <!-- Merchant select -->
      <div>
        <label class="text-xs font-bold text-slate-400 block mb-2">商户筛选</label>
        <el-select v-model="filters.shopId" placeholder="全部商户" clearable @change="loadOrders">
          <el-option 
            v-for="shop in shopsList" 
            :key="shop.id" 
            :label="shop.name" 
            :value="shop.id" 
          />
        </el-select>
      </div>

      <!-- Dispatcher filter -->
      <div>
        <label class="text-xs font-bold text-slate-400 block mb-2">骑手分发</label>
        <el-select v-model="filters.deliverymanId" placeholder="全部骑手" clearable @change="loadOrders">
          <el-option label="未分配" value="unassigned" />
          <el-option 
            v-for="rider in ridersList" 
            :key="rider.id" 
            :label="rider.nickname" 
            :value="rider.id" 
          />
        </el-select>
      </div>

      <!-- Search Buttons -->
      <div class="flex gap-2">
        <el-button type="primary" class="flex-1 h-10 rounded-xl font-semibold" @click="loadOrders">查询</el-button>
        <el-button class="flex-1 h-10 rounded-xl" @click="resetFilters">重置</el-button>
      </div>
    </div>

    <!-- Orders Table List -->
    <div class="premium-card overflow-hidden p-6">
      <el-table :data="ordersList" style="width: 100%" v-loading="loading">
        <!-- Expandable Details -->
        <el-table-column type="expand">
          <template #default="props">
            <div class="p-6 bg-slate-50 border-y border-slate-100 rounded-xl m-4 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <p class="text-xs font-bold text-slate-400 uppercase tracking-wider">商户发货信息</p>
                <p class="text-sm font-bold text-slate-700 mt-2">{{ props.row.shop?.name || '未知商铺' }}</p>
                <p class="text-xs text-slate-500 mt-1">电话: {{ props.row.shop?.phone || '-' }}</p>
                <p class="text-xs text-slate-500 mt-1">地址: {{ props.row.shop?.address || '-' }}</p>
              </div>
              <div>
                <p class="text-xs font-bold text-slate-400 uppercase tracking-wider">顾客收货信息</p>
                <p class="text-sm font-bold text-slate-700 mt-2">{{ props.row.customerName }}</p>
                <p class="text-xs text-slate-500 mt-1">电话: {{ props.row.customerPhone }}</p>
                <p class="text-xs text-slate-500 mt-1">配送地址: {{ props.row.deliveryAddress }}</p>
              </div>
              <div>
                <p class="text-xs font-bold text-slate-400 uppercase tracking-wider">运单生命日志</p>
                <p class="text-xs text-slate-500 mt-2">创建时间: {{ formatDate(props.row.createdAt) }}</p>
                <p class="text-xs text-slate-500 mt-1" v-if="props.row.deliveryman">承运骑手: {{ props.row.deliveryman.nickname }} ({{ props.row.deliveryman.username }})</p>
                <p class="text-xs text-slate-500 mt-1">最晚更新: {{ formatDate(props.row.updatedAt) }}</p>
              </div>
            </div>
          </template>
        </el-table-column>

        <!-- Columns -->
        <el-table-column prop="orderNo" label="订单编号" width="160">
          <template #default="scope">
            <span class="font-bold text-slate-800">{{ scope.row.orderNo }}</span>
          </template>
        </el-table-column>
        <el-table-column label="所属店铺" min-width="150" show-overflow-tooltip>
          <template #default="scope">
            <span class="text-slate-700">{{ scope.row.shop?.name || '未知商铺' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="顾客信息" width="130">
          <template #default="scope">
            <div>
              <p class="text-sm font-semibold text-slate-800">{{ scope.row.customerName }}</p>
              <p class="text-xs text-slate-400 mt-0.5">{{ scope.row.customerPhone }}</p>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="deliveryAddress" label="配送地址" min-width="160" show-overflow-tooltip />
        <el-table-column label="费用详情" width="120">
          <template #default="scope">
            <div>
              <p class="text-sm font-black text-slate-800">￥{{ scope.row.totalAmount }}</p>
              <p class="text-[10px] text-slate-400 mt-0.5">含运费 ￥{{ scope.row.deliveryFee }}</p>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="承运骑手" width="120">
          <template #default="scope">
            <div v-if="scope.row.deliveryman" class="flex items-center gap-1.5">
              <el-avatar :size="24" :src="scope.row.deliveryman.avatar" />
              <span class="text-xs font-semibold text-slate-700">{{ scope.row.deliveryman.nickname }}</span>
            </div>
            <span v-else class="text-xs text-rose-500 bg-rose-50 px-2 py-1 rounded-lg font-bold">待指派</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getStatusTagType(scope.row.status)" size="small" class="rounded-lg font-bold">
              {{ getStatusLabel(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <!-- Actions -->
        <el-table-column label="调度操作" width="220" align="right">
          <template #default="scope">
            <div class="flex justify-end gap-1.5">
              <!-- Dispatch button -->
              <el-button 
                v-if="scope.row.status === 'pending'"
                type="warning" 
                size="small" 
                icon="Pointer"
                class="rounded-lg font-bold"
                @click="openDispatchDrawer(scope.row)"
              >
                分派骑手
              </el-button>

              <!-- State transition flow buttons -->
              <el-button 
                v-if="scope.row.status === 'accepted'"
                type="info" 
                size="small" 
                icon="Bicycle"
                class="rounded-lg"
                @click="updateOrderStatus(scope.row.id, 'delivering')"
              >
                设为配送
              </el-button>
              <el-button 
                v-if="scope.row.status === 'delivering'"
                type="success" 
                size="small" 
                icon="CircleCheck"
                class="rounded-lg font-bold"
                @click="updateOrderStatus(scope.row.id, 'completed')"
              >
                确认送达
              </el-button>

              <!-- Cancel / Delete Dropdowns -->
              <el-dropdown trigger="click" @command="handleMoreCommand($event, scope.row)">
                <el-button size="small" icon="MoreFilled" class="rounded-lg" />
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item 
                      v-if="['pending', 'accepted', 'delivering'].includes(scope.row.status)"
                      command="cancel" 
                      class="text-orange-500 flex items-center gap-1.5"
                    >
                      <el-icon><CircleClose /></el-icon>取消订单
                    </el-dropdown-item>
                    <el-dropdown-item 
                      command="delete" 
                      class="text-red-500 focus:bg-red-50 flex items-center gap-1.5"
                    >
                      <el-icon><Delete /></el-icon>删除订单
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- Pagination -->
      <div class="flex justify-between items-center mt-6">
        <span class="text-xs text-slate-400">共 {{ totalOrders }} 笔运单数据</span>
        <el-pagination 
          v-model:current-page="pagination.page" 
          v-model:page-size="pagination.limit"
          :total="totalOrders" 
          layout="prev, pager, next"
          @current-change="loadOrders"
        />
      </div>
    </div>

    <!-- Dialog: Manual Create Order -->
    <el-dialog 
      v-model="createDialogVisible" 
      title="手动创建外卖订单" 
      width="520px"
      class="rounded-2xl"
      destroy-on-close
    >
      <el-form :model="createForm" :rules="createRules" ref="createFormRef" label-position="top">
        <el-form-item label="发货店铺" prop="shopId">
          <el-select v-model="createForm.shopId" placeholder="请选择发货店铺" class="w-full">
            <el-option 
              v-for="shop in shopsList.filter(s => s.status === 'open')" 
              :key="shop.id" 
              :label="shop.name" 
              :value="shop.id" 
            />
          </el-select>
        </el-form-item>

        <div class="grid grid-cols-2 gap-4">
          <el-form-item label="收货人姓名" prop="customerName">
            <el-input v-model="createForm.customerName" placeholder="如: 张先生" />
          </el-form-item>
          <el-form-item label="联系电话" prop="customerPhone">
            <el-input v-model="createForm.customerPhone" placeholder="请输入11位电话" />
          </el-form-item>
        </div>

        <el-form-item label="详细送达地址" prop="deliveryAddress">
          <el-input v-model="createForm.deliveryAddress" type="textarea" :rows="2" placeholder="请输入送货地址详情..." />
        </el-form-item>

        <el-form-item label="订单支付总额 (元)" prop="totalAmount">
          <el-input-number v-model="createForm.totalAmount" :precision="2" :step="1" :min="1" class="w-full" controls-position="right" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="flex justify-end gap-2">
          <el-button @click="createDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitCreateOrder" :loading="submitLoading">提交发单</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- Drawer: Assign Deliveryman (Rider Dispatch) -->
    <el-drawer 
      v-model="dispatchDrawerVisible" 
      title="指派承运骑手" 
      size="420px"
      direction="rtl"
    >
      <div class="space-y-4">
        <!-- Selected order description block -->
        <div class="p-4 bg-amber-50/50 border border-amber-100 rounded-xl space-y-1.5">
          <p class="text-xs text-slate-500 font-bold">待分派订单号</p>
          <p class="text-sm font-extrabold text-slate-800">{{ selectedOrder?.orderNo }}</p>
          <div class="flex justify-between items-center text-xs text-slate-500 mt-2 pt-2 border-t border-amber-100/40">
            <span>商户: {{ selectedOrder?.shop?.name }}</span>
            <span>配送额: ￥{{ selectedOrder?.totalAmount }}</span>
          </div>
        </div>

        <!-- Riders grid listing -->
        <p class="text-xs font-bold text-slate-400 uppercase tracking-wider mt-4 block">选择在岗在职骑手</p>
        <div class="space-y-3 max-h-[480px] overflow-y-auto pr-1">
          <div 
            v-for="rider in ridersList" 
            :key="rider.id"
            class="p-4 bg-white border border-slate-100 hover:border-amber-300 rounded-xl flex items-center justify-between transition-all duration-150 group"
          >
            <div class="flex items-center gap-3">
              <el-avatar :size="36" :src="rider.avatar" />
              <div>
                <p class="text-sm font-bold text-slate-700 group-hover:text-amber-600 transition-colors duration-150">
                  {{ rider.nickname }}
                </p>
                <p class="text-xs text-slate-400 mt-0.5">账号: {{ rider.username }}</p>
              </div>
            </div>
            <el-button 
              type="primary" 
              size="small" 
              class="rounded-lg font-bold"
              @click="submitDispatch(rider.id)"
            >
              指派承运
            </el-button>
          </div>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { request } from '../utils/request';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  Plus,
  Search,
  Pointer,
  Bicycle,
  CircleCheck,
  MoreFilled,
  CircleClose,
  Delete,
  ArrowRight
} from '@element-plus/icons-vue';

const loading = ref(false);
const activeTab = ref('all');
const ordersList = ref([]);
const totalOrders = ref(0);

// Filters & Selections List
const shopsList = ref([]);
const ridersList = ref([]);

const filters = reactive({
  orderNo: '',
  shopId: '',
  deliverymanId: ''
});

const pagination = reactive({
  page: 1,
  limit: 10
});

// Create Order Dialog
const createDialogVisible = ref(false);
const createFormRef = ref(null);
const submitLoading = ref(false);
const createForm = reactive({
  shopId: '',
  customerName: '',
  customerPhone: '',
  deliveryAddress: '',
  totalAmount: 15.0
});

const createRules = {
  shopId: [{ required: true, message: '请选择发货店铺', trigger: 'change' }],
  customerName: [{ required: true, message: '请输入收货人姓名', trigger: 'blur' }],
  customerPhone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的11位手机号', trigger: 'blur' }
  ],
  deliveryAddress: [{ required: true, message: '请输入详细配送地址', trigger: 'blur' }],
  totalAmount: [{ required: true, message: '请输入支付总金额', trigger: 'blur' }]
};

// Dispatch drawer
const dispatchDrawerVisible = ref(false);
const selectedOrder = ref(null);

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

const formatDate = (isoStr) => {
  if (!isoStr) return '-';
  const d = new Date(isoStr);
  return d.toLocaleString('zh-CN', { hour12: false });
};

// Reset search criteria
const resetFilters = () => {
  filters.orderNo = '';
  filters.shopId = '';
  filters.deliverymanId = '';
  loadOrders();
};

const handleTabChange = () => {
  pagination.page = 1;
  loadOrders();
};

// Fetch order records
const loadOrders = async () => {
  loading.value = true;
  try {
    const params = {
      page: pagination.page,
      limit: pagination.limit,
      orderNo: filters.orderNo || undefined,
      shopId: filters.shopId || undefined,
      deliverymanId: filters.deliverymanId || undefined,
      status: activeTab.value === 'all' ? undefined : activeTab.value
    };

    const res = await request.get('/orders', { params });
    if (res.success) {
      ordersList.value = res.data.list;
      totalOrders.value = res.data.total;
    }
  } catch (error) {
    console.error('Failed to load orders:', error);
  } finally {
    loading.value = false;
  }
};

// Fetch shops and riders options for dropdown list
const loadFilterOptions = async () => {
  try {
    const shopsRes = await request.get('/shops', { params: { limit: 100 } });
    if (shopsRes.success) {
      shopsList.value = shopsRes.data.list;
    }

    const ridersRes = await request.get('/users', { params: { role: 'deliveryman', limit: 100 } });
    if (ridersRes.success) {
      ridersList.value = ridersRes.data.list;
    }
  } catch (err) {
    console.error('Failed to load filter options:', err);
  }
};

// Advanced Status transition action
const updateOrderStatus = async (id, status) => {
  try {
    const res = await request.put(`/orders/${id}/status`, { status });
    if (res.success) {
      ElMessage.success(res.message);
      loadOrders();
    }
  } catch (err) {
    console.error('Failed to update status:', err);
  }
};

// Manual Dispatch Triggers
const openDispatchDrawer = (order) => {
  selectedOrder.value = order;
  dispatchDrawerVisible.value = true;
};

const submitDispatch = async (riderId) => {
  if (!selectedOrder.value) return;
  try {
    const res = await request.put(`/orders/${selectedOrder.value.id}/dispatch`, {
      deliverymanId: riderId
    });
    if (res.success) {
      ElMessage.success('成功将运单指派分配给骑手！');
      dispatchDrawerVisible.value = false;
      loadOrders();
    }
  } catch (err) {
    console.error('Dispatch failed:', err);
  }
};

// Create dialog toggle
const openCreateDialog = () => {
  createForm.shopId = '';
  createForm.customerName = '';
  createForm.customerPhone = '';
  createForm.deliveryAddress = '';
  createForm.totalAmount = 25.0;
  createDialogVisible.value = true;
};

const submitCreateOrder = () => {
  createFormRef.value.validate(async (valid) => {
    if (!valid) return;
    submitLoading.value = true;
    try {
      const res = await request.post('/orders', createForm);
      if (res.success) {
        ElMessage.success('手动派单成功！已录入待调度列表');
        createDialogVisible.value = false;
        loadOrders();
      }
    } catch (err) {
      console.error('Create order failed:', err);
    } finally {
      submitLoading.value = false;
    }
  });
};

// Cancel & Delete Command Handlers
const handleMoreCommand = (command, order) => {
  if (command === 'cancel') {
    ElMessageBox.confirm(
      `确定要取消订单 ${order.orderNo} 吗？`,
      '提示',
      {
        confirmButtonText: '确定取消',
        cancelButtonText: '点错了',
        type: 'warning'
      }
    ).then(() => {
      updateOrderStatus(order.id, 'cancelled');
    }).catch(() => {});
  } else if (command === 'delete') {
    ElMessageBox.confirm(
      `确定要彻底删除运单记录 ${order.orderNo} 吗？此操作不可逆！`,
      '警告',
      {
        confirmButtonText: '彻底删除',
        cancelButtonText: '取消',
        type: 'error',
        confirmButtonClass: 'el-button--danger'
      }
    ).then(async () => {
      try {
        const res = await request.delete(`/orders/${order.id}`);
        if (res.success) {
          ElMessage.success('订单记录已成功删除');
          loadOrders();
        }
      } catch (err) {
        console.error('Delete order failed:', err);
      }
    }).catch(() => {});
  }
};

onMounted(() => {
  loadOrders();
  loadFilterOptions();
});
</script>

<style scoped>
.custom-tabs :deep(.el-tabs__header) {
  margin-bottom: 24px;
}
</style>
