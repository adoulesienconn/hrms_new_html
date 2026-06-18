const { createApp, ref, reactive } = Vue;
const { showSuccessToast, showFailToast, showConfirmDialog } = vant;

const app = createApp({
    setup() {
        const loading = ref(false);
        const finished = ref(false);
        const positionList = ref([]);
        const showCancel = ref(true);
        const showAddDialog = ref(false);
        const showEditDialog = ref(false);
        const editIndex = ref(-1);

        const newPosition = reactive({
            name: '',
            department: '',
            description: ''
        });

        const editPositionData = reactive({
            name: '',
            department: '',
            description: ''
        });

        const mockData = [
            { name: '高级前端工程师', department: '研发中心', description: '负责Web应用架构与核心模块开发' },
            { name: '产品经理', department: '产品部', description: '负责需求分析、产品规划与迭代' },
            { name: '运维工程师', department: '技术保障部', description: '负责系统部署、监控与故障处理' }
        ];

        const goBack = () => history.back();

        const onLoad = () => {
            if (positionList.value.length === 0) {
                positionList.value = mockData;
            }
            finished.value = true;
            loading.value = false;
        };

        const addPosition = () => {
            if (!newPosition.name.trim()) {
                showFailToast('请输入职位名称');
                return false;
            }
            if (!newPosition.department.trim()) {
                showFailToast('请输入所属部门');
                return false;
            }
            positionList.value.unshift({
                name: newPosition.name,
                department: newPosition.department,
                description: newPosition.description || '暂无描述'
            });
            showSuccessToast('职位添加成功');
            newPosition.name = '';
            newPosition.department = '';
            newPosition.description = '';
            return true;
        };

        const editPosition = (item, index) => {
            editIndex.value = index;
            Object.assign(editPositionData, item);
            showEditDialog.value = true;
        };

        const saveEdit = () => {
            if (!editPositionData.name.trim()) {
                showFailToast('请输入职位名称');
                return false;
            }
            if (!editPositionData.department.trim()) {
                showFailToast('请输入所属部门');
                return false;
            }
            positionList.value[editIndex.value] = { ...editPositionData };
            showSuccessToast('职位修改成功');
            return true;
        };

        const deletePosition = () => {
            showConfirmDialog({
                title: '确认删除',
                message: '确定要删除该职位吗？',
                confirmButtonText: '删除',
                cancelButtonText: '取消',
            }).then(() => {
                positionList.value.splice(editIndex.value, 1);
                showEditDialog.value = false;
                showSuccessToast('职位删除成功');
            }).catch(() => {
                
            });
        };

        return {
            loading,
            finished,
            positionList,
            showAddDialog,
            showEditDialog,
            showCancel,
            newPosition,
            editPositionData,
            goBack,
            onLoad,
            addPosition,
            editPosition,
            saveEdit,
            deletePosition
        };
    }
});

app.use(vant);
app.mount('#app');