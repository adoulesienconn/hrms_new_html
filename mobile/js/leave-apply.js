const { createApp, ref, reactive, computed, onMounted } = Vue;

const { showSuccessToast, showFailToast, showConfirmDialog } = vant;

const app = createApp({
    setup() {
        // 增加对齐系统页面管理的状态链
        const showPage = ref('base_page');
        const openTitle = ref('请假申请');

        const leaveTypes = ref([
            { label: '事假', value: 'personal', icon: 'user-o' },
            { label: '病假', value: 'sick', icon: 'shield-o' },
            { label: '调休', value: 'compensatory', icon: 'clock-o' },
            { label: '年假', value: 'annual', icon: 'calendar-o' },
            { label: '产假', value: 'maternity', icon: 'flower-o' },
            { label: '婚假', value: 'marriage', icon: 'gem-o' }
        ]);
        
        const annualBalance = ref(5);
        const compensatoryBalance = ref(16);
        const usedDays = ref(3);
        
        const quickTime = ref('today');
        
        const leaveForm = reactive({
            type: 'personal',
            startTime: '',
            endTime: '',
            reason: '',
            images: []
        });
        
        const showStartPicker = ref(false);
        const showEndPicker = ref(false);
        const showStartTimePicker = ref(false);
        const showEndTimePicker = ref(false);
        
        const currentStartDate = ref(['2024', '01', '15']);
        const currentEndDate = ref(['2024', '01', '15']);
        
        const minDate = new Date(2020, 0, 1);
        const maxDate = new Date(2030, 11, 31);
        
        const timeColumns = ref([
            { text: '08:00', value: '08:00' },
            { text: '09:00', value: '09:00' },
            { text: '10:00', value: '10:00' },
            { text: '11:00', value: '11:00' },
            { text: '12:00', value: '12:00' },
            { text: '13:00', value: '13:00' },
            { text: '14:00', value: '14:00' },
            { text: '15:00', value: '15:00' },
            { text: '16:00', value: '16:00' },
            { text: '17:00', value: '17:00' },
            { text: '18:00', value: '18:00' }
        ]);
        
        const duration = computed(() => {
            if (quickTime.value === 'custom' && leaveForm.startTime && leaveForm.endTime) {
                return calculateDuration(leaveForm.startTime, leaveForm.endTime);
            } else if (quickTime.value !== 'custom') {
                return 1;
            }
            return 0;
        });
        
        const calculateDuration = (start, end) => {
            const startDate = new Date(start.split(' ')[0]);
            const endDate = new Date(end.split(' ')[0]);
            const diffTime = Math.abs(endDate - startDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return diffDays + 1;
        };
        
        // 统一全系统的返回管理逻辑
        const handleBack = () => {
            if (showPage.value !== 'base_page') {
                showPage.value = 'base_page';
            } else {
                history.back();
            }
        };
        
        const selectType = (type) => {
            leaveForm.type = type;
        };
        
        const selectQuickTime = (time) => {
            quickTime.value = time;
            if (time !== 'custom') {
                const today = new Date();
                let targetDate = new Date();
                
                if (time === 'yesterday') {
                    targetDate.setDate(today.getDate() - 1);
                } else if (time === 'tomorrow') {
                    targetDate.setDate(today.getDate() + 1);
                }
                
                const year = targetDate.getFullYear();
                const month = String(targetDate.getMonth() + 1).padStart(2, '0');
                const day = String(targetDate.getDate()).padStart(2, '0');
                
                leaveForm.startTime = `${year}-${month}-${day} 09:00`;
                leaveForm.endTime = `${year}-${month}-${day} 18:00`;
            }
        };
        
        const onStartDateConfirm = ({ selectedValues }) => {
            const dateStr = selectedValues.join('-');
            leaveForm.startTime = dateStr + ' 09:00';
            showStartPicker.value = false;
        };
        
        const onEndDateConfirm = ({ selectedValues }) => {
            const dateStr = selectedValues.join('-');
            leaveForm.endTime = dateStr + ' 18:00';
            showEndPicker.value = false;
        };
        
        const onStartTimeConfirm = ({ selectedOptions }) => {
            const timeStr = selectedOptions[0].value;
            if (leaveForm.startTime) {
                const datePart = leaveForm.startTime.split(' ')[0];
                leaveForm.startTime = datePart + ' ' + timeStr;
            }
            showStartTimePicker.value = false;
        };
        
        const onEndTimeConfirm = ({ selectedOptions }) => {
            const timeStr = selectedOptions[0].value;
            if (leaveForm.endTime) {
                const datePart = leaveForm.endTime.split(' ')[0];
                leaveForm.endTime = datePart + ' ' + timeStr;
            }
            showEndTimePicker.value = false;
        };
        
        const uploadImage = () => {
            const demoImages = [
                'https://fastly.jsdelivr.net/npm/@vant/assets/apple-1.jpeg',
                'https://fastly.jsdelivr.net/npm/@vant/assets/apple-2.jpeg',
                'https://fastly.jsdelivr.net/npm/@vant/assets/apple-3.jpeg'
            ];
            const randomImg = demoImages[Math.floor(Math.random() * demoImages.length)];
            leaveForm.images.push(randomImg);
            showSuccessToast('图片上传成功');
        };
        
        const deleteImage = async (index) => {
            try {
                await showConfirmDialog({
                    title: '删除确认',
                    message: '确定删除这张图片吗？',
                    confirmButtonColor: '#ee0a24'
                });
                leaveForm.images.splice(index, 1);
            } catch (error) {
                // 用户取消
            }
        };
        
        const submitLeave = async () => {
            if (!leaveForm.type) {
                showFailToast('请选择请假类型');
                return;
            }
            
            if (!leaveForm.reason || !leaveForm.reason.trim()) {
                showFailToast('请填写请假原因');
                return;
            }
            
            const typeLabel = leaveTypes.value.find(t => t.value === leaveForm.type)?.label || '请假';
            
            try {
                await showConfirmDialog({
                    title: '提交确认',
                    message: `确定提交${typeLabel}申请吗？\n时长：${duration.value}天`
                });
                
                showSuccessToast('请假申请提交成功');
                
                setTimeout(() => {
                    history.back();
                }, 1500);
            } catch (error) {
                // 用户取消
            }
        };
        
        onMounted(() => {
            selectQuickTime('today');
        });
        
        return {
            showPage,
            openTitle,
            leaveTypes,
            annualBalance,
            compensatoryBalance,
            usedDays,
            quickTime,
            leaveForm,
            showStartPicker,
            showEndPicker,
            showStartTimePicker,
            showEndTimePicker,
            currentStartDate,
            currentEndDate,
            minDate,
            maxDate,
            timeColumns,
            duration,
            handleBack,
            selectType,
            selectQuickTime,
            onStartDateConfirm,
            onEndDateConfirm,
            onStartTimeConfirm,
            onEndTimeConfirm,
            uploadImage,
            deleteImage,
            submitLeave
        };
    }
})
app.use(vant)
app.mount('#app');