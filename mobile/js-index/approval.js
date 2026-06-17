const { createApp, ref, reactive, computed, onMounted } = Vue;
const { showSuccessToast, showFailToast } = vant;

const app = createApp({
    setup() {
        const activeTab = ref(0);
        const loading = ref(false);
        const finished = ref(false);
        const approvalList = ref([]);
        const showAddDialog = ref(false);
        const showTypePicker = ref(false);
        const typeOptions = ref([
            { text: '费用报销', value: '报销' },
            { text: '请假申请', value: '请假' },
            { text: '采购申请', value: '采购' },
            { text: '其他', value: '其他' }
        ]);

        const newApproval = reactive({
            type: '',
            title: '',
            amount: ''
        });

        const mockData = [
            { title: '出差费用报销', type: '报销', amount: '3200', date: '2026-06-16', status: 'pending', statusText: '审批中' },
            { title: '年假申请', type: '请假', amount: '0', date: '2026-06-14', status: 'approved', statusText: '已通过' },
            { title: '办公设备采购', type: '采购', amount: '8500', date: '2026-06-10', status: 'rejected', statusText: '已驳回' },
            { title: '项目加班餐补', type: '报销', amount: '600', date: '2026-06-08', status: 'pending', statusText: '审批中' }
        ];

        const filteredList = computed(() => {
            if (activeTab.value === 0) {
                return approvalList.value.filter(item => item.status === 'pending');
            } else {
                return approvalList.value.filter(item => item.status !== 'pending');
            }
        });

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
            showTypePicker.value = false;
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
            const now = new Date();
            const dateStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
            approvalList.value.unshift({
                title: newApproval.title,
                type: newApproval.type,
                amount: newApproval.amount,
                date: dateStr,
                status: 'pending',
                statusText: '审批中'
            });
            showSuccessToast('审批已提交');
            newApproval.type = '';
            newApproval.title = '';
            newApproval.amount = '';
            return true;
        };

        return {
            activeTab,
            loading,
            finished,
            approvalList,
            filteredList,
            showAddDialog,
            showTypePicker,
            typeOptions,
            newApproval,
            goBack,
            onLoad,
            onTypeConfirm,
            addApproval
        };
    }
});

app.use(vant);
app.mount('#app');