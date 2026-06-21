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
        const showFilterPopup = ref(false);
        const editIndex = ref(-1);

        const newCustomer = reactive({ name: '', company: '', phone: '', remark: '' });
        const editCustomerData = reactive({ name: '', company: '', phone: '', remark: '' });
        const searchForm = reactive({ name: '', company: '', phone: '' });

        const mockData = [
            { name: '王强', company: '云创科技', phone: '13800138001', remark: 'VIP客户' },
            { name: '李丽', company: '智汇数据', phone: '13800138002', remark: '长期合作' },
            { name: '赵岩', company: '开源软件', phone: '13800138003', remark: '' },
            { name: '张芳', company: '云创科技', phone: '13800138004', remark: '新客户' },
            { name: '陈明', company: '智汇数据', phone: '13800138005', remark: '' }
        ];

        const originalData = [...mockData];

        const goBack = () => history.back();

        const applyFilter = function() {
            let filtered = [...originalData];
            if (searchForm.name) {
                filtered = filtered.filter(function(item) {
                    return item.name.includes(searchForm.name);
                });
            }
            if (searchForm.company) {
                filtered = filtered.filter(function(item) {
                    return item.company.includes(searchForm.company);
                });
            }
            if (searchForm.phone) {
                filtered = filtered.filter(function(item) {
                    return item.phone.includes(searchForm.phone);
                });
            }
            customerList.value = filtered;
            showFilterPopup.value = false;
        };

        const resetFilter = function() {
            searchForm.name = '';
            searchForm.company = '';
            searchForm.phone = '';
            customerList.value = [...originalData];
            showFilterPopup.value = false;
        };

        const onLoad = function() {
            if (customerList.value.length === 0) {
                customerList.value = [...originalData];
            }
            finished.value = true;
            loading.value = false;
        };

        const addCustomer = function() {
            if (!newCustomer.name.trim() || !newCustomer.company.trim() || !newCustomer.phone.trim()) {
                showFailToast('请填写完整信息');
                return false;
            }
            customerList.value.unshift({ ...newCustomer });
            showSuccessToast('客户添加成功');
            newCustomer.name = '';
            newCustomer.company = '';
            newCustomer.phone = '';
            newCustomer.remark = '';
            return true;
        };

        const editCustomer = function(item, index) {
            editIndex.value = index;
            editCustomerData.name = item.name;
            editCustomerData.company = item.company;
            editCustomerData.phone = item.phone;
            editCustomerData.remark = item.remark || '';
            showEditDialog.value = true;
        };

        const saveEdit = function() {
            if (!editCustomerData.name.trim() || !editCustomerData.company.trim() || !editCustomerData.phone.trim()) {
                showFailToast('请填写完整信息');
                return false;
            }
            customerList.value[editIndex.value] = { 
                name: editCustomerData.name,
                company: editCustomerData.company,
                phone: editCustomerData.phone,
                remark: editCustomerData.remark
            };
            showSuccessToast('客户信息修改成功');
            return true;
        };

        const deleteCustomer = function() {
            showConfirmDialog({
                title: '确认删除',
                message: '确定要删除该客户吗？',
                confirmButtonText: '删除',
                cancelButtonText: '取消',
            }).then(function() {
                customerList.value.splice(editIndex.value, 1);
                showEditDialog.value = false;
                showSuccessToast('客户删除成功');
            }).catch(function() {
            });
        };

        return { 
            loading, 
            finished, 
            customerList, 
            showAddDialog, 
            showEditDialog, 
            showFilterPopup,
            showCancel,
            newCustomer, 
            editCustomerData, 
            searchForm,
            goBack, 
            onLoad, 
            addCustomer, 
            editCustomer, 
            saveEdit, 
            deleteCustomer,
            applyFilter,
            resetFilter
        };
    }
});

app.use(vant);
app.mount('#app');
