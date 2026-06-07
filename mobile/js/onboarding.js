const { createApp, ref, reactive, onMounted } = Vue;

const app = createApp({
    setup() {
        // --- 响应式状态 ---
        const enrollFormRef = ref(null);

        const passwordVisible = ref(false);
        
        const formData = reactive({
            name: '',
            gender: '',
            education: '',
            department: '',      
            departmentValue: '', 
            position: '',
            phone: '',
            idCard: '',
            password: '',
        });

        // --- 学历选择器 ---
        const educationOptions = [
            { text: '大专', value: 'Dazhuan' },
            { text: '本科', value: 'Benke' },
            { text: '硕士', value: 'Shuoshi' },
            { text: '博士', value: 'Boshi' },
            { text: '其他', value: 'Qita' },
        ];        
        const showEducationPicker = ref(false);
        const fieldEducationValue = ref('');
        const pickerEducationValue = ref([]);
        const onEducationConfirm = ({ selectedValues, selectedOptions }) => {
            showEducationPicker.value = false;
            pickerEducationValue.value = selectedValues;
            fieldEducationValue.value = selectedOptions[0].text;
            formData.education = selectedOptions[0].text;
        };

        // --- 部门级联选择器 ---
        const departmentOptions = [
            { text: '总经办', value: 'ZJB' },
            { 
                text: '技术中心', 
                value: 'JSZX', 
                children: [
                    { text: '研发一部', value: 'YFYB' },
                    { text: '研发二部', value: 'YFEB' },
                    { text: '测试部', value: 'CSB' }
                ] 
            },
            { 
                text: '运营中心', 
                value: 'YYZX', 
                children: [
                    { text: '市场部', value: 'SCB' },
                    { text: '商务部', value: 'SWB' }
                ] 
            }
        ];
        const showDepartmentCascader = ref(false);
        const fieldDepartmentValue = ref('');
        const cascaderDepartmentValue = ref('');
        const onDepartmentFinish = ({ selectedOptions }) => {
            showDepartmentCascader.value = false;
            fieldDepartmentValue.value = selectedOptions.map((option) => option.text).join('/');
            formData.department = fieldDepartmentValue.value; 
            formData.departmentValue = selectedOptions[selectedOptions.length - 1].value; 
        };

        // --- 职位选择器 ---
        const positionOptions = [
            { text: '前端开发工程师', value: '前端开发工程师' },
            { text: 'Java开发工程师', value: 'Java开发工程师' },
            { text: '测试工程师', value: '测试工程师' },
            { text: '产品经理', value: '产品经理' },
            { text: '人事专员', value: '人事专员' },
            { text: '销售经理', value: '销售经理' }
        ];
        const showPositionPicker = ref(false);
        const fieldPositionValue = ref('');
        const pickerPositionValue = ref([]);
        const onPositionConfirm = ({ selectedValues, selectedOptions }) => {
            showPositionPicker.value = false;
            pickerPositionValue.value = selectedValues;
            fieldPositionValue.value = selectedOptions[0].text;
            formData.position = selectedOptions[0].text; 
        };

        // --- 表单提交（直接跳转，无提示，保存到 sessionStorage） ---
        const onFormSubmit = () => {
            sessionStorage.setItem('basicsData', JSON.stringify({
                ...formData,
                token: 'mock_jwt_token_' + Date.now(),
                employeeId: 'EMP-' + Date.now()
            }));
            window.location.href = 'onboarding-work.html';
        };

        // --- 自动填表工具 ---
        const fillTestData = () => {
            Object.assign(formData, {
                name: '王枫',
                gender: '男',
                education: '硕士',
                department: '技术中心/研发一部',
                departmentValue: 'YFYB',
                position: '前端开发工程师',
                phone: '13988889999',
                idCard: '33010619950818231X',
                password: 'Wl@2026#Admin',
            });

            fieldEducationValue.value = '硕士';
            pickerEducationValue.value = ['Shuoshi'];
            fieldDepartmentValue.value = '技术中心/研发一部';
            cascaderDepartmentValue.value = 'YFYB';
            fieldPositionValue.value = '前端开发工程师';
            pickerPositionValue.value = ['前端开发工程师'];
            vant.showToast({ message: '测试数据填充完毕', position: 'top' });
        };

        const urlParams = new URLSearchParams(window.location.search);
        const scene = ref(urlParams.get('scene') || 'onboarding');

        // 新增：点击“确认修改”时的独立提示与跳转
        const handleConfirmEdit = async () => {
            // 表单手动触发校验（可选，因为 native-type="button" 不会自动触发 van-form 的 submit 校验）
            if (enrollFormRef.value) {
                try {
                    await enrollFormRef.value.validate();
                } catch (error) {
                    // 校验未通过，滚动到错误处，不执行后续保存
                    return;
                }
            }
            
            // 校验通过后保存基础数据
            const dataCopy = JSON.parse(JSON.stringify(formData));
            sessionStorage.setItem('basicsData', JSON.stringify(dataCopy));
            
            vant.showToast({ type: 'success', message: '基本信息修改成功' });
            setTimeout(() => { 
                window.location.href = 'my.html'; 
            }, 1000); // 1秒后跳回我的主页
        };

        onMounted(() => {
            // 页面加载时的回填逻辑
            // 修改：只要来自 details 或 work，都判定为“返回”
            const fromParam = urlParams.get('from');
            const isBack = fromParam === 'details' || fromParam === 'work';
            const savedData = sessionStorage.getItem('basicsData');
            
            // 如果是修改场景 (scene === 'edit') 或者是从后续步骤点击上一步返回的，都进行数据回填
            if (scene.value === 'edit' || (isBack && savedData)) {
                if (savedData) {
                    try {
                        const basicsData = JSON.parse(savedData);
                        Object.assign(formData, basicsData);
                        
                        fieldEducationValue.value = basicsData.education || '';
                        const eduOption = educationOptions.find(o => o.text === basicsData.education);
                        pickerEducationValue.value = eduOption ? [eduOption.value] : [];
                        
                        fieldDepartmentValue.value = basicsData.department || '';
                        cascaderDepartmentValue.value = basicsData.departmentValue || '';
                        
                        fieldPositionValue.value = basicsData.position || '';
                        const posOption = positionOptions.find(o => o.text === basicsData.position);
                        pickerPositionValue.value = posOption ? [posOption.value] : [];
                    } catch (e) {
                        console.error("回填数据解析失败", e);
                    }
                }
            } else {
                // 正常的首次入职登记场景：清空可能残留的旧数据，确保表单干净
                sessionStorage.removeItem('basicsData');
            }
        });

        return {
            enrollFormRef,
            formData,
            passwordVisible,
            educationOptions,
            fieldEducationValue,
            showEducationPicker,
            pickerEducationValue,
            onEducationConfirm,
            departmentOptions,
            fieldDepartmentValue,
            showDepartmentCascader,
            cascaderDepartmentValue,
            onDepartmentFinish, 
            positionOptions,
            fieldPositionValue,
            showPositionPicker,
            pickerPositionValue,
            onPositionConfirm,
            onFormSubmit,
            fillTestData,
            scene, 
            handleConfirmEdit   
        };
    }
});

app.use(vant);
app.mount('#app');