<template>
  <div class="space-y-6">
    <!-- Header block -->
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
      <div>
        <h1 class="text-xl font-bold text-slate-800">合作商户管理</h1>
        <p class="text-xs text-slate-400 mt-1">管理入驻平台的商户基本档案、类别标签、营业执照及打烊切换</p>
      </div>
      <el-button 
        type="primary" 
        icon="Plus"
        class="h-11 px-5 rounded-xl font-bold"
        @click="openAddDialog"
      >
        入驻新商户
      </el-button>
    </div>

    <!-- Filters -->
    <div class="premium-card p-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
      <div>
        <label class="text-xs font-bold text-slate-400 block mb-2">店铺名称</label>
        <el-input 
          v-model="filters.name" 
          placeholder="输入店铺名关键字..." 
          clearable 
          prefix-icon="Search"
          @clear="loadShops"
          @keyup.enter="loadShops"
        />
      </div>

      <div>
        <label class="text-xs font-bold text-slate-400 block mb-2">品类标签</label>
        <el-input 
          v-model="filters.category" 
          placeholder="如: 西式快餐、咖啡..." 
          clearable 
          @clear="loadShops"
          @keyup.enter="loadShops"
        />
      </div>

      <div>
        <label class="text-xs font-bold text-slate-400 block mb-2">营业状态</label>
        <el-select v-model="filters.status" placeholder="全部状态" clearable @change="loadShops">
          <el-option label="营业中" value="open" />
          <el-option label="已打烊" value="closed" />
        </el-select>
      </div>

      <div class="flex gap-2">
        <el-button type="primary" class="flex-1 h-10 rounded-xl font-semibold" @click="loadShops">筛选</el-button>
        <el-button class="flex-1 h-10 rounded-xl" @click="resetFilters">重置</el-button>
      </div>
    </div>

    <!-- Shops Grid -->
    <div v-loading="loading">
      <div v-if="shopsList.length === 0" class="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm">
        <el-empty description="暂未查询到符合条件的合作商户" />
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <!-- Shop Card -->
        <div 
          v-for="shop in shopsList" 
          :key="shop.id"
          class="premium-card p-6 flex flex-col justify-between group h-[260px]"
        >
          <div class="space-y-4">
            <!-- Header: logo and status badge -->
            <div class="flex justify-between items-start">
              <div class="flex gap-3">
                <el-avatar :size="48" :src="shop.logo" class="border border-slate-100 flex-shrink-0" />
                <div class="min-w-0">
                  <h3 class="text-base font-bold text-slate-800 truncate w-40 group-hover:text-amber-500 transition-colors duration-150">
                    {{ shop.name }}
                  </h3>
                  <div class="flex items-center gap-2 mt-1">
                    <span class="text-[10px] font-bold bg-amber-50 text-amber-700 px-2 py-0.5 rounded-lg border border-amber-100">
                      {{ shop.category }}
                    </span>
                    <div class="flex items-center text-amber-400 text-xs gap-0.5">
                      <el-icon><StarFilled /></el-icon>
                      <span class="text-slate-600 font-bold text-[11px]">{{ shop.rating.toFixed(1) }}</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Open switch status -->
              <div class="flex flex-col items-end gap-1">
                <el-switch 
                  v-model="shop.isOpen" 
                  inline-prompt
                  active-text="营业"
                  inactive-text="打烊"
                  @change="toggleShopStatus(shop)"
                />
              </div>
            </div>

            <!-- Body detail -->
            <div class="space-y-1.5 pt-2 border-t border-slate-50 text-xs text-slate-500">
              <p class="flex items-center gap-1.5">
                <el-icon class="text-slate-400"><Phone /></el-icon>
                <span>{{ shop.phone }}</span>
              </p>
              <p class="flex items-center gap-1.5 truncate">
                <el-icon class="text-slate-400"><Location /></el-icon>
                <span class="truncate" :title="shop.address">{{ shop.address }}</span>
              </p>
            </div>
          </div>

          <!-- Bottom controls -->
          <div class="flex items-center justify-between pt-4 border-t border-slate-50 mt-4">
            <span class="text-[10px] text-slate-400">录入时间: {{ formatDate(shop.createdAt) }}</span>
            <div class="flex gap-1.5">
              <el-button size="small" icon="Edit" @click="openEditDialog(shop)" class="rounded-lg">编辑</el-button>
              <el-button size="small" type="danger" plain icon="Delete" @click="handleDelete(shop)" class="rounded-lg">删除</el-button>
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div class="flex justify-between items-center mt-8 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm" v-if="shopsList.length > 0">
        <span class="text-xs text-slate-400 font-medium">当前查询到 {{ totalShops }} 家合作店铺</span>
        <el-pagination 
          v-model:current-page="pagination.page" 
          v-model:page-size="pagination.limit"
          :total="totalShops" 
          layout="prev, pager, next"
          @current-change="loadShops"
        />
      </div>
    </div>

    <!-- Dialog: Add/Edit Shop -->
    <el-dialog 
      v-model="dialogVisible" 
      :title="isEdit ? '编辑合作商户' : '录入新合作商户'" 
      width="480px"
      class="rounded-2xl"
      destroy-on-close
    >
      <el-form :model="form" :rules="rules" ref="shopFormRef" label-position="top">
        <el-form-item label="店铺名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入店铺名称，例: 肯德基" />
        </el-form-item>

        <div class="grid grid-cols-2 gap-4">
          <el-form-item label="品类品类" prop="category">
            <el-input v-model="form.category" placeholder="例: 西式快餐" />
          </el-form-item>
          <el-form-item label="星级评分" prop="rating">
            <el-input-number v-model="form.rating" :precision="1" :step="0.1" :min="1" :max="5" class="w-full" controls-position="right" />
          </el-form-item>
        </div>

        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="form.phone" placeholder="支持手机号或座机电话..." />
        </el-form-item>

        <el-form-item label="店铺详细地址" prop="address">
          <el-input v-model="form.address" type="textarea" :rows="2" placeholder="发货详细位置，例: 普陀区曹杨路..." />
        </el-form-item>

        <el-form-item label="商铺LOGO图片地址" prop="logo">
          <el-input v-model="form.logo" placeholder="请输入图片链接地址 (留空将自动生成)..." />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="flex justify-end gap-2">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm" :loading="submitLoading">保存商铺</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { request } from '../utils/request';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  Plus,
  Search,
  StarFilled,
  Phone,
  Location,
  Edit,
  Delete
} from '@element-plus/icons-vue';

