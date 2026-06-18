const { createApp, ref, reactive, onMounted } = Vue;
const { showSuccessToast, showFailToast, showConfirmDialog } = vant;

const app = createApp({
    setup() {
        const loading = ref(false);
        const finished = ref(false);
        const todoList = ref([]);
        const showCancel = ref(true);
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
            priority: ''
        });

        const mockData = [
            { title: '完成季度汇报PPT', deadline: '2026-06-25', priority: '高', done: false, status: '' },
            { title: '整理客户反馈数据', deadline: '2026-06-20', priority: '中', done: false, status: '' },
            { title: '提交月度报销', deadline: '2026-06-15', priority: '低', done: true, status: 'done' }
        ];

        const goBack = () => history.back();

        const getPriorityClass = (priority) => {
            const classMap = { '高': 'high', '中': 'medium', '低': 'low' };
            return classMap[priority] || 'medium';
        };

        const onLoad = () => {
            if (todoList.value.length === 0) {
                todoList.value = mockData;
            }
            finished.value = true;
            loading.value = false;
        };

        const toggleTodo = (index) => {
            const todo = todoList.value[index];
            todo.done = !todo.done;
            todo.status = todo.done ? 'done' : '';
            showSuccessToast(todo.done ? '任务已完成' : '任务已恢复');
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
            newTodo.priority = selectedOptions[0].text;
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
            if (!newTodo.priority) {
                showFailToast('请选择优先级');
                return false;
            }
            todoList.value.unshift({
                title: newTodo.title,
                deadline: newTodo.deadline,
                priority: newTodo.priority,
                done: false,
                status: ''
            });
            showSuccessToast('待办添加成功');
            newTodo.title = '';
            newTodo.deadline = '';
            newTodo.priority = '';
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
            showCancel,
            showAddDialog,
            showDatePicker,
            showPriorityPicker,
            selectedDate,
            minDate,
            maxDate,
            priorityOptions,
            newTodo,
            goBack,
            getPriorityClass,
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