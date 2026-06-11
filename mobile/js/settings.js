import { httpResult } from './myPub.js';

const { createApp, ref } = Vue;

const response = await fetch('views/settings_views.html');
const template = await response.text();

const app = createApp({
  template,
  setup() {
    const active = ref(3); // 设置页高亮索引为 3
    const { showSuccessToast, showConfirmDialog } = vant;

    // 新增：开关状态响应变量
    const notifyChecked = ref(true);
    const darkModeChecked = ref(false);

    // 返回上一页
    const goBack = () => {
      window.history.back();
    };

    // 单元格点击跳转跳转
    const onNavigate = (type) => {
      showSuccessToast(`跳转到对应的 ${type} 页面`);
    };

    // 夜间模式切换提示
    const onDarkModeChange = (checked) => {
      showSuccessToast(checked ? '已开启深色模式' : '已关闭深色模式');
    };

    // 清除缓存
    const clearCache = () => {
      showSuccessToast('本地缓存清理完成');
    };

    // 检查版本
    const checkVersion = () => {
      showSuccessToast('当前已是最新版本');
    };

    // 切换账号
    const switchAccount = () => {
      showConfirmDialog({
        title: '提示',
        message: '确定要切换账号吗？',
      }).then(() => {
        location.assign('login.html');
      }).catch(() => {});
    };

    // 退出登录
    const logout = () => {
      showConfirmDialog({
        title: '提示',
        message: '确定要退出登录吗？',
      }).then(() => {
        sessionStorage.removeItem('token');
        showSuccessToast('已安全退出');
        setTimeout(() => {
          location.assign('login.html');
        }, 1200);
      }).catch(() => {});
    };

    return {
      active,
      notifyChecked,
      darkModeChecked,
      goBack,
      onNavigate,
      onDarkModeChange,
      clearCache,
      checkVersion,
      switchAccount,
      logout
    };
  }
});
app.use(vant);
app.mount('#app');