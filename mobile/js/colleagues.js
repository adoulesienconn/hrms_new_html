import { httpResult } from './myPub.js';

const { createApp, ref } = Vue;

const app = createApp({
  setup() {
    const activeTab = ref(0);  // 控制默认展现“全部同事”
    const searchVal = ref(''); // 搜索词双向绑定

    // 顶部左侧返回上一页机制
    const goBack = () => {
      window.history.back();
    };

    return {
      activeTab,
      searchVal,
      goBack
    };
  }
});

app.use(vant);
app.mount('#app');