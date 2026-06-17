const { createApp, ref, reactive } = Vue;
const { showSuccessToast, showFailToast } = vant;

const app = createApp({
    setup() {
        const loading = ref(false);
        const finished = ref(false);
        const recruitList = ref([]);
        const showAddDialog = ref(false);
        const showStatusPicker = ref(false);
        const statusOptions = ref([
            { text: '招聘中', value: 'open' },
            { text: '已关闭', value: 'closed' },
            { text: '待审核', value: 'pending' }
        ]);

        const newRecruit = reactive({
            name: '',
            department: '',
            count: '',
            status: 'open'
        });

        const mockData = [
            { name: 'Java开发工程师', department: '研发中心', count: 3, status: 'open', statusText: '招聘中' },
            { name: 'UI设计师', department: '产品部', count: 2, status: 'pending', statusText: '待审核' },
            { name: '销售经理', department: '销售部', count: 5, status: 'closed', statusText: '已关闭' }
        ];

        const goBack = () => history.back();

        const onLoad = () => {
            if (recruitList.value.length === 0) {
                recruitList.value = mockData;
            }
            finished.value = true;
            loading.value = false;
        };

        const onStatusConfirm = ({ selectedOptions }) => {
            newRecruit.status = selectedOptions[0].value;
            showStatusPicker.value = false;
        };

        const addRecruit = () => {
            if (!newRecruit.name.trim()) {
                showFailToast('请输入岗位名称');
                return false;
            }
            if (!newRecruit.department.trim()) {
                showFailToast('请输入所属部门');
                return false;
            }
            if (!newRecruit.count || parseInt(newRecruit.count) <= 0) {
                showFailToast('请输入有效招聘人数');
                return false;
            }
            const statusMap = { open: '招聘中', closed: '已关闭', pending: '待审核' };
            recruitList.value.unshift({
                name: newRecruit.name,
                department: newRecruit.department,
                count: parseInt(newRecruit.count),
                status: newRecruit.status,
                statusText: statusMap[newRecruit.status]
            });
            showSuccessToast('岗位发布成功');
            newRecruit.name = '';
            newRecruit.department = '';
            newRecruit.count = '';
            newRecruit.status = 'open';
            return true;
        };

        return {
            loading,
            finished,
            recruitList,
            showAddDialog,
            showStatusPicker,
            statusOptions,
            newRecruit,
            goBack,
            onLoad,
            onStatusConfirm,
            addRecruit
        };
    }
});

app.use(vant);
app.mount('#app');