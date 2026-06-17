const { createApp, ref, reactive, onMounted } = Vue;
const { showSuccessToast, showFailToast } = vant;

const app = createApp({
    setup() {
        const loading = ref(false);
        const finished = ref(false);
        const contractList = ref([]);
        const showAddDialog = ref(false);
        const showDatePicker = ref(false);
        const selectedDate = ref([]);
        const minDate = new Date(2020, 0, 1);
        const maxDate = new Date(2030, 11, 31);

        const newContract = reactive({
            name: '',
            party: '',
            date: '',
            amount: ''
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
            showDatePicker,
            selectedDate,
            minDate,
            maxDate,
            newContract,
            goBack,
            onLoad,
            onDateConfirm,
            addContract
        };
    }
});
app.use(vant);
app.mount('#app');