import { httpResult, getSessionStorage } from './myPub.js';

const { createApp, ref, reactive, onMounted } = Vue;
const { showSuccessToast, showFailToast, showConfirmDialog } = vant;

createApp({
    setup() {
        const urlParams = new URLSearchParams(window.location.search);
        const scene = ref(urlParams.get('scene') || 'onboarding');
        
        const showPage = ref('base_page');
        const openTitle = ref('');
        const workList = ref([]);
        const currentEditId = ref(null);
        const empId = ref(null);
        
        const workForm = reactive({
            companyName: '',
            position: '',
            startDate: '',
            endDate: '',
            salary: '',
            witness: '',
            witnessContact: ''
        });
        
        const showStartDatePicker = ref(false);
        const showEndDatePicker = ref(false);
        const currentStartDate = ref(['2023', '01', '01']);
        const currentEndDate = ref(['2023', '01', '01']);
        
        const minDate = new Date(1970, 0, 1);
        const maxDate = new Date(2100, 11, 31);
        
        const goBack = () => {
            history.back();
        };
        
        const formatDateRange = (start, end) => {
            if (!start) return '-';
            const startArr = start.split('-');
            const startStr = startArr[0] + '.' + startArr[1];
            
            if (!end) {
                return startStr + ' - 至今';
            }
            const endArr = end.split('-');
            const endStr = endArr[0] + '.' + endArr[1];
            return startStr + ' - ' + endStr;
        };
        
        const fetchWorkList = async () => {
            if (!empId.value) {
                showFailToast('无法获取员工信息');
                return;
            }
            const result = await httpResult('work/works', { employeeId: empId.value });
            if (result && result.data && Array.isArray(result.data)) {
                workList.value = result.data;
                
                if (scene.value === 'onboarding' && workList.value.length === 0) {
                    openAdd();
                }
            }
        };
        
        const resetForm = () => {
            workForm.companyName = '';
            workForm.position = '';
            workForm.startDate = '';
            workForm.endDate = '';
            workForm.salary = '';
            workForm.witness = '';
            workForm.witnessContact = '';
            currentEditId.value = null;
        };
        
        const openAdd = () => {
            resetForm();
            openTitle.value = '添加工作经历';
            showPage.value = 'open_page';
        };
        
        const openEdit = (item) => {
            if (!item || !item.id) {
                showFailToast('无法获取工作经历信息');
                return;
            }
            currentEditId.value = item.id;
            openTitle.value = '编辑工作经历';
            
            workForm.companyName = item.companyName || '';
            workForm.position = item.position || '';
            workForm.startDate = item.startDate || '';
            workForm.endDate = item.endDate || '';
            workForm.salary = item.salary !== undefined && item.salary !== null ? String(item.salary) : '';
            workForm.witness = item.witness || '';
            workForm.witnessContact = item.witnessContact || '';
            
            if (item.startDate) {
                const arr = item.startDate.split('-');
                currentStartDate.value = [arr[0], arr[1], arr[2]];
            }
            if (item.endDate) {
                const arr = item.endDate.split('-');
                currentEndDate.value = [arr[0], arr[1], arr[2]];
            }
            
            showPage.value = 'open_page';
        };
        
        const closeForm = () => {
            showPage.value = 'base_page';
            resetForm();
        };
        
        const onStartDateConfirm = ({ selectedValues }) => {
            workForm.startDate = selectedValues.join('-');
            showStartDatePicker.value = false;
        };
        
        const onEndDateConfirm = ({ selectedValues }) => {
            workForm.endDate = selectedValues.join('-');
            showEndDatePicker.value = false;
        };
        
        const submitForm = async () => {
            if (!workForm.companyName || !workForm.companyName.trim()) {
                showFailToast('请填写公司名称');
                return;
            }
            if (!workForm.position || !workForm.position.trim()) {
                showFailToast('请填写职位');
                return;
            }
            if (!workForm.startDate) {
                showFailToast('请选择开始日期');
                return;
            }
            if (!workForm.salary || workForm.salary === '') {
                showFailToast('请填写薪资');
                return;
            }
            
            const submitData = {
                employeeId: empId.value,
                companyName: workForm.companyName.trim(),
                position: workForm.position.trim(),
                startDate: workForm.startDate,
                endDate: workForm.endDate || null,
                salary: Number(workForm.salary),
                witness: workForm.witness?.trim() || '',
                witnessContact: workForm.witnessContact?.trim() || ''
            };
            
            try {
                let result;
                if (currentEditId.value) {
                    submitData.id = currentEditId.value;
                    result = await httpResult('work/updatework', submitData);
                } else {
                    result = await httpResult('work/addwork', submitData);
                }
                
                if (result) {
                    showSuccessToast(currentEditId.value ? '工作经历更新成功' : '工作经历添加成功');
                    showPage.value = 'base_page';
                    resetForm();
                    await fetchWorkList();
                }
            } catch (e) {
                showFailToast('网络异常，操作失败');
            }
        };
        
        const deleteWork = async () => {
            if (!currentEditId.value) {
                showFailToast('无效的工作经历记录');
                return;
            }
            
            try {
                await showConfirmDialog({
                    title: '删除确认',
                    message: `确定删除在 "${workForm.companyName || '该公司'}" 的工作经历？`,
                    confirmButtonColor: '#ee0a24'
                });
                
                const result = await httpResult('work/delwork', { id: currentEditId.value });
                if (result) {
                    showSuccessToast('工作经历已删除');
                    showPage.value = 'base_page';
                    resetForm();
                    await fetchWorkList();
                }
            } catch (error) {
                if (error !== 'cancel') {
                    showFailToast('删除操作异常');
                }
            }
        };
        
        const goNext = () => {
            if (workList.value.length === 0) {
                showFailToast('请先填好工作经历才能进入下一步');
                return;
            }
            window.location.href = 'onboarding-edu.html?scene=onboarding';
        };
        
        onMounted(() => {
            const userInfo = getSessionStorage('userInfo');
            if (userInfo && userInfo.empId) {
                empId.value = userInfo.empId;
                fetchWorkList();
            } else {
                showFailToast('无法获取员工信息，请重新登录');
            }
        });
        
        return {
            scene,
            showPage,
            openTitle,
            workList,
            workForm,
            currentEditId,
            showStartDatePicker,
            showEndDatePicker,
            currentStartDate,
            currentEndDate,
            minDate,
            maxDate,
            goBack,
            formatDateRange,
            openAdd,
            openEdit,
            closeForm,
            onStartDateConfirm,
            onEndDateConfirm,
            submitForm,
            deleteWork,
            goNext
        };
    }
}).use(vant).mount('#app');