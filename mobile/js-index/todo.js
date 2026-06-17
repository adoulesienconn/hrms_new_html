const { createApp, ref, reactive, onMounted } = Vue;
const { showSuccessToast, showFailToast, showConfirmDialog } = vant;

const app = createApp({
    setup() {
        const loading = ref(false);
        const finished = ref(false);
        const todoList = ref([]);
        const showAddDialog = ref(false);
        const showDatePicker = ref(false);
        const showPriorityPicker = ref(false);
        const selectedDate = ref([]);
        const minDate = new Date(2020, 0, 1);
        const maxDate = new Date(2030, 11, 31);
        const priorityOptions = ref([
            { text: '高', value: 'high' },
            { text: '中', value: 'medium' },
            { text: '低', value: 'low' }
        ]);

        const newTodo = reactive({
            title: '',
            deadline: '',
            priority: 'medium'
        });

        const mockData = [
            { title: '完成季度汇报PPT', deadline: '2026-06-25', priority: 'high', priorityText: '高', done: false },
            { title: '整理客户反馈数据', deadline: '2026-06-20', priority: 'medium', priorityText: '中', done: false },
            { title: '提交月度报销', deadline: '2026-06-15', priority: 'low', priorityText: '低', done: true }
        ];

        const goBack = () => history.back();

        const onLoad = () => {
            if (todoList.value.length === 0) {
                todoList.value = mockData;
            }
            finished.value = true;
            loading.value = false;
        };

        const toggleTodo = (index) => {
            todoList.value[index].done = !todoList.value[index].done;
            showSuccessToast(todoList.value[index].done ? '任务已完成' : '任务已恢复');
        };

        const deleteTodo = async (index) => {
            try {
                await showConfirmDialog({
                    title: '删除确认',
                    message: '确定删除该待办事项吗？',
                    confirmButtonColor: '#ee0a24'
                });
                todoList.value.splice(index, 1);
                showSuccessToast('已删除');
            } catch (error) {
                // 取消
            }
        };

        const onDateConfirm = ({ selectedValues }) => {
            newTodo.deadline = selectedValues.join('-');
            showDatePicker.value = false;
        };

        const onPriorityConfirm = ({ selectedOptions }) => {
            const val = selectedOptions[0].value;
            newTodo.priority = val;
            showPriorityPicker.value = false;
        };

        const addTodo = () => {
            if (!newTodo.title.trim()) {
                showFailToast('请输入任务标题');
                return false;
            }
            if (!newTodo.deadline) {
                showFailToast('请选择截止日期');
                return false;
            }
            const priorityMap = { high: '高', medium: '中', low: '低' };
            todoList.value.unshift({
                title: newTodo.title,
                deadline: newTodo.deadline,
                priority: newTodo.priority,
                priorityText: priorityMap[newTodo.priority],
                done: false
            });
            showSuccessToast('待办添加成功');
            newTodo.title = '';
            newTodo.deadline = '';
            newTodo.priority = 'medium';
            return true;
        };

        onMounted(() => {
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
            todoList,
            showAddDialog,
            showDatePicker,
            showPriorityPicker,
            selectedDate,
            minDate,
            maxDate,
            priorityOptions,
            newTodo,
            goBack,
            onLoad,
            toggleTodo,
            deleteTodo,
            onDateConfirm,
            onPriorityConfirm,
            addTodo
        };
    }
});

app.use(vant);
app.mount('#app');