import { createApp } from 'vue';
import { createPinia } from 'pinia';
import ElementPlus from 'element-plus';
import zhCn from 'element-plus/es/locale/lang/zh-cn';
import * as ElementPlusIconsVue from '@element-plus/icons-vue';

// Styles
import 'element-plus/dist/index.css';
import './assets/index.css';

// Components & Routes
import App from './App.vue';
import router from './router';

const app = createApp(App);
const pinia = createPinia();

// Register Element Plus with Chinese localization
app.use(ElementPlus, {
  locale: zhCn
});

// Register all Element Plus icons globally
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}

app.use(pinia);
app.use(router);

app.mount('#app');
