<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
      <div>
        <h1 class="text-xl font-bold text-slate-800">系统账号体系</h1>
        <p class="text-xs text-slate-400 mt-1">管理进入系统台前幕后的成员，包含管理员、调度调度专员及骑手名单</p>
      </div>
      <el-button 
        type="primary" 
        icon="Plus"
        class="h-11 px-5 rounded-xl font-bold"
        @click="openAddDialog"
      >
        新增系统成员
      </el-button>
    </div>

    <!-- Filters -->
    <div class="premium-card p-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
      <div>
        <label class="text-xs font-bold text-slate-400 block mb-2">关键字</label>
        <el-input 
          v-model="filters.keyword" 
          placeholder="用户名 / 昵称..." 
          clearable 
          prefix-icon="Search"
          @clear="loadUsers"
          @keyup.enter="loadUsers"
        />
      </div>

      <div>
        <label class="text-xs font-bold text-slate-400 block mb-2">系统角色</label>
        <el-select v-model="filters.role" placeholder="全部角色" clearable @change="loadUsers">
          <el-option label="系统管理员" value="admin" />
          <el-option label="调度专员" value="operator" />
          <el-option label="配送骑手" value="deliveryman" />
        </el-select>
      </div>

      <div>
        <label class="text-xs font-bold text-slate-400 block mb-2">账号状态</label>
        <el-select v-model="filters.status" placeholder="全部状态" clearable @change="loadUsers">
          <el-option label="正常启用" value="active" />
          <el-option label="已被禁用" value="disabled" />
        </el-select>
      </div>

      <div class="flex gap-2">
        <el-button type="primary" class="flex-1 h-10 rounded-xl font-semibold" @click="loadUsers">检索</el-button>
        <el-button class="flex-1 h-10 rounded-xl" @click="resetFilters">重置</el-button>
      </div>
    </div>

    <!-- Users Table -->
    <div class="premium-card p-6 overflow-hidden">
      <el-table :data="usersList" style="width: 100%" v-loading="loading">
        <!-- Avatar & ID -->
        <el-table-column label="成员头像" width="100" align="center">
          <template #default="scope">
            <el-avatar :size="36" :src="scope.row.avatar" class="border border-slate-100" />
          </template>
        </el-table-column>
        <el-table-column prop="username" label="用户名/账户" width="140">
          <template #default="scope">
            <span class="font-bold text-slate-800">{{ scope.row.username }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="nickname" label="昵称/姓名" min-width="140">
          <template #default="scope">
            <span class="font-semibold text-slate-700">{{ scope.row.nickname }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="role" label="分配角色" width="140">
          <template #default="scope">
            <el-tag :type="getRoleTagType(scope.row.role)" size="small" effect="plain" class="rounded-lg">
              {{ getRoleLabel(scope.row.role) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="账号状态" width="120" align="center">
          <template #default="scope">
            <el-switch 
              v-model="scope.row.isActive" 
              :disabled="scope.row.username === 'admin'"
              @change="toggleUserStatus(scope.row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="创建日期" width="150">
          <template #default="scope">
            <span class="text-xs text-slate-500">{{ formatDate(scope.row.createdAt) }}</span>
          </template>
        </el-table-column>

        <!-- Actions -->
        <el-table-column label="操作" width="160" align="right">
          <template #default="scope">
            <div class="flex justify-end gap-1.5" v-if="scope.row.username !== 'admin'">
              <el-button size="small" icon="Edit" @click="openEditDialog(scope.row)">编辑</el-button>
              <el-button size="small" type="danger" plain icon="Delete" @click="handleDelete(scope.row)">删除</el-button>
            </div>
            <span v-else class="text-xs text-slate-400 italic">超级管理员锁定保护</span>
          </template>
        </el-table-column>
      </el-table>

      <!-- Pagination -->
      <div class="flex justify-between items-center mt-6">
        <span class="text-xs text-slate-400">总计录入 {{ totalUsers }} 个系统成员</span>
        <el-pagination 
          v-model:current-page="pagination.page" 
          v-model:page-size="pagination.limit"
          :total="totalUsers" 
          layout="prev, pager, next"
          @current-change="loadUsers"
        />
      </div>
    </div>

    <!-- Dialog: Create/Edit User -->
    <el-dialog 
      v-model="dialogVisible" 
      :title="isEdit ? '修改成员账号' : '录入新成员账号'" 
      width="440px"
      class="rounded-2xl"
      destroy-on-close
    >
      <el-form :model="form" :rules="rules" ref="userFormRef" label-position="top">
        <el-form-item label="登录用户名" prop="username" v-if="!isEdit">
          <el-input v-model="form.username" placeholder="请输入用于登录的唯一账号" />
        </el-form-item>

        <el-form-item label="登录密码" :prop="isEdit ? '' : 'password'">
          <el-input 
            v-model="form.password" 
            type="password" 
            show-password
            :placeholder="isEdit ? '若不需重置请留空...' : '密码长度不少于6位'" 
          />
        </el-form-item>

        <el-form-item label="姓名/别称" prop="nickname">
          <el-input v-model="form.nickname" placeholder="例: 张骑士" />
        </el-form-item>

        <el-form-item label="系统角色分工" prop="role">
          <el-select v-model="form.role" placeholder="请指定账户层级与权限" class="w-full">
            <el-option label="调度专员" value="operator" />
            <el-option label="配送骑手" value="deliveryman" />
          </el-select>
        </el-form-item>

        <el-form-item label="自定义头像链接" prop="avatar">
          <el-input v-model="form.avatar" placeholder="请输入头像图片链接 (留空将自动生成)..." />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="flex justify-end gap-2">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm" :loading="submitLoading">保存账号</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { request } from '../utils/request';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Search, Edit, Delete } from '@element-plus/icons-vue';

const loading = ref(false);
const usersList = ref([]);
const totalUsers = ref(0);

const filters = reactive({
  keyword: '',
  role: '',
  status: ''
});

const pagination = reactive({
  page: 1,
  limit: 10
});

// Dialog
const dialogVisible = ref(false);
const isEdit = ref(false);
const userFormRef = ref(null);
const submitLoading = ref(false);
let editId = null;

const form = reactive({
  username: '',
  password: '',
  nickname: '',
  role: 'operator',
  avatar: ''
});

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入登录密码', trigger: 'blur' },
    { min: 6, message: '密码不能少于 6 位', trigger: 'blur' }
  ],
  nickname: [{ required: true, message: '请输入姓名或昵称', trigger: 'blur' }],
  role: [{ required: true, message: '请选择分工角色', trigger: 'change' }]
};

const getRoleLabel = (role) => {
  if (role === 'admin') return '系统管理员';
  if (role === 'operator') return '调度专员';
  if (role === 'deliveryman') return '配送骑手';
  return role;
};

const getRoleTagType = (role) => {
  if (role === 'admin') return 'danger';
  if (role === 'operator') return 'primary';
  return 'success';
};

const formatDate = (isoStr) => {
  if (!isoStr) return '-';
  return new Date(isoStr).toLocaleDateString('zh-CN');
};

const resetFilters = () => {
  filters.keyword = '';
  filters.role = '';
  filters.status = '';
  loadUsers();
};

const loadUsers = async () => {
  loading.value = true;
  try {
    const params = {
      page: pagination.page,
      limit: pagination.limit,
      keyword: filters.keyword || undefined,
      role: filters.role || undefined,
      status: filters.status || undefined
    };

    const res = await request.get('/users', { params });
    if (res.success) {
      usersList.value = res.data.list.map(u => ({
        ...u,
        isActive: u.status === 'active'
      }));
      totalUsers.value = res.data.total;
    }
  } catch (err) {
    console.error('Failed to load users:', err);
  } finally {
    loading.value = false;
  }
};

const toggleUserStatus = async (user) => {
  try {
    const res = await request.put(`/users/${user.id}/toggle`);
    if (res.success) {
      ElMessage.success(res.message);
      loadUsers();
    }
  } catch (err) {
    user.isActive = !user.isActive;
    console.error('Toggle failed:', err);
  }
};

const openAddDialog = () => {
  isEdit.value = false;
  editId = null;
  form.username = '';
  form.password = '';
  form.nickname = '';
  form.role = 'operator';
  form.avatar = '';
  dialogVisible.value = true;
};

const openEditDialog = (user) => {
  isEdit.value = true;
  editId = user.id;
  form.username = user.username;
  form.password = ''; // Keep blank to skip reset
  form.nickname = user.nickname;
  form.role = user.role;
  form.avatar = user.avatar;
  dialogVisible.value = true;
};

const submitForm = () => {
  userFormRef.value.validate(async (valid) => {
    if (!valid) return;
    submitLoading.value = true;
    try {
      let res;
      // Filter empty fields for password in editing
      const payload = { ...form };
      if (isEdit.value && !payload.password) {
        delete payload.password;
      }

      if (isEdit.value) {
        res = await request.put(`/users/${editId}`, payload);
      } else {
        res = await request.post('/users', payload);
      }

      if (res.success) {
        ElMessage.success(res.message);
        dialogVisible.value = false;
        loadUsers();
      }
    } catch (err) {
      console.error('Failed to save user:', err);
    } finally {
      submitLoading.value = false;
    }
  });
};

const handleDelete = (user) => {
  ElMessageBox.confirm(
    `确定要注销并删除系统成员“${user.nickname}”的登录账号吗？`,
    '系统注销确认',
    {
      confirmButtonText: '确定注销',
      cancelButtonText: '取消',
      type: 'error',
      confirmButtonClass: 'el-button--danger'
    }
  ).then(async () => {
    try {
      const res = await request.delete(`/users/${user.id}`);
      if (res.success) {
        ElMessage.success('该成员账号已被彻底移除');
        loadUsers();
      }
    } catch (err) {
      console.error('Delete failed:', err);
    }
  }).catch(() => {});
};

onMounted(() => {
  loadUsers();
});
</script>
