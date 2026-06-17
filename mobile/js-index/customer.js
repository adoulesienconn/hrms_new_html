const { createApp, ref, reactive } = Vue;
const { showSuccessToast, showFailToast } = vant;

const app = createApp({
    setup() {
        const loading = ref(false);
        const finished = ref(false);
        const customerList = ref([]);
        const showAddDialog = ref(false);

        const newCustomer = reactive({
            name: '',
            company: '',
            phone: ''
        });

        const mockData = [
            { name: '王强', company: '云创科技', phone: '13800138001' },
            { name: '李丽', company: '智汇数据', phone: '13800138002' },
            { name: '赵岩', company: '开源软件', phone: '13800138003' }
        ];

        const goBack = () => history.back();

        const onLoad = () => {
            if (customerList.value.length === 0) {
                customerList.value = mockData;
            }
            finished.value = true;
            loading.value = false;
        };

        const addCustomer = () => {
            if (!newCustomer.name.trim()) {
                showFailToast('请输入客户姓名');
                return false;
            }
            if (!newCustomer.company.trim()) {
                showFailToast('请输入公司名称');
                return false;
            }
            if (!newCustomer.phone.trim()) {
                showFailToast('请输入联系电话');
                return false;
            }
            customerList.value.unshift({
                name: newCustomer.name,
                company: newCustomer.company,
                phone: newCustomer.phone
            });
            showSuccessToast('客户添加成功');
            newCustomer.name = '';
            newCustomer.company = '';
            newCustomer.phone = '';
            return true;
        };

        return {
            loading,
            finished,
            customerList,
            showAddDialog,
            newCustomer,
            goBack,
            onLoad,
            addCustomer
        };
    }
});

app.use(vant);
app.mount('#app');