const { createApp, ref, reactive } = Vue;
const { showSuccessToast, showFailToast, showConfirmDialog } = vant;

const app = createApp({
    setup() {
        const loading = ref(false);
        const finished = ref(false);
        const customerList = ref([]);
        const showCancel = ref(true);
        const showAddDialog = ref(false);
        const showEditDialog = ref(false);
        const editIndex = ref(-1);

        const newCustomer = reactive({ name: '', company: '', phone: '', remark: '' });
        const editCustomerData = reactive({ name: '', company: '', phone: '', remark: '' });

        const mockData = [
            { name: '王强', company: '云创科技', phone: '13800138001', remark: 'VIP客户' },
            { name: '李丽', company: '智汇数据', phone: '13800138002', remark: '长期合作' },
            { name: '赵岩', company: '开源软件', phone: '13800138003', remark: '' }
        ];

        const goBack = () => history.back();

        const onLoad = () => {
            if (customerList.value.length === 0) customerList.value = mockData;
            finished.value = true;
            loading.value = false;
        };

        const addCustomer = () => {
            if (!newCustomer.name.trim() || !newCustomer.company.trim() || !newCustomer.phone.trim()) {
                showFailToast('请填写完整信息');
                return false;
            }
            customerList.value.unshift({ ...newCustomer });
            showSuccessToast('客户添加成功');
            Object.assign(newCustomer, { name: '', company: '', phone: '' });
            return true;
        };

        const editCustomer = (item, index) => {
            editIndex.value = index;
            Object.assign(editCustomerData, item);
            showEditDialog.value = true;
        };

        const saveEdit = () => {
            if (!editCustomerData.name.trim() || !editCustomerData.company.trim() || !editCustomerData.phone.trim()) {
                showFailToast('请填写完整信息');
                return false;
            }
            customerList.value[editIndex.value] = { ...editCustomerData };
            showSuccessToast('客户信息修改成功');
            return true;
        };

        const deleteCustomer = () => {
            showConfirmDialog({
                title: '确认删除',
                message: '确定要删除该客户吗？',
                confirmButtonText: '删除',
                cancelButtonText: '取消',
            }).then(() => {
                // 用户确认删除
                customerList.value.splice(editIndex.value, 1);
                showEditDialog.value = false;
                showSuccessToast('客户删除成功');
            }).catch(() => {
                
            });
        };

        return { 
            loading, 
            finished, 
            customerList, 
            showAddDialog, 
            showEditDialog, 
            showCancel,
            newCustomer, 
            editCustomerData, 
            goBack, 
            onLoad, 
            addCustomer, 
            editCustomer, 
            saveEdit, 
            deleteCustomer 
        };
    }
});

app.use(vant);
app.mount('#app');