const { createApp, ref, onMounted, onUnmounted } = Vue;
const { showSuccessToast } = vant;

const app = createApp({
  setup() {
    const activeTab = ref(0);
    const userName = ref('张三');
    const deptName = ref('研发部');
    const currentTime = ref('00:00:00');
    const currentDate = ref('');
    const location = ref('');
    const clockBtnText = ref('上班打卡');

    const records = ref([
      { title: '上班打卡 (上班时间 09:00)', time: '' },
      { title: '下班打卡 (下班时间 18:00)', time: '' }
    ]);
        
    let timer = null;
        
    const updateTime = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      currentTime.value = `${hours}:${minutes}:${seconds}`;
      const year = now.getFullYear();
      const month = now.getMonth() + 1;
      const date = now.getDate();
      const weekDays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
      const day = weekDays[now.getDay()];
      currentDate.value = `${year}年${month}月${date}日 ${day}`;
      // 动态更新打卡按钮文本
      if (now.getHours() >= 12) {
        clockBtnText.value = '下班打卡';
      } else {
        clockBtnText.value = '上班打卡';
      }
    };

    const goBack = () => {
      history.back();
    };

    const handleClock = () => {
      const now = new Date();
      const timeStr = currentTime.value.substring(0, 5);
      if (now.getHours() < 12) {
          records.value[0].time = timeStr;
          showSuccessToast('上班打卡成功');
      } else {
          records.value[1].time = timeStr;
          showSuccessToast('下班打卡成功');
      }
    };

    const viewRecords = (type) => {
      const typeMap = {
        'yesterday': '前一天打卡记录',
        'week': '本周打卡记录',
        'month': '本月打卡记录',
        'lastMonth': '上月打卡记录'
      };
      showSuccessToast('正在获取 ' + typeMap[type]);
    };

    onMounted(() => {
      updateTime();
      timer = setInterval(updateTime, 1000);

      setTimeout(() => {
          location.value = '广东省广州市天河区天河路123号网林科技大厦';
      }, 1200);
    });

    onUnmounted(() => {
      if (timer) {
          clearInterval(timer);
      }
    });

    return {
      activeTab,
      userName,
      deptName,
      currentTime,
      currentDate,
      location,
      clockBtnText,
      records,
      goBack,
      handleClock,
      viewRecords
    };
  }
});
app.use(vant);
app.mount('#app');