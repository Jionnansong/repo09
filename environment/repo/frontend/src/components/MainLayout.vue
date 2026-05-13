<template>
  <div class="min-h-screen flex bg-slate-50 font-sans">
    <!-- Sidebar -->
    <aside 
      class="bg-slate-900 text-slate-200 flex flex-col transition-all duration-300 border-r border-slate-800 z-30"
      :class="isCollapse ? 'w-20' : 'w-64'"
    >
      <!-- Logo Area -->
      <div class="h-16 flex items-center justify-center px-4 border-b border-slate-800 bg-slate-950 gap-3 overflow-hidden">
        <div class="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md">
          <el-icon class="text-white text-xl font-bold"><Bicycle /></el-icon>
        </div>
        <span 
          class="text-lg font-bold tracking-wider text-amber-500 whitespace-nowrap transition-all duration-300"
          v-show="!isCollapse"
        >
          闪配侠
        </span>
      </div>

      <!-- Navigation Menu -->
      <nav class="flex-1 py-4 overflow-y-auto">
        <div class="px-3 space-y-1">
          <router-link 
            v-for="item in menuItems" 
            :key="item.path"
            :to="item.path"
            v-show="item.show"
            v-slot="{ isActive }"
          >
            <div 
              class="flex items-center px-4 py-3.5 rounded-xl transition-all duration-200 cursor-pointer group"
              :class="[
                isActive 
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-md' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
              ]"
            >
              <el-icon class="text-xl" :class="[isActive ? 'text-slate-950' : 'text-slate-400 group-hover:text-amber-500 transition-colors duration-200']">
                <component :is="item.icon" />
              </el-icon>
              <span 
                class="ml-4 whitespace-nowrap transition-opacity duration-300"
                :class="isCollapse ? 'opacity-0 w-0 overflow-hidden' : 'opacity-100'"
              >
                {{ item.title }}
              </span>
            </div>
          </router-link>
        </div>
      </nav>

      <!-- User Panel (Collapsed/Expanded) -->
      <div class="p-4 border-t border-slate-800 bg-slate-950 overflow-hidden">
        <div class="flex items-center" :class="isCollapse ? 'justify-center' : 'gap-3'">
          <el-avatar 
            :size="36" 
            :src="authStore.user?.avatar" 
            class="border border-amber-500 flex-shrink-0"
          />
          <div class="flex-1 min-w-0" v-show="!isCollapse">
            <p class="text-sm font-semibold text-slate-100 truncate">
              {{ authStore.user?.nickname }}
            </p>
            <p class="text-xs text-slate-400 truncate flex items-center gap-1">
              <span class="inline-block w-2 h-2 rounded-full bg-green-500"></span>
              {{ roleLabel }}
            </p>
          </div>
        </div>
      </div>
    </aside>

    <!-- Main Content Area -->
    <div class="flex-1 flex flex-col min-w-0 overflow-hidden">
      <!-- Top Header -->
      <header class="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 shadow-sm z-20">
        <!-- Left Section: Collapse & Breadcrumbs -->
        <div class="flex items-center gap-4">
          <button 
            @click="isCollapse = !isCollapse" 
            class="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors duration-200 focus:outline-none"
          >
            <el-icon class="text-xl">
              <Fold v-if="!isCollapse" />
              <Expand v-else />
            </el-icon>
          </button>

          <!-- Breadcrumbs -->
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item>{{ currentPageTitle }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>

        <!-- Right Section: Notices & Profile Action -->
        <div class="flex items-center gap-6">
          <!-- Notification Bell -->
          <el-dropdown trigger="click">
            <div class="p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer relative transition-colors duration-200">
              <el-badge is-dot class="item">
                <el-icon class="text-xl"><Bell /></el-icon>
              </el-badge>
            </div>
            <template #dropdown>
              <el-dropdown-menu class="w-80 p-2">
                <div class="px-4 py-2 font-semibold text-slate-700 border-b border-slate-100 flex justify-between items-center">
                  <span>系统通知</span>
                  <span class="text-xs text-amber-500 cursor-pointer hover:underline">全部已读</span>
                </div>
                <div class="py-2 max-h-60 overflow-y-auto">
                  <div class="px-4 py-2.5 hover:bg-amber-50 cursor-pointer rounded-lg transition-colors duration-150">
                    <p class="text-xs font-semibold text-slate-800">系统升级公告</p>
                    <p class="text-xs text-slate-500 mt-1">闪配侠配送调度系统已升级至 1.2.0 版本，新增了 ECharts 每日分析报表，优化了骑手状态切换及自动派单底层逻辑。</p>
                    <p class="text-[10px] text-slate-400 mt-1">刚刚</p>
                  </div>
                  <div class="px-4 py-2.5 hover:bg-amber-50 cursor-pointer rounded-lg transition-colors duration-150">
                    <p class="text-xs font-semibold text-slate-800">骑手接单提醒</p>
                    <p class="text-xs text-slate-500 mt-1">骑手“张小帅”已成功认领订单 [WM202605130003] 并进入配送状态，请留意其配送耗时。</p>
                    <p class="text-[10px] text-slate-400 mt-1">5分钟前</p>
                  </div>
                </div>
              </el-dropdown-menu>
            </template>
          </el-dropdown>

          <!-- Divider -->
          <span class="w-px h-6 bg-slate-200"></span>

          <!-- Profile Drodown -->
          <el-dropdown trigger="click" @command="handleCommand">
            <div class="flex items-center gap-2 cursor-pointer group">
              <el-avatar :size="32" :src="authStore.user?.avatar" />
              <span class="text-sm font-semibold text-slate-700 group-hover:text-amber-500 transition-colors duration-200">
                {{ authStore.user?.nickname }}
              </span>
              <el-icon class="text-xs text-slate-400 group-hover:text-amber-500 transition-colors duration-200"><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <div class="px-4 py-2 border-b border-slate-100">
                  <p class="text-xs text-slate-400">当前账号</p>
                  <p class="text-sm font-semibold text-slate-800 mt-0.5">{{ authStore.user?.username }}</p>
                </div>
                <el-dropdown-item command="logout" class="text-red-500 focus:bg-red-50 flex items-center gap-2">
                  <el-icon><SwitchButton /></el-icon>退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>

      <!-- Page Content -->
      <main class="flex-1 overflow-y-auto p-6 bg-slate-50">
        <router-view v-slot="{ Component }">
          <transition 
            name="fade-transform" 
            mode="out-in"
          >
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { ElMessageBox, ElMessage } from 'element-plus';
import {
  Odometer,
  Document,
  Shop,
  User,
  Setting,
  Bicycle,
  Bell,
  ArrowDown,
  SwitchButton,
  Fold,
  Expand
} from '@element-plus/icons-vue';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const isCollapse = ref(false);

// Menu definition
const menuItems = computed(() => [
  {
    path: '/dashboard',
    title: '数据面板',
    icon: Odometer,
    show: true
  },
  {
    path: '/orders',
    title: '订单管理',
    icon: Document,
    show: true
  },
  {
    path: '/shops',
    title: '店铺管理',
    icon: Shop,
    show: true
  },
  {
    path: '/accounts',
    title: '账号管理',
    icon: User,
    show: authStore.isAdmin // Only admins can access
  },
  {
    path: '/settings',
    title: '系统设置',
    icon: Setting,
    show: true
  }
]);

const currentPageTitle = computed(() => {
  return route.meta.title || '首页';
});

const roleLabel = computed(() => {
  const role = authStore.user?.role;
  if (role === 'admin') return '系统管理员';
  if (role === 'operator') return '调度专员';
  return '骑手';
});

const handleCommand = (command) => {
  if (command === 'logout') {
    ElMessageBox.confirm(
      '确定要退出当前账号并返回登录页吗？',
      '提示',
      {
        confirmButtonText: '确定退出',
        cancelButtonText: '取消',
        type: 'warning',
        confirmButtonClass: 'el-button--primary'
      }
    ).then(() => {
      authStore.logout();
      ElMessage.success('已安全退出登录');
      router.push('/login');
    }).catch(() => {});
  }
};
</script>

<style scoped>
/* Page slide and fade transition */
.fade-transform-leave-active,
.fade-transform-enter-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.fade-transform-enter-from {
  opacity: 0;
  transform: translateX(-15px);
}

.fade-transform-leave-to {
  opacity: 0;
  transform: translateX(15px);
}
</style>
