const { createApp, ref, reactive, onMounted } = Vue;
const { showSuccessToast, showFailToast, showConfirmDialog } = vant;

const app = createApp({
    setup() {
        const loading = ref(false);
        const finished = ref(false);
        const contractList = ref([]);
        const showAddDialog = ref(false);
        const showEditDialog = ref(false);
        const showDatePicker = ref(false);
        const showEditDatePicker = ref(false);
        const showStatusPicker = ref(false);
        const showCancel = ref(true);
        const editIndex = ref(-1);
        const selectedDate = ref([]);
        const editSelectedDate = ref([]);
        const originalDate = ref('');
        const originalStatus = ref('');
        const minDate = new Date(2020, 0, 1);
        const maxDate = new Date(2030, 11, 31);

        const statusOptions = [
            { text: '待签署', value: 'pending' },
            { text: '生效中', value: 'active' },
            { text: '已过期', value: 'expired' }
        ];

        const newContract = reactive({
            name: '',
            party: '',
            date: '',
            amount: ''
        });

        const editContractData = reactive({
            name: '',
            party: '',
            date: '',
            amount: '',
            status: '',
            statusText: ''
        });

        const mockData = [
            { name: '技术开发服务协议', party: '云创科技', date: '2026-05-10', amount: '150000', status: 'active', statusText: '生效中' },
            { name: '软件采购合同', party: '智汇数据', date: '2026-04-01', amount: '80000', status: 'pending', statusText: '待签署' },
            { name: '运维服务合同', party: '开源软件', date: '2025-12-20', amount: '60000', status: 'expired', statusText: '已过期' }
        ];

        const goBack = () => history.back();

        const onLoad = () => {
            if (contractList.value.length === 0) {
                contractList.value = mockData;
            }
            finished.value = true;
            loading.value = false;
        };

        const onDateConfirm = ({ selectedValues }) => {
            newContract.date = selectedValues.join('-');
            showDatePicker.value = false;
        };

        const onEditDateConfirm = ({ selectedValues }) => {
            editContractData.date = selectedValues.join('-');
            showEditDatePicker.value = false;
        };

        const onStatusConfirm = ({ selectedOptions }) => {
            const newStatus = selectedOptions[0].value;
            const newStatusText = selectedOptions[0].text;
            
            if (originalStatus.value === 'expired' && newStatus !== 'expired') {
                const now = new Date();
                const newDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
                editContractData.date = newDate;
                editSelectedDate.value = [String(now.getFullYear()), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')];
            }
            
            editContractData.status = newStatus;
            editContractData.statusText = newStatusText;
            showStatusPicker.value = false;
        };

        const addContract = () => {
            if (!newContract.name.trim()) {
                showFailToast('请输入合同名称');
                return false;
            }
            if (!newContract.party.trim()) {
                showFailToast('请输入对方公司');
                return false;
            }
            if (!newContract.date) {
                showFailToast('请选择签订日期');
                return false;
            }
            if (!newContract.amount || parseFloat(newContract.amount) <= 0) {
                showFailToast('请输入有效金额');
                return false;
            }
            contractList.value.unshift({
                name: newContract.name,
                party: newContract.party,
                date: newContract.date,
                amount: newContract.amount,
                status: 'pending',
                statusText: '待签署'
            });
            showSuccessToast('合同添加成功');
            newContract.name = '';
            newContract.party = '';
            newContract.date = '';
            newContract.amount = '';
            return true;
        };

        const editContract = (item, index) => {
            editIndex.value = index;
            Object.assign(editContractData, item);
            originalDate.value = item.date;
            originalStatus.value = item.status;
            editSelectedDate.value = item.date.split('-');
            showEditDialog.value = true;
        };

        const saveEdit = () => {
            if (!editContractData.name.trim()) {
                showFailToast('请输入合同名称');
                return false;
            }
            if (!editContractData.party.trim()) {
                showFailToast('请输入对方公司');
                return false;
            }
            if (!editContractData.date) {
                showFailToast('请选择签订日期');
                return false;
            }
            if (!editContractData.amount || parseFloat(editContractData.amount) <= 0) {
                showFailToast('请输入有效金额');
                return false;
            }
            if (editContractData.status === 'expired' && editContractData.date === originalDate.value) {
                showFailToast('过期合同必须修改日期才能保存');
                return false;
            }
            contractList.value[editIndex.value] = { ...editContractData };
            showSuccessToast('合同信息修改成功');
            return true;
        };

        const deleteContract = () => {
            showConfirmDialog({
                title: '确认删除',
                message: '确定要删除该合同吗？',
                confirmButtonText: '删除',
                cancelButtonText: '取消',
            }).then(() => {
                contractList.value.splice(editIndex.value, 1);
                showEditDialog.value = false;
                showSuccessToast('合同删除成功');
            }).catch(() => {
            });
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
            contractList,
            showAddDialog,
            showEditDialog,
            showDatePicker,
            showEditDatePicker,
            showStatusPicker,
            showCancel,
            selectedDate,
            editSelectedDate,
            minDate,
            maxDate,
            statusOptions,
            newContract,
            editContractData,
            goBack,
            onLoad,
            onDateConfirm,
            onEditDateConfirm,
            onStatusConfirm,
            addContract,
            editContract,
            saveEdit,
            deleteContract
        };
    }
});
app.use(vant);
app.mount('#app');