const loading = ref(false);
const shopsList = ref([]);
const totalShops = ref(0);

const filters = reactive({
  name: '',
  category: '',
  status: ''
});

const pagination = reactive({
  page: 1,
  limit: 6
});

// Dialog Control
const dialogVisible = ref(false);
const isEdit = ref(false);
const shopFormRef = ref(null);
const submitLoading = ref(false);
let editId = null;

const form = reactive({
  name: '',
  category: '',
  phone: '',
  address: '',
  logo: '',
  rating: 5.0
});

const rules = {
  name: [{ required: true, message: '请输入店铺名称', trigger: 'blur' }],
  category: [{ required: true, message: '请输入品类品目', trigger: 'blur' }],
  phone: [{ required: true, message: '请输入联系电话', trigger: 'blur' }],
  address: [{ required: true, message: '请输入发货详细地址', trigger: 'blur' }]
};

const formatDate = (isoStr) => {
  if (!isoStr) return '-';
  return new Date(isoStr).toLocaleDateString('zh-CN');
};

const resetFilters = () => {
  filters.name = '';
  filters.category = '';
  filters.status = '';
  loadShops();
};

const loadShops = async () => {
  loading.value = true;
  try {
    const params = {
      page: pagination.page,
      limit: pagination.limit,
      name: filters.name || undefined,
      category: filters.category || undefined,
      status: filters.status || undefined
    };

    const res = await request.get('/shops', { params });
    if (res.success) {
      // Map helper variable isOpen for standard el-switch binding
      shopsList.value = res.data.list.map(s => ({
        ...s,
        isOpen: s.status === 'open'
      }));
      totalShops.value = res.data.total;
    }
  } catch (err) {
    console.error('Failed to load shops:', err);
  } finally {
    loading.value = false;
  }
};

// Toggle Open state
const toggleShopStatus = async (shop) => {
  try {
    const res = await request.put(`/shops/${shop.id}/toggle`);
    if (res.success) {
      ElMessage.success(res.message);
      loadShops();
    }
  } catch (err) {
    // Revert ui state on fail
    shop.isOpen = !shop.isOpen;
    console.error('Toggle failed:', err);
  }
};

const openAddDialog = () => {
  isEdit.value = false;
  editId = null;
  form.name = '';
  form.category = '';
  form.phone = '';
  form.address = '';
  form.logo = '';
  form.rating = 5.0;
  dialogVisible.value = true;
};

const openEditDialog = (shop) => {
  isEdit.value = true;
  editId = shop.id;
  form.name = shop.name;
  form.category = shop.category;
  form.phone = shop.phone;
  form.address = shop.address;
  form.logo = shop.logo;
  form.rating = shop.rating;
  dialogVisible.value = true;
};

const submitForm = () => {
  shopFormRef.value.validate(async (valid) => {
    if (!valid) return;
    submitLoading.value = true;
    try {
      let res;
      if (isEdit.value) {
        res = await request.put(`/shops/${editId}`, form);
      } else {
        res = await request.post('/shops', form);
      }
      
      if (res.success) {
        ElMessage.success(res.message);
        dialogVisible.value = false;
        loadShops();
      }
    } catch (err) {
      console.error('Failed to save shop:', err);
    } finally {
      submitLoading.value = false;
    }
  });
};

const handleDelete = (shop) => {
  ElMessageBox.confirm(
    `确定要解除与店铺“${shop.name}”的合作绑定吗？此操作将永久删除该商户！`,
    '删除确认',
    {
      confirmButtonText: '确定解绑',
      cancelButtonText: '取消',
      type: 'error',
      confirmButtonClass: 'el-button--danger'
    }
  ).then(async () => {
    try {
      const res = await request.delete(`/shops/${shop.id}`);
      if (res.success) {
        ElMessage.success('合作店铺已解除关系');
        loadShops();
      }
    } catch (err) {
      console.error('Delete failed:', err);
    }
  }).catch(() => {});
};

onMounted(() => {
  loadShops();
});
</script>
