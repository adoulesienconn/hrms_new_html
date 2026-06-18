const { createApp, ref, reactive, computed, onMounted } = Vue;
const { showSuccessToast } = vant;

const app = createApp({
    setup() {
        const showMonthPicker = ref(false);
        const selectedMonth = ref([]);
        const minDate = new Date(2020, 0, 1);
        const maxDate = new Date();

        const currentMonthDisplay = ref('');
        const salaryData = ref(null);
        const historyList = ref([]);

        // ✨ 新增：动态计算并过滤掉 net 属性的薪资数据
        const filteredSalaryData = computed(() => {
            if (!salaryData.value) return null;
            
            // 浅拷贝一份数据，并移除其中的 net，防止在模板中产生循环与判断冲突
            const data = { ...salaryData.value };
            delete data.net; 
            return data;
        });

        // 模拟工资数据
        const generateSalary = (year, month) => {
            const base = 8000 + Math.floor(Math.random() * 2000);
            const performance = Math.floor(Math.random() * 3000);
            const bonus = Math.floor(Math.random() * 1000);
            const deduction = Math.floor(Math.random() * 500);
            const net = base + performance + bonus - deduction;
            return {
                base: { label: '基本工资', value: base },
                performance: { label: '绩效工资', value: performance },
                bonus: { label: '奖金', value: bonus },
                deduction: { label: '扣款', value: deduction },
                net: { label: '实发工资', value: net }
            };
        };

        const loadSalary = (year, month) => {
            const display = `${year}年${month}月`;
            currentMonthDisplay.value = display;
            salaryData.value = generateSalary(year, month);
            // 保存到历史（模拟）
            const exist = historyList.value.find(h => h.month === display);
            if (!exist) {
                historyList.value.unshift({
                    month: display,
                    net: salaryData.value.net.value,
                    year, month
                });
            }
        };

        const goBack = () => history.back();

        const onMonthConfirm = ({ selectedValues }) => {
            const year = parseInt(selectedValues[0]);
            const month = parseInt(selectedValues[1]);
            loadSalary(year, month);
            showMonthPicker.value = false;
        };

        const selectHistory = (item) => {
            loadSalary(item.year, item.month);
            showSuccessToast(`已切换到${item.month}`);
        };

        onMounted(() => {
            const now = new Date();
            const year = now.getFullYear();
            const month = now.getMonth() + 1;
            selectedMonth.value = [String(year), String(month).padStart(2, '0')];
            loadSalary(year, month);
        });

        return {
            showMonthPicker,
            selectedMonth,
            minDate,
            maxDate,
            currentMonthDisplay,
            salaryData,
            filteredSalaryData, 
            historyList,
            goBack,
            onMonthConfirm,
            selectHistory
        };
    }
});
app.use(vant);
app.mount('#app');