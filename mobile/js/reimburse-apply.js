const { createApp, ref, reactive, computed, onMounted } = Vue;
const { showSuccessToast, showFailToast, showConfirmDialog } = vant;

createApp({
    setup() {
        const userInfo = ref({
            name: '张三',
            department: '华为集团/技术服务公司/研发中心/前端组',
            position: '高级工程师'
        });
        
        const reimburseTypes = ref([
            { label: '差旅费', value: 'travel', icon: 'location-o' },
            { label: '交通费', value: 'transport', icon: 'logistics' },
            { label: '餐饮费', value: 'meal', icon: 'cash-o' },
            { label: '办公用品', value: 'office', icon: 'bag-o' },
            { label: '通讯费', value: 'communication', icon: 'phone-o' },
            { label: '其他', value: 'other', icon: 'more-o' }
        ]);
        
        const monthAmount = ref(2580);
        const pendingCount = ref(2);
        const yearAmount = ref(18650);
        
        // 修复1：补充 typeText 字段（用于类型选择回显），
        // 修复2：将 description 拆分为模板实际使用的 title / desc 两个字段
        const reimburseForm = reactive({
            type: 'travel',
            typeText: '差旅费',
            amount: '',
            date: '',
            title: '',
            desc: '',
            images: []
        });
        
        const showDatePicker = ref(false);
        const currentDate = ref(['2024', '01', '15']);
        
        // 修复3：补充类型选择弹层所需的状态与数据源
        const showTypeSheet = ref(false);
        const typeActions = computed(() =>
            reimburseTypes.value.map(item => ({
                name: item.label,
                value: item.value
            }))
        );
        
        const minDate = new Date(2020, 0, 1);
        const maxDate = new Date(2030, 11, 31);
        
        const goBack = () => {
            history.back();
        };
        
        const onDateConfirm = ({ selectedValues }) => {
            reimburseForm.date = selectedValues.join('-');
            showDatePicker.value = false;
        };
        
        // 修复4：补充类型选择的回调，同步 type 与 typeText
        const onTypeSelect = (action) => {
            reimburseForm.type = action.value;
            reimburseForm.typeText = action.name;
            showTypeSheet.value = false;
        };
        
        const uploadImage = () => {
            const demoImages = [
                'https://fastly.jsdelivr.net/npm/@vant/assets/apple-1.jpeg',
                'https://fastly.jsdelivr.net/npm/@vant/assets/apple-2.jpeg',
                'https://fastly.jsdelivr.net/npm/@vant/assets/apple-3.jpeg'
            ];
            const randomImg = demoImages[Math.floor(Math.random() * demoImages.length)];
            reimburseForm.images.push(randomImg);
            showSuccessToast('图片上传成功');
        };
        
        const deleteImage = async (index) => {
            try {
                await showConfirmDialog({
                    title: '删除确认',
                    message: '确定删除这张图片吗？',
                    confirmButtonColor: '#ee0a24'
                });
                reimburseForm.images.splice(index, 1);
            } catch (error) {
            }
        };
        
        const submitReimburse = async () => {
            if (!reimburseForm.type) {
                showFailToast('请选择报销类型');
                return;
            }
            
            if (!reimburseForm.amount || reimburseForm.amount <= 0) {
                showFailToast('请输入有效的报销金额');
                return;
            }
            
            if (!reimburseForm.date) {
                showFailToast('请选择报销日期');
                return;
            }
            
            // 修复5：校验字段改为模板实际绑定的 title
            if (!reimburseForm.title || !reimburseForm.title.trim()) {
                showFailToast('请填写费用说明');
                return;
            }
            
            const typeLabel = reimburseForm.typeText || '报销';
            
            try {
                await showConfirmDialog({
                    title: '提交确认',
                    message: `确定提交${typeLabel}申请吗？\n金额：${reimburseForm.amount}元`
                });
                
                showSuccessToast('报销申请提交成功');
                
                setTimeout(() => {
                    history.back();
                }, 1500);
            } catch (error) {
            }
        };
        
        onMounted(() => {
            const now = new Date();
            currentDate.value = [
                String(now.getFullYear()),
                String(now.getMonth() + 1).padStart(2, '0'),
                String(now.getDate()).padStart(2, '0')
            ];
            reimburseForm.date = currentDate.value.join('-');
        });
        
        return {
            userInfo,
            reimburseTypes,
            monthAmount,
            pendingCount,
            yearAmount,
            reimburseForm,
            showDatePicker,
            currentDate,
            showTypeSheet,
            typeActions,
            minDate,
            maxDate,
            goBack,
            onDateConfirm,
            onTypeSelect,
            uploadImage,
            deleteImage,
            submitReimburse
        };
    }
}).use(vant).mount('#app');