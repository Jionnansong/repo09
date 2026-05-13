<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-tr from-amber-50 via-slate-50 to-amber-100/40 p-4 relative overflow-hidden font-sans">
    
    <!-- Top-Right / Bottom-Left Decorative Blobs -->
    <div class="absolute -top-20 -right-20 w-80 h-80 bg-amber-200 rounded-full mix-blend-multiply filter blur-2xl opacity-45 animate-pulse-soft"></div>
    <div class="absolute -bottom-20 -left-20 w-80 h-80 bg-amber-300 rounded-full mix-blend-multiply filter blur-2xl opacity-45 animate-pulse-soft" style="animation-delay: 1s;"></div>

    <!-- Login Container -->
    <div class="w-full max-w-5xl bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/60 overflow-hidden grid grid-cols-1 md:grid-cols-2 min-h-[600px] z-10 transition-all duration-300 hover:shadow-amber-100/50 hover:shadow-3xl">
      
      <!-- Left Column: Branding, Animated Graphics -->
      <div class="hidden md:flex flex-col justify-between p-12 bg-slate-900 text-white relative">
        <!-- Floating overlay grid patterns -->
        <div class="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-30"></div>

        <div class="flex items-center gap-3 z-10">
          <div class="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/20">
            <el-icon class="text-white text-xl font-bold"><Bicycle /></el-icon>
          </div>
          <span class="text-xl font-bold tracking-wider text-amber-500 font-sans">闪配侠配送调度</span>
        </div>

        <div class="my-auto text-center z-10">
          <!-- Illustration Container -->
          <div class="relative inline-block mb-8">
            <div class="w-64 h-64 bg-amber-500/10 rounded-full absolute -top-4 -left-4 animate-pulse"></div>
            <img 
              src="https://images.unsplash.com/photo-1513151233558-d860c5398176?w=400&h=400&fit=crop&q=80" 
              alt="Takeout Delivery Vector" 
              class="w-56 h-56 rounded-full object-cover shadow-2xl border-4 border-amber-500/30 animate-float"
            />
            <div class="absolute -bottom-2 -right-2 bg-amber-500 text-slate-950 px-4 py-2 rounded-2xl text-xs font-bold shadow-lg">
              闪配极速达 ⚡️
            </div>
          </div>

          <h2 class="text-2xl font-bold tracking-tight text-white mb-2 font-sans">
            外卖配送智能物流调度平台
          </h2>
          <p class="text-sm text-slate-400 max-w-sm mx-auto leading-relaxed">
            专为餐饮配送研发的智慧后台，支持商户快捷发单、智能骑手接单及全局可视化监控，让配送更高效！
          </p>
        </div>

        <div class="text-xs text-slate-500 z-10 flex justify-between items-center">
          <span>&copy; 2026 闪配侠智能科技有限公司</span>
          <span class="hover:text-amber-500 cursor-pointer">服务协议</span>
        </div>
      </div>

      <!-- Right Column: Login Form -->
      <div class="flex flex-col justify-center p-8 md:p-16">
        <div class="max-w-md w-full mx-auto">
          <div class="mb-10 text-center md:text-left">
            <h1 class="text-3xl font-extrabold text-slate-800 tracking-tight font-sans">欢迎回来</h1>
            <p class="text-sm text-slate-400 mt-2">请登录您的系统管理账户开始配送监控</p>
          </div>

          <!-- Form Area -->
          <el-form 
            :model="form" 
            :rules="rules" 
            ref="loginFormRef" 
            label-position="top"
            size="large"
            @submit.prevent="handleSubmit"
          >
            <!-- Username Input -->
            <el-form-item label="用户名" prop="username">
              <el-input 
                v-model="form.username" 
                placeholder="请输入用户名"
                prefix-icon="User"
                class="premium-input"
              />
            </el-form-item>

            <!-- Password Input -->
            <el-form-item label="密码" prop="password">
              <el-input 
                v-model="form.password" 
                type="password"
                show-password
                placeholder="请输入密码"
                prefix-icon="Lock"
                class="premium-input"
              />
            </el-form-item>

            <!-- Forgot / Remember (Subtle design) -->
            <div class="flex items-center justify-between mb-6">
              <el-checkbox v-model="form.remember" label="记住密码" size="small" />
              <span class="text-xs text-amber-500 hover:underline cursor-pointer">忘记密码？</span>
            </div>

            <!-- Submit Button -->
            <el-form-item>
              <el-button 
                type="primary" 
                native-type="submit"
                class="w-full h-12 rounded-xl text-base font-bold shadow-lg shadow-amber-500/10 hover:shadow-amber-500/20 transition-all duration-300"
                :loading="loading"
              >
                {{ loading ? '登录中...' : '立 即 登 录' }}
              </el-button>
            </el-form-item>
          </el-form>

          <!-- Quick Access Preset accounts -->
          <div class="mt-8 pt-8 border-t border-slate-100">
            <p class="text-xs text-slate-400 font-semibold mb-3 text-center md:text-left">快捷账户体验通道</p>
            <div class="flex flex-wrap gap-2 justify-center md:justify-start">
              <button 
                v-for="account in presetAccounts" 
                :key="account.username"
                @click="fillAccount(account)"
                class="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold hover:border-amber-500 hover:bg-amber-50 hover:text-amber-700 transition-all duration-200 text-slate-600 flex items-center gap-1"
              >
                <span class="w-1.5 h-1.5 rounded-full" :class="account.color"></span>
                {{ account.label }}
              </button>
            </div>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { ElMessage } from 'element-plus';
import { Bicycle, User, Lock } from '@element-plus/icons-vue';

const router = useRouter();
const authStore = useAuthStore();

const loginFormRef = ref(null);
const loading = ref(false);

const form = reactive({
  username: '',
  password: '',
  remember: true
});

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码不能少于 6 位', trigger: 'blur' }
  ]
};

// Demo Account Presets
const presetAccounts = [
  { username: 'admin', label: '超级管理员', color: 'bg-red-500' },
  { username: 'operator', label: '调度专员', color: 'bg-blue-500' },
  { username: 'rider1', label: '配送骑手', color: 'bg-green-500' }
];

const fillAccount = (account) => {
  form.username = account.username;
  form.password = '123456';
  ElMessage({
    message: `已自动载入 ${account.label} 测试凭证`,
    type: 'info',
    duration: 1500
  });
};

const handleSubmit = () => {
  loginFormRef.value.validate(async (valid) => {
    if (!valid) return;
    
    loading.value = true;
    try {
      const success = await authStore.login(form.username, form.password);
      if (success) {
        ElMessage.success({
          message: `登录成功，欢迎回来 ${authStore.user?.nickname}!`,
          type: 'success'
        });
        router.push('/');
      }
    } catch (err) {
      console.error('Login submit error:', err);
    } finally {
      loading.value = false;
    }
  });
};
</script>

<style>
/* Custom overrides for form inputs for glassy effects */
.premium-input .el-input__wrapper {
  background-color: #f8fafc !important;
  border-radius: 12px !important;
  box-shadow: none !important;
  border: 1px solid #e2e8f0 !important;
  transition: all 0.2s ease-in-out !important;
  padding-left: 12px !important;
}

.premium-input .el-input__wrapper:hover {
  border-color: #cbd5e1 !important;
}

.premium-input .el-input__wrapper.is-focus {
  border-color: #f59e0b !important;
  background-color: #ffffff !important;
  box-shadow: 0 0 0 1px rgba(245, 158, 11, 0.2) !important;
}
</style>
