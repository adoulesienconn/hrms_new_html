const { createApp, ref, reactive, computed, watch, onMounted } = Vue;
const { showSuccessToast, showFailToast, showConfirmDialog } = vant;

createApp({
    setup() {
        const summaryTypes = ref([
            { label: '日报', value: 'daily', icon: 'notes-o' },
            { label: '周报', value: 'weekly', icon: 'calendar-o' },
            { label: '月报', value: 'monthly', icon: 'todo-list-o' },
            { label: '其它', value: 'other', icon: 'flag-o' }
        ]);
        
        const monthCount = ref(18);
        const pendingCount = ref(2);
        const yearCount = ref(156);
        
        const quickPeriod = ref('thisWeek');
        
        const summaryForm = reactive({
            type: 'weekly',
            date: '',
            startDate: '',
            endDate: '',
            contents: [
                { text: '' }
            ],
            problem: ''
        });
        
        const showDatePicker = ref(false);
        const showStartDatePicker = ref(false);
        const showEndDatePicker = ref(false);
        const showWeekPicker = ref(false);
        const showMonthPicker = ref(false);
        
        // 建议初始化为当前时间的年月日，避免写死在 2024 年
        const now = new Date();
        const currentYearStr = String(now.getFullYear());
        const currentMonthStr = String(now.getMonth() + 1).padStart(2, '0');
        const currentDateStr = String(now.getDate()).padStart(2, '0');

        const currentDate = ref([currentYearStr, currentMonthStr, currentDateStr]);
        const currentStartDate = ref([currentYearStr, currentMonthStr, currentDateStr]);
        const currentEndDate = ref([currentYearStr, currentMonthStr, currentDateStr]);
        const currentMonth = ref([currentYearStr, currentMonthStr]);
        const currentWeek = ref(['第1周']);
        const currentSelectMonth = ref([currentYearStr, currentMonthStr]);
        
        const minDate = new Date(2020, 0, 1);
        const maxDate = new Date(2030, 11, 31);
        
        const weekColumns = computed(() => {
            const year = parseInt(currentMonth.value[0]);
            const month = parseInt(currentMonth.value[1]);
            const columns = [];
            for (let i = 1; i <= 5; i++) {
                const range = getWeekRange(year, month, i);
                const startMonth = parseInt(range.start.split('-')[1]);
                if (startMonth === month || (i === 1 && startMonth !== month)) {
                    columns.push({
                        text: `第${i}周 (${range.start} 至 ${range.end})`,
                        value: `第${i}周`
                    });
                }
            }
            return columns.length > 0 ? columns : [
                { text: '第1周', value: '第1周' },
                { text: '第2周', value: '第2周' },
                { text: '第3周', value: '第3周' },
                { text: '第4周', value: '第4周' },
                { text: '第5周', value: '第5周' }
            ];
        });
        
        const weekDisplay = ref('');
        const monthDisplay = ref('');
        
        const getWeekRange = (year, month, weekNum) => {
            const firstDay = new Date(year, month - 1, 1);
            const firstDayOfWeek = firstDay.getDay();
            const offset = firstDayOfWeek === 0 ? -6 : 1 - firstDayOfWeek;
            const weekStart = new Date(year, month - 1, 1 + offset + (weekNum - 1) * 7);
            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekStart.getDate() + 6);
            
            const formatDate = (date) => {
                const y = date.getFullYear();
                const m = String(date.getMonth() + 1).padStart(2, '0');
                const d = String(date.getDate()).padStart(2, '0');
                return `${y}-${m}-${d}`;
            };
            
            return {
                start: formatDate(weekStart),
                end: formatDate(weekEnd)
            };
        };
        
        const goBack = () => {
            history.back();
        };
        
        const selectType = (type) => {
            summaryForm.type = type;
            if (type === 'daily') {
                quickPeriod.value = 'today';
                selectQuickPeriod('today');
            } else if (type === 'weekly') {
                quickPeriod.value = 'thisWeek';
                selectQuickPeriod('thisWeek');
            } else if (type === 'monthly') {
                quickPeriod.value = 'thisMonth';
                selectQuickPeriod('thisMonth');
            } else {
                const now = new Date();
                summaryForm.startDate = formatDate(now);
                summaryForm.endDate = formatDate(now);
            }
        };
        
        const formatDate = (date) => {
            const y = date.getFullYear();
            const m = String(date.getMonth() + 1).padStart(2, '0');
            const d = String(date.getDate()).padStart(2, '0');
            return `${y}-${m}-${d}`;
        };
        
        const selectQuickPeriod = (period) => {
            const now = new Date();
            
            if (summaryForm.type === 'daily') {
                if (period === 'today') {
                    summaryForm.date = formatDate(now);
                } else if (period === 'yesterday') {
                    const yesterday = new Date(now);
                    yesterday.setDate(now.getDate() - 1);
                    summaryForm.date = formatDate(yesterday);
                }
            } else if (summaryForm.type === 'weekly') {
                if (period === 'thisWeek') {
                    const weekStart = new Date(now);
                    const dayOfWeek = now.getDay();
                    const offset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
                    weekStart.setDate(now.getDate() + offset);
                    const weekEnd = new Date(weekStart);
                    weekEnd.setDate(weekStart.getDate() + 6);
                    summaryForm.startDate = formatDate(weekStart);
                    summaryForm.endDate = formatDate(weekEnd);
                    // 同步更新顶层显示文案
                    weekDisplay.value = `本周 (${summaryForm.startDate} 至 ${summaryForm.endDate})`;
                } else if (period === 'lastWeek') {
                    const weekStart = new Date(now);
                    const dayOfWeek = now.getDay();
                    const offset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
                    weekStart.setDate(now.getDate() + offset - 7);
                    const weekEnd = new Date(weekStart);
                    weekEnd.setDate(weekStart.getDate() + 6);
                    summaryForm.startDate = formatDate(weekStart);
                    summaryForm.endDate = formatDate(weekEnd);
                    weekDisplay.value = `上周 (${summaryForm.startDate} 至 ${summaryForm.endDate})`;
                }
            } else if (summaryForm.type === 'monthly') {
                if (period === 'thisMonth') {
                    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
                    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
                    summaryForm.startDate = formatDate(firstDay);
                    summaryForm.endDate = formatDate(lastDay);
                    monthDisplay.value = `${now.getFullYear()}年${now.getMonth() + 1}月`;
                } else if (period === 'lastMonth') {
                    const firstDay = new Date(now.getFullYear(), now.getMonth() - 1, 1);
                    const lastDay = new Date(now.getFullYear(), now.getMonth(), 0);
                    summaryForm.startDate = formatDate(firstDay);
                    summaryForm.endDate = formatDate(lastDay);
                    const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
                    monthDisplay.value = `${lastMonthDate.getFullYear()}年${lastMonthDate.getMonth() + 1}月`;
                }
            }
        };
        
        const onDateConfirm = ({ selectedValues }) => {
            summaryForm.date = selectedValues.join('-');
            showDatePicker.value = false;
        };
        
        const onStartDateConfirm = ({ selectedValues }) => {
            summaryForm.startDate = selectedValues.join('-');
            showStartDatePicker.value = false;
        };
        
        const onEndDateConfirm = ({ selectedValues }) => {
            summaryForm.endDate = selectedValues.join('-');
            showEndDatePicker.value = false;
        };
        
        const onWeekConfirm = () => {
            const year = parseInt(currentMonth.value[0]);
            const month = parseInt(currentMonth.value[1]);
            const weekNum = parseInt(currentWeek.value[0].replace('第', '').replace('周', ''));
            const range = getWeekRange(year, month, weekNum);
            summaryForm.startDate = range.start;
            summaryForm.endDate = range.end;
            weekDisplay.value = `${year}年${month}月${currentWeek.value[0]} (${range.start} 至 ${range.end})`;
            showWeekPicker.value = false;
        };
        
        const onMonthConfirm = ({ selectedValues }) => {
            const year = parseInt(selectedValues[0]);
            const month = parseInt(selectedValues[1]);
            const firstDay = new Date(year, month - 1, 1);
            const lastDay = new Date(year, month, 0);
            summaryForm.startDate = formatDate(firstDay);
            summaryForm.endDate = formatDate(lastDay);
            monthDisplay.value = `${year}年${month}月`;
            showMonthPicker.value = false;
        };
        
        const addContent = () => {
            summaryForm.contents.push({ text: '' });
        };
        
        const insertContent = (index) => {
            summaryForm.contents.splice(index + 1, 0, { text: '' });
        };
        
        const deleteContent = async (index) => {
            if (summaryForm.contents.length === 1) {
                showFailToast('至少保留一条工作内容');
                return;
            }
            try {
                await showConfirmDialog({
                    title: '删除确认',
                    message: '确定删除这条工作内容吗？',
                    confirmButtonColor: '#ee0a24'
                });
                summaryForm.contents.splice(index, 1);
            } catch (error) {
            }
        };
        
        const moveUpContent = (index) => {
            if (index > 0) {
                const temp = summaryForm.contents[index];
                summaryForm.contents[index] = summaryForm.contents[index - 1];
                summaryForm.contents[index - 1] = temp;
            }
        };
        
        const moveDownContent = (index) => {
            if (index < summaryForm.contents.length - 1) {
                const temp = summaryForm.contents[index];
                summaryForm.contents[index] = summaryForm.contents[index + 1];
                summaryForm.contents[index + 1] = temp;
            }
        };
        
        const submitSummary = async () => {
            if (!summaryForm.type) {
                showFailToast('请选择总结类型');
                return;
            }
            
            const hasContent = summaryForm.contents.some(c => c.text && c.text.trim());
            if (!hasContent) {
                showFailToast('请至少填写一条工作内容');
                return;
            }
            
            const typeLabel = summaryTypes.value.find(t => t.value === summaryForm.type)?.label || '总结';
            
            try {
                await showConfirmDialog({
                    title: '提交确认',
                    message: `确定提交${typeLabel}吗？`
                });
                
                showSuccessToast('工作总结提交成功');
                
                setTimeout(() => {
                    history.back();
                }, 1500);
            } catch (error) {
            }
        };
        
        onMounted(() => {
            selectType('weekly');
        });
        
        return {
            summaryTypes,
            monthCount,
            pendingCount,
            yearCount,
            quickPeriod,
            summaryForm,
            showDatePicker,
            showStartDatePicker,
            showEndDatePicker,
            showWeekPicker,
            showMonthPicker,
            currentDate,
            currentStartDate,
            currentEndDate,
            currentMonth,
            currentWeek,
            currentSelectMonth,
            minDate,
            maxDate,
            weekColumns,
            weekDisplay,
            monthDisplay,
            goBack,
            selectType,
            selectQuickPeriod,
            onDateConfirm,
            onStartDateConfirm,
            onEndDateConfirm,
            onWeekConfirm,
            onMonthConfirm,
            addContent,
            insertContent,
            deleteContent,
            moveUpContent,
            moveDownContent,
            submitSummary
        };
    }
}).use(vant).mount('#app');