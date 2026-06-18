const { createApp, ref, reactive, computed, onMounted } = Vue;
const { showSuccessToast, showFailToast, showConfirmDialog, showDialog } = vant;

const app = createApp({
    setup() {
        const activeTab = ref(0);
        const loading = ref(false);
        const finished = ref(false);
        const approvalList = ref([]);
        const showAddDialog = ref(false);
        const showTypePicker = ref(false);
        const showEditDialog = ref(false);
        const showEditTypePicker = ref(false);
        const showDatePicker = ref(false);
        const showEditDatePicker = ref(false);
        const selectedDate = ref([]);
        const editSelectedDate = ref([]);
        const minDate = new Date(2020, 0, 1);

        const typeOptions = ref([
            { text: '费用报销', value: '报销' },
            { text: '采购申请', value: '采购' },
            { text: '其他', value: '其他' }
        ]);

        const newApproval = reactive({
            type: '',
            typeText: '',
            date: '',
            title: '',
            amount: '',
            remark: '',
            files: []
        });

        const editApprovalData = reactive({
            type: '',
            typeText: '',
            date: '',
            title: '',
            amount: '',
            remark: '',
            files: [],
            status: 'pending',
            statusText: '审批中',
            itemRef: null
        });

        const mockData = [
            { title: '出差费用报销', type: '报销', amount: '3200', date: '2026-06-16', status: 'pending', statusText: '审批中' },
            { title: '办公设备采购', type: '采购', amount: '8500', date: '2026-06-10', status: 'rejected', statusText: '已驳回' },
            { title: '项目加班餐补', type: '报销', amount: '600', date: '2026-06-08', status: 'pending', statusText: '审批中' },
            { title: '办公用品采购', type: '采购', amount: '1200', date: '2026-06-05', status: 'approved', statusText: '已通过' }
        ];

        const filteredList = computed(() => {
            if (activeTab.value === 0) {
                return approvalList.value.filter(item => item.status === 'pending');
            } else {
                return approvalList.value.filter(item => item.status !== 'pending');
            }
        });

        // 工具函数：格式化今天日期
        const formatToday = () => {
            const now = new Date();
            return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        };

        const goBack = () => history.back();

        const onLoad = () => {
            if (approvalList.value.length === 0) {
                approvalList.value = mockData;
            }
            finished.value = true;
            loading.value = false;
        };

        const onTypeConfirm = ({ selectedOptions }) => {
            newApproval.type = selectedOptions[0].value;
            newApproval.typeText = selectedOptions[0].text;
            showTypePicker.value = false;
        };

        // 参照合同实现：使用 selectedValues.join('-') 格式化日期
        const onDateConfirm = ({ selectedValues }) => {
            newApproval.date = selectedValues.join('-');
            showDatePicker.value = false;
        };

        const onEditDateConfirm = ({ selectedValues }) => {
            editApprovalData.date = selectedValues.join('-');
            showEditDatePicker.value = false;
        };

        const addApproval = () => {
            if (!newApproval.type) {
                showFailToast('请选择审批类型');
                return false;
            }
            if (!newApproval.title.trim()) {
                showFailToast('请输入审批事由');
                return false;
            }
            if (!newApproval.amount || parseFloat(newApproval.amount) < 0) {
                showFailToast('请输入有效金额');
                return false;
            }
            approvalList.value.unshift({
                title: newApproval.title,
                type: newApproval.type,
                amount: newApproval.amount,
                remark: newApproval.remark,
                date: newApproval.date || formatToday(),
                status: 'pending',
                statusText: '审批中'
            });
            showSuccessToast('审批已提交');
            newApproval.type = '';
            newApproval.typeText = '';
            newApproval.title = '';
            newApproval.amount = '';
            newApproval.remark = '';
            newApproval.files = [];
            return true;
        };

        const editApproval = (item) => {
            editApprovalData.type = item.type;
            const option = typeOptions.value.find(opt => opt.value === item.type);
            editApprovalData.typeText = option ? option.text : '';
            editApprovalData.date = item.date || '';
            editApprovalData.title = item.title;
            editApprovalData.amount = item.amount;
            editApprovalData.remark = item.remark || '';
            editApprovalData.status = item.status;
            editApprovalData.statusText = item.statusText;
            editApprovalData.itemRef = item;
            editApprovalData.files = [];
            // 参照合同实现：将日期字符串转换为数组
            editSelectedDate.value = item.date ? item.date.split('-') : [];
            showEditDialog.value = true;
        };

        const onEditTypeConfirm = ({ selectedOptions }) => {
            editApprovalData.type = selectedOptions[0].value;
            editApprovalData.typeText = selectedOptions[0].text;
            showEditTypePicker.value = false;
        };

        const saveEdit = () => {
            if (editApprovalData.status === 'approved') {
                showFailToast('已通过的申请无法修改');
                return false;
            }
            if (!editApprovalData.type) {
                showFailToast('请选择审批类型');
                return false;
            }
            if (!editApprovalData.title.trim()) {
                showFailToast('请输入审批事由');
                return false;
            }
            if (!editApprovalData.amount || parseFloat(editApprovalData.amount) < 0) {
                showFailToast('请输入有效金额');
                return false;
            }
            if (editApprovalData.itemRef) {
                editApprovalData.itemRef.type = editApprovalData.type;
                editApprovalData.itemRef.title = editApprovalData.title;
                editApprovalData.itemRef.amount = editApprovalData.amount;
                editApprovalData.itemRef.remark = editApprovalData.remark;
                if (editApprovalData.itemRef.status !== 'pending') {
                    const actualIndex = approvalList.value.indexOf(editApprovalData.itemRef);
                    if (actualIndex >= 0) {
                        approvalList.value.splice(actualIndex, 1);
                    }
                    editApprovalData.itemRef.date = formatToday();
                    editApprovalData.itemRef.status = 'pending';
                    editApprovalData.itemRef.statusText = '审批中';
                    approvalList.value.push(editApprovalData.itemRef);
                }
            }
            showSuccessToast('修改成功');
            showEditDialog.value = false;
            return true;
        };

        // 修复：补上返回值，供 before-close 使用
        const handleEditConfirm = () => {
            if (editApprovalData.status === 'approved') {
                showEditDialog.value = false;
                return true;
            } else {
                return saveEdit();
            }
        };

        const deleteApproval = () => {
            if (editApprovalData.itemRef) {
                const actualIndex = approvalList.value.indexOf(editApprovalData.itemRef);
                if (actualIndex >= 0) {
                    approvalList.value.splice(actualIndex, 1);
                    showSuccessToast('删除成功');
                    showEditDialog.value = false;
                }
            }
        };

        const uploadImage = (target) => {
            const demoImages = [
                'https://fastly.jsdelivr.net/npm/@vant/assets/apple-1.jpeg',
                'https://fastly.jsdelivr.net/npm/@vant/assets/apple-2.jpeg',
                'https://fastly.jsdelivr.net/npm/@vant/assets/apple-3.jpeg'
            ];
            const randomImg = demoImages[Math.floor(Math.random() * demoImages.length)];
            if (target === 'new') {
                newApproval.files.push(randomImg);
            } else {
                editApprovalData.files.push(randomImg);
            }
            showSuccessToast('图片上传成功');
        };

        const deleteImage = async (target, index) => {
            try {
                await showConfirmDialog({
                    title: '删除确认',
                    message: '确定删除这张图片吗？',
                    confirmButtonColor: '#ee0a24'
                });
                if (target === 'new') {
                    newApproval.files.splice(index, 1);
                } else {
                    editApprovalData.files.splice(index, 1);
                }
            } catch (error) {
            }
        };

        // 参照合同实现：在 onMounted 中初始化日期
        onMounted(() => {
            const now = new Date();
            selectedDate.value = [
                String(now.getFullYear()),
                String(now.getMonth() + 1).padStart(2, '0'),
                String(now.getDate()).padStart(2, '0')
            ];
        });

        return {
            activeTab,
            loading,
            finished,
            approvalList,
            filteredList,
            showAddDialog,
            showTypePicker,
            showEditDialog,
            showEditTypePicker,
            showDatePicker,
            showEditDatePicker,
            selectedDate,
            editSelectedDate,
            minDate,
            typeOptions,
            newApproval,
            editApprovalData,
            goBack,
            onLoad,
            onTypeConfirm,
            onDateConfirm,
            onEditDateConfirm,
            addApproval,
            editApproval,
            onEditTypeConfirm,
            saveEdit,
            handleEditConfirm,
            deleteApproval,
            uploadImage,
            deleteImage
        };
    }
});

app.use(vant);
app.mount('#app');