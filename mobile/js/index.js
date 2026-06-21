import { httpResult, setSessionStorage, tabbarItems } from './myPub.js';

const { createApp, ref, reactive } = Vue

const response = await fetch('views/index_views.html');
const template = await response.text();

const app = createApp({
  template,
  setup() {
    const active = ref(1);
    const userName = ref('张三');
    const currentDate = ref('');
    const currentTime = ref('');
    const greeting = ref('');
    const clockInTime = ref('08:55');
    const clockOutTime = ref('');

    const updateDateTime = () => {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      const weekDays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
      const weekDay = weekDays[now.getDay()];
      currentDate.value = `${year}-${month}-${day} ${weekDay}`;

      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      currentTime.value = `${hours}:${minutes}:${seconds}`;

      const hour = now.getHours();
      if (hour < 9) {
        greeting.value = '早上好';
      } else if (hour < 12) {
        greeting.value = '上午好';
      } else if (hour < 14) {
        greeting.value = '中午好';
      } else if (hour < 18) {
        greeting.value = '下午好';
      } else {
        greeting.value = '晚上好';
      }
    };

    updateDateTime();
    setInterval(updateDateTime, 1000);

    return {
      active,
      userName,
      currentDate,
      currentTime,
      greeting,
      clockInTime,
      clockOutTime,
<<<<<<< HEAD
      tabbarItems,
=======
      tabbarItems
>>>>>>> a903e471f32881d7d67184add87f04d86e63eb33
    };
  }
});
app.use(vant);
app.mount('#app');
