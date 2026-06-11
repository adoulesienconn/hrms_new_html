import { httpResult } from './myPub.js';

const { createApp, ref, reactive, onMounted } = Vue;

// ✅ 确保 app 实例正确定义
const app = createApp({
  setup() {
    const urlParams = new URLSearchParams(window.location.search);
    const scene = ref(urlParams.get('scene') || 'edit');
    
    // 状态控制
    const loading = ref(true);
    const showMonthPicker = ref(false);
    
    // 动态获取当前年月
    const now = new Date();
    const currentYear = String(now.getFullYear());
    const currentMonthStr = String(now.getMonth() + 1).padStart(2, '0');
    
    // 页面顶部的文字展示（如：2026年06月）
    const currentMonth = ref(`${currentYear}年${currentMonthStr}月`); 
    
    // ✅ 【Vant 4 专享修改】配置时间选择器的 v-model
    // Vant 4 的 DatePicker 组件要求传入一个字符串数组，例如 ['2026', '06']
    const pickerDate = ref([currentYear, currentMonthStr]);
    
    const minDate = new Date(2020, 0, 1);
    const maxDate = new Date();

    // 1. 月度考勤宏观汇总对象数据结构
    const summary = reactive({
      dutyDays: 0,       // 出勤天数
      exceptionDays: 0,  // 迟到早退次数
      absentDays: 0,     // 旷工天数
      leaveDays: 0       // 请假天数
    });

    // 2. 考勤流水列表数组数据结构
    const attendanceList = ref([]);

    // 异步获取后端考勤数据
    const fetchAttendanceData = async (month) => {
      loading.value = true;
      try {
        const url = `/api/attendance/detail?month=${month}`; 
        const res = await httpResult(url, 'GET');
        
        if (res && res.code === 200) {
          summary.dutyDays = res.data.summary.dutyDays || 0;
          summary.exceptionDays = res.data.summary.exceptionDays || 0;
          summary.absentDays = res.data.summary.absentDays || 0;
          summary.leaveDays = res.data.summary.leaveDays || 0;

          attendanceList.value = res.data.list || [];
        } else {
          vant.showFailToast(res.message || '获取考勤数据失败');
        }
      } catch (error) {
        console.error('网络请求异常:', error);
        vant.showFailToast('服务器网络异常，请稍后再试');
      } finally {
        loading.value = false;
      }
    };

    // ✅ 【Vant 4 专享修改】月份确认切换回调
    // Vant 4 点击确认时，传回的是一个包含 selectedValues 等属性的对象
    const onMonthConfirm = (result) => {
  const { selectedValues } = result; 
  
  if (selectedValues && selectedValues.length >= 2) {
    const year = selectedValues[0];
    const month = selectedValues[1];
    
    // ✅ 修复：同步更新 pickerDate，保证下次打开选择器时滚轮位置正确
    pickerDate.value = [year, month];

    // 更新界面顶部的月份文字
    currentMonth.value = `${year}年${month}月`;
    // 关闭弹窗
    showMonthPicker.value = false;
    
    // 携带新选择的月份重新异步加载后端数据
    fetchAttendanceData(`${year}-${month}`);
  }
};

    const getTagType = (status) => {
      const typeMap = {
        'NORMAL': 'success',     // 正常
        'LATE': 'danger',        // 迟到/早退
        'UNCLOCKED': 'warning',   // 未下班
        'LEAVE': 'primary',      // 请假/出差
        'REST': 'default'        // 休息
      };
      return typeMap[status] || 'default';
    };

    // 页面初始化生命周期
    onMounted(() => {
      // 初始化加载当前月份的后端数据
      fetchAttendanceData(`${currentYear}-${currentMonthStr}`);
    });

    return {
      scene,
      loading,
      showMonthPicker,
      currentMonth,
      pickerDate,
      minDate,
      maxDate,
      summary,
      attendanceList,
      onMonthConfirm,
      getTagType,
    };
  }
});

// 注册组件并挂载
app.use(vant);
app.mount('#app');