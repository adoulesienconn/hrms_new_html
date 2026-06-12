import { httpResult, setSessionStorage, tabbarItems } from './myPub.js';

const { createApp, ref } = Vue;

const response = await fetch('views/contacts_views.html');
const template = await response.text();

const app = createApp({
  template,
  setup() {
    const active = ref(2); // 底部标签栏保持“消息”激活状态 (索引为2)

    // 底部标签栏跳转控制
    const onChangeTab = (index) => {
      const urls = ['index.html', 'my.html', 'contacts.html', 'settings.html'];
      if (urls[index]) {
        location.assign(urls[index]);
      }
    };

    // 右上角点击图标跳转到同事通讯录列表
    const goToColleagues = () => {
      location.assign('colleagues.html');
    };

    return {
      active,
      onChangeTab,
      goToColleagues,
      tabbarItems
    };
  }
});
app.use(vant);
app.mount('#app');