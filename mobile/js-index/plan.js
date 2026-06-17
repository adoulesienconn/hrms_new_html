const { createApp, ref, reactive, onMounted } = Vue;
const { showSuccessToast, showFailToast, showConfirmDialog } = vant;

const app = createApp({
    setup() {
        const loading = ref(false);
        const finished = ref(false);
        const planList = ref([]);
        const showAddDialog = ref(false);
        const showDatePicker = ref(false);
        const showPriorityPicker = ref(false);
        const selectedDate = ref([]);
        const minDate = new Date(2020, 0, 1);
        const maxDate = new Date(2030, 11, 31);
        const priorityOptions = ref([
            { text: '高', value: '高' },
            { text: '中', value: '中' },
            { text: '低', value: '低' }
        ]);

        const newPlan = reactive({
            title: '',
            deadline: '',
            priority: '中'
        });

        // 模拟数据
        const mockData = [
            { title: '完成项目需求文档', deadline: '2026-06-20', priority: '高', status: 'todo', statusText: '待办' },
            { title: '与客户沟通需求变更', deadline: '2026-06-18', priority: '中', status: 'done', statusText: '已完成' },
            { title: '提交周报', deadline: '2026-06-14', priority: '低', status: 'overdue', statusText: '已逾期' }
        ];

        const goBack = () => history.back();

        const onLoad = () => {
            // 模拟加载
            if (planList.value.length === 0) {
                planList.value = mockData;
            }
            finished.value = true;
            loading.value = false;
        };

        const onDateConfirm = ({ selectedValues }) => {
            newPlan.deadline = selectedValues.join('-');
            showDatePicker.value = false;
        };

        const onPriorityConfirm = ({ selectedOptions }) => {
            newPlan.priority = selectedOptions[0].value;
            showPriorityPicker.value = false;
        };

        const addPlan = () => {
            if (!newPlan.title.trim()) {
                showFailToast('请输入计划标题');
                return false; // 阻止Dialog关闭
            }
            if (!newPlan.deadline) {
                showFailToast('请选择截止日期');
                return false;
            }
            // 添加新计划
            planList.value.unshift({
                title: newPlan.title,
                deadline: newPlan.deadline,
                priority: newPlan.priority,
                status: 'todo',
                statusText: '待办'
            });
            showSuccessToast('计划添加成功');
            // 重置表单
            newPlan.title = '';
            newPlan.deadline = '';
            newPlan.priority = '中';
            return true;
        };

        onMounted(() => {
            // 初始化日期默认值
            const now = new Date();
            selectedDate.value = [
                String(now.getFullYear()),
                String(now.getMonth() + 1).padStart(2, '0'),
                String(now.getDate()).padStart(2, '0')
            ];
        });

        return {
            loading,
            finished,
            planList,
            showAddDialog,
            showDatePicker,
            showPriorityPicker,
            selectedDate,
            minDate,
            maxDate,
            priorityOptions,
            newPlan,
            goBack,
            onLoad,
            onDateConfirm,
            onPriorityConfirm,
            addPlan
        };
    }
});

app.use(vant);
app.mount('#app');