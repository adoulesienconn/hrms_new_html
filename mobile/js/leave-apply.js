const { createApp, ref, reactive, computed, onMounted } = Vue;
const { showSuccessToast, showFailToast, showConfirmDialog } = vant;

createApp({
    setup() {
        const userInfo = ref({
            name: '张三',
            department: '华为集团/技术服务公司/研发中心/前端组',
            position: '高级工程师'
        });
        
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
        
        const showStartTimePicker = ref(false);
        const showEndTimePicker = ref(false);
        
        const currentStartDate = ref(['2024', '01', '15']);
        const currentEndDate = ref(['2024', '01', '15']);
        const currentStartHour = ref(['09']);
        const currentStartMinute = ref(['00']);
        const currentEndHour = ref(['18']);
        const currentEndMinute = ref(['00']);
        
        const minDate = new Date(2020, 0, 1);
        const maxDate = new Date(2030, 11, 31);
        
        const hourColumns = ref(
            Array.from({ length: 24 }, (_, i) => ({
                text: String(i).padStart(2, '0') + '时',
                value: String(i).padStart(2, '0')
            }))
        );
        
        const minuteColumns = ref(
            Array.from({ length: 60 }, (_, i) => ({
                text: String(i).padStart(2, '0') + '分',
                value: String(i).padStart(2, '0')
            }))
        );
        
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
        
        const goBack = () => {
            history.back();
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
        
        const openStartTimePicker = () => {
            const now = new Date();
            currentStartDate.value = [
                String(now.getFullYear()),
                String(now.getMonth() + 1).padStart(2, '0'),
                String(now.getDate()).padStart(2, '0')
            ];
            currentStartHour.value = ['09'];
            currentStartMinute.value = ['00'];
            showStartTimePicker.value = true;
        };
        
        const openEndTimePicker = () => {
            const now = new Date();
            currentEndDate.value = [
                String(now.getFullYear()),
                String(now.getMonth() + 1).padStart(2, '0'),
                String(now.getDate()).padStart(2, '0')
            ];
            currentEndHour.value = ['18'];
            currentEndMinute.value = ['00'];
            showEndTimePicker.value = true;
        };
        
        const onStartTimeConfirm = () => {
            const dateStr = currentStartDate.value.join('-');
            const timeStr = currentStartHour.value[0] + ':' + currentStartMinute.value[0];
            leaveForm.startTime = dateStr + ' ' + timeStr;
            showStartTimePicker.value = false;
        };
        
        const onEndTimeConfirm = () => {
            const dateStr = currentEndDate.value.join('-');
            const timeStr = currentEndHour.value[0] + ':' + currentEndMinute.value[0];
            leaveForm.endTime = dateStr + ' ' + timeStr;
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
            }
        };
        
        onMounted(() => {
            selectQuickTime('today');
        });
        
        return {
            userInfo,
            leaveTypes,
            annualBalance,
            compensatoryBalance,
            usedDays,
            quickTime,
            leaveForm,
            showStartTimePicker,
            showEndTimePicker,
            currentStartDate,
            currentEndDate,
            currentStartHour,
            currentStartMinute,
            currentEndHour,
            currentEndMinute,
            minDate,
            maxDate,
            hourColumns,
            minuteColumns,
            duration,
            goBack,
            selectType,
            selectQuickTime,
            openStartTimePicker,
            openEndTimePicker,
            onStartTimeConfirm,
            onEndTimeConfirm,
            uploadImage,
            deleteImage,
            submitLeave
        };
    }
}).use(vant).mount('#app');
