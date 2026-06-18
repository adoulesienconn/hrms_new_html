const { createApp, ref, reactive } = Vue;
const { showSuccessToast, showFailToast, showConfirmDialog } = vant;

const app = createApp({
    setup() {
        const loading = ref(false);
        const finished = ref(false);
        const recruitList = ref([]);
        const showCancel = ref(true);
        const showAddDialog = ref(false);
        const showEditDialog = ref(false);
        const showStatusPicker = ref(false);
        const showEditStatusPicker = ref(false);
        const editIndex = ref(-1);
        const statusOptions = ref([
            { text: '招聘中', value: 'open' },
            { text: '已关闭', value: 'closed' },
            { text: '待审核', value: 'pending' }
        ]);

        const newRecruit = reactive({
            name: '',
            department: '',
            count: '',
            status: 'open',
            statusText: '招聘中'
        });

        const editRecruitData = reactive({
            name: '',
            department: '',
            count: '',
            status: 'open',
            statusText: ''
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
            newRecruit.statusText = selectedOptions[0].text;
            showStatusPicker.value = false;
        };

        const onEditStatusConfirm = ({ selectedOptions }) => {
            editRecruitData.status = selectedOptions[0].value;
            editRecruitData.statusText = selectedOptions[0].text;
            showEditStatusPicker.value = false;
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

        const editRecruit = (item, index) => {
            editIndex.value = index;
            Object.assign(editRecruitData, item);
            showEditDialog.value = true;
        };

        const saveEdit = () => {
            if (!editRecruitData.name.trim()) {
                showFailToast('请输入岗位名称');
                return false;
            }
            if (!editRecruitData.department.trim()) {
                showFailToast('请输入所属部门');
                return false;
            }
            if (!editRecruitData.count || parseInt(editRecruitData.count) <= 0) {
                showFailToast('请输入有效招聘人数');
                return false;
            }
            recruitList.value[editIndex.value] = { 
                ...editRecruitData,
                count: parseInt(editRecruitData.count)
            };
            showSuccessToast('岗位修改成功');
            return true;
        };

        const deleteRecruit = () => {
            showConfirmDialog({
                title: '确认删除',
                message: '确定要删除该招聘岗位吗？',
                confirmButtonText: '删除',
                cancelButtonText: '取消',
            }).then(() => {
                recruitList.value.splice(editIndex.value, 1);
                showEditDialog.value = false;
                showSuccessToast('岗位删除成功');
            }).catch(() => {
                
            });
        };

        return {
            loading,
            finished,
            recruitList,
            showAddDialog,
            showEditDialog,
            showCancel,
            showStatusPicker,
            showEditStatusPicker,
            statusOptions,
            newRecruit,
            editRecruitData,
            editIndex,
            goBack,
            onLoad,
            onStatusConfirm,
            onEditStatusConfirm,
            addRecruit,
            editRecruit,
            saveEdit,
            deleteRecruit
        };
    }
});

app.use(vant);
app.mount('#app');