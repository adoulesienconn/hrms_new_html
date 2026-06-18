const { createApp, ref, reactive, computed, onMounted } = Vue;

const app = createApp({
    setup() {
        // 计划列表
        const planList = ref([
            { title: '完成项目报告', deadline: '2026-06-20', priority: '高', status: 'todo', statusText: '待办' },
            { title: '团队会议', deadline: '2026-06-18', priority: '中', status: 'done', statusText: '已完成' },
            { title: '代码审查', deadline: '2026-06-15', priority: '高', status: 'overdue', statusText: '已逾期' },
        ]);
            
        // 加载状态（模拟）
        const loading = ref(false);
        const finished = ref(true);
        
        // 新增表单
        const newPlan = reactive({ title: '', deadline: '', priority: '' });
        // 编辑表单
        const editForm = reactive({ title: '', deadline: '', priority: '' });
        const editIndex = ref(-1);
        
        // 弹窗显示
        const showAddDialog = ref(false);
        const showEditDialog = ref(false);
        const showDatePicker = ref(false);
        const showPriorityPicker = ref(false);
        
        // 日期选择器
        const today = new Date();
        const selectedDate = ref([
            String(today.getFullYear()),
            String(today.getMonth() + 1).padStart(2, '0'),
            String(today.getDate()).padStart(2, '0')
        ]);
        const minDate = new Date(2020, 0, 1);
        const maxDate = new Date(2030, 11, 31);
        
        // 优先级选项（适配 Vant 4 对象数组格式）
        const priorityOptions = [
            { text: '高', value: '高' },
            { text: '中', value: '中' },
            { text: '低', value: '低' }
        ];

        function getPriorityClass(priority) {
            const map = {
                '高': 'high',
                '中': 'medium',
                '低': 'low'
            };
            return map[priority] || 'medium';
        }

        // 方法
        function goBack() {
            history.back();
        }

        function onLoad() {
            loading.value = false;
        }

        function toggleStatus(index) {
            const item = planList.value[index];
            const map = {
                'todo': { status: 'done', statusText: '已完成' },
                'done': { status: 'todo', statusText: '待办' },
                'overdue': { status: 'todo', statusText: '待办' }
            };
            const next = map[item.status] || map['todo'];
            item.status = next.status;
            item.statusText = next.statusText;
        }

        function editPlan(index) {
            const item = planList.value[index];
            editIndex.value = index;
            editForm.title = item.title;
            editForm.deadline = item.deadline;
            editForm.priority = item.priority;
            showEditDialog.value = true;
        }

        function deletePlan(index) {
            if (confirm('确定删除该计划吗？')) {
                planList.value.splice(index, 1);
            }
        }

        // 【修改点 1】拦截新增弹窗的关闭动作
        function onBeforeAddClose(action) {
            if (action === 'confirm') {
                // 点击确定时进行校验
                if (!newPlan.title || !newPlan.deadline || !newPlan.priority) {
                    vant.showToast('请完整填写信息');
                    return false; // 返回 false 拦截弹窗，使其不关闭
                }
                
                // 校验通过，执行添加
                planList.value.push({
                    title: newPlan.title,
                    deadline: newPlan.deadline,
                    priority: newPlan.priority,
                    status: 'todo',
                    statusText: '待办'
                });
                
                // 清空表单
                newPlan.title = '';
                newPlan.deadline = '';
                newPlan.priority = '';
                return true; // 返回 true 允许弹窗关闭
            }
            return true; // 点击取消按钮，直接允许关闭
        }

        // 【修改点 2】拦截编辑弹窗的关闭动作
        function onBeforeEditClose(action) {
            if (action === 'confirm') {
                // 点击确定时进行校验
                if (!editForm.title || !editForm.deadline || !editForm.priority) {
                    vant.showToast('请完整填写信息');
                    return false; // 返回 false 拦截弹窗，使其不关闭
                }
                
                // 校验通过，执行更新
                const index = editIndex.value;
                if (index !== -1) {
                    const item = planList.value[index];
                    item.title = editForm.title;
                    item.deadline = editForm.deadline;
                    item.priority = editForm.priority;
                }
                return true; // 返回 true 允许弹窗关闭
            }
            return true; // 点击取消或者点击外部，直接允许关闭
        }

        function onDateConfirm({ selectedValues }) {
            const d = selectedValues.join('-');
            if (showAddDialog.value) {
                newPlan.deadline = d;
            } else if (showEditDialog.value) {
                editForm.deadline = d;
            }
            showDatePicker.value = false;
        }

        function onPriorityConfirm({ selectedValues }) {
            const val = selectedValues[0];
            if (showAddDialog.value) {
                newPlan.priority = val;
            } else if (showEditDialog.value) {
                editForm.priority = val;
            }
            showPriorityPicker.value = false;
        }

        return {
            planList,
            loading,
            finished,
            newPlan,
            editForm,
            editIndex,
            showAddDialog,
            showEditDialog,
            showDatePicker,
            showPriorityPicker,
            selectedDate,
            minDate,
            maxDate,
            priorityOptions,
            getPriorityClass,
            goBack,
            onLoad,
            toggleStatus,
            editPlan,
            deletePlan,
            onBeforeAddClose,
            onBeforeEditClose,
            onDateConfirm,
            onPriorityConfirm
        };
    }
});
app.use(vant);
app.mount('#app');