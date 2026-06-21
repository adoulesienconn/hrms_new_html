import { httpResult } from '../js/myPub.js';

const { createApp, ref, onMounted, onUnmounted } = Vue;
const { showSuccessToast, showFailToast, showLoadingToast, closeToast } = vant;

const app = createApp({
  setup() {
    const activeTab = ref(0);
    const userName = ref('张三');
    const deptName = ref('研发部');
    const currentTime = ref('00:00:00');
    const currentDate = ref('');
    const location = ref('');
    const clockBtnText = ref('上班打卡');
    // 防止重复打卡的节流标志
    const clocking = ref(false);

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
      if (now.getHours() >= 12) {
        clockBtnText.value = '下班打卡';
      } else {
        clockBtnText.value = '上班打卡';
      }
    };

    const goBack = () => {
      history.back();
    };

    // 核心改造：handleClock 接入后端 API
    const handleClock = async () => {
      // 防止重复点击
      if (clocking.value) return;
      clocking.value = true;

      const now = new Date();
      const isCheckIn = now.getHours() < 12;
      const checkType = isCheckIn ? '上班' : '下班';
      const timeStr = currentTime.value.substring(0, 5);

      // 构造与后端 check/addcheck 匹配的参数
      // checkTime 格式：YYYY-MM-DD HH:mm:ss（与网页端 element-plus 表单一致）
      const pad = (n) => String(n).padStart(2, '0');
      const checkTime = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

      const loadingToast = showLoadingToast({ message: '打卡中...', forbidClick: true });

      try {
        const res = await httpResult('check/addcheck', {
          checkTime,
          checkType,
          // checkStatus 由后端根据规则（是否迟到/早退）自动判定；
          //    前端传 '正常' 作为默认值，后端可覆盖
          checkStatus: '正常',
          address: location.value || '',
          remark: ''
        });

        closeToast();

        if (res && res.code === 0) {
          // 更新当天本地展示记录
          if (isCheckIn) {
            records.value[0].time = timeStr;
          } else {
            records.value[1].time = timeStr;
          }
          showSuccessToast(`${checkType}打卡成功`);

          // 通知其他标签页（"我的"考勤概述）刷新数据
          // BroadcastChannel 在同源多标签页之间广播消息
          try {
            const bc = new BroadcastChannel('attendance_update');
            bc.postMessage({ type: 'clock', checkType, checkTime });
            bc.close();
          } catch (_) {
            // 不支持 BroadcastChannel 的环境静默忽略
          }
        } else {
          showFailToast((res && res.msg) || '打卡失败，请重试');
        }
      } catch (error) {
        closeToast();
        console.error('打卡请求异常:', error);
        showFailToast('网络异常，请检查连接后重试');
      } finally {
        clocking.value = false;
      }
    };

    // viewRecords 跳转到"我的"考勤明细页面（attendance-my.html）
    const viewRecords = (type) => {
      const monthMap = {
        yesterday: null,   // 昨日记录直接跳转明细页，由页面内切换
        week: null,
        month: null,
        lastMonth: null
      };
      // 计算目标月份参数（上月历史需传上月）
      const now = new Date();
      let targetYear = now.getFullYear();
      let targetMonth = now.getMonth() + 1;

      if (type === 'lastMonth') {
        targetMonth -= 1;
        if (targetMonth === 0) { targetMonth = 12; targetYear -= 1; }
      }

      const monthStr = `${targetYear}-${String(targetMonth).padStart(2, '0')}`;
      // 跳转到"我的"考勤明细页，携带月份参数
      window.location.href = `../attendance-my.html?scene=edit&month=${monthStr}`;
    };

    // ✅ 页面加载时从后端拉取今日打卡记录，恢复打卡状态
    const fetchTodayRecords = async () => {
      const now = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
      try {
        const res = await httpResult('check/checks', {
          checkTimeStart: today,
          checkTimeEnd: today,
          pageSize: 10
        });
        if (res && res.code === 0 && Array.isArray(res.data)) {
          res.data.forEach(item => {
            const t = item.checkTime ? item.checkTime.substring(11, 16) : '';
            if (item.checkType === '上班' && t) records.value[0].time = t;
            if (item.checkType === '下班' && t) records.value[1].time = t;
          });
        }
      } catch (_) {
        // 静默失败，不影响打卡主功能
      }
    };

    onMounted(() => {
      updateTime();
      timer = setInterval(updateTime, 1000);
      // 模拟定位（真实项目替换为 navigator.geolocation）
      setTimeout(() => {
        location.value = '广东省广州市天河区天河路123号网林科技大厦';
      }, 1200);
      // 恢复今日打卡状态
      fetchTodayRecords();
    });

    onUnmounted(() => {
      if (timer) clearInterval(timer);
    });

    return {
      activeTab,
      userName,
      deptName,
      currentTime,
      currentDate,
      location,
      clockBtnText,
      clocking,
      records,
      goBack,
      handleClock,
      viewRecords
    };
  }
});
app.use(vant);
app.mount('#app');