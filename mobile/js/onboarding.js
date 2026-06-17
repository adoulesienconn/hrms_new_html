import { httpResult } from './myPub.js';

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
            departmentId: null,  // 后端部门ID（数字），用于提交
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

        // --- 部门级联选择器（动态从后端加载） ---
        const departmentOptions = ref([]); // 改为响应式，异步赋值
        const deptLoading = ref(false);    // 加载中状态

        /**
         * 将后端返回的扁平部门数据转换为 van-cascader 所需的树形结构
         * 与网页端 employee.html 的 convertToCascaderData 逻辑完全一致
         * @param {Array} flatData - [{ id, name, pid }]
         * @returns {Array} - [{ text, value, children }]
         */
        const convertToDeptTree = (flatData) => {
            if (!Array.isArray(flatData)) return [];
            const nodeMap = new Map();
            const tree = [];
            flatData.forEach(item => {
                nodeMap.set(item.id, { text: item.name, value: item.id, children: [] });
            });
            flatData.forEach(item => {
                const node = nodeMap.get(Number(item.id));
                if (item.pid == 0 || item.pid == null) {
                    tree.push(node);
                } else {
                    const parent = nodeMap.get(item.pid);
                    if (parent) {
                        parent.children.push(node);
                    } else {
                        tree.push(node);
                    }
                }
            });
            // 清理空 children，避免 van-cascader 显示无意义的箭头
            const cleanEmpty = (list) => {
                list.forEach(n => {
                    if (n.children && n.children.length === 0) {
                        delete n.children;
                    } else if (n.children) {
                        cleanEmpty(n.children);
                    }
                });
            };
            cleanEmpty(tree);
            return tree;
        };

        /** 调用后端接口，加载部门树 */
        const loadDeptTree = async () => {
            deptLoading.value = true;
            try {
                const result = await httpResult('dept/depttree', {});
                if (result && result.data) {
                    departmentOptions.value = convertToDeptTree(result.data);
                } else {
                    vant.showToast({ message: '部门数据加载失败，请刷新重试', position: 'top' });
                }
            } catch (e) {
                vant.showToast({ message: '网络异常，部门数据加载失败', position: 'top' });
            } finally {
                deptLoading.value = false;
            }
        };

        const showDepartmentCascader = ref(false);
        const fieldDepartmentValue = ref('');
        const cascaderDepartmentValue = ref('');
        const onDepartmentFinish = ({ selectedOptions }) => {
            showDepartmentCascader.value = false;
            fieldDepartmentValue.value = selectedOptions.map((option) => option.text).join('/');
            formData.department = fieldDepartmentValue.value;
            // value 现在是后端的数字 ID
            formData.departmentId = selectedOptions[selectedOptions.length - 1].value;
            formData.departmentValue = String(formData.departmentId);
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
            // 注意：部门的 departmentId 需要填写真实后端 ID
            // 这里仅演示文字回填，cascader 选中状态由 departmentId 驱动
            Object.assign(formData, {
                name: '王枫',
                gender: '男',
                education: '硕士',
                department: '技术中心/研发一部',
                departmentValue: '',
                departmentId: null, // 请填入真实部门 ID，如 3
                position: '前端开发工程师',
                phone: '13988889999',
                idCard: '33010619950818231X',
                password: 'Wl@2026#Admin',
            });

            fieldEducationValue.value = '硕士';
            pickerEducationValue.value = ['Shuoshi'];
            fieldDepartmentValue.value = '';
            cascaderDepartmentValue.value = ''; // 接口加载后可改为真实 ID
            fieldPositionValue.value = '前端开发工程师';
            pickerPositionValue.value = ['前端开发工程师'];
            vant.showToast({ message: '测试数据填充完毕', position: 'top' });
        };

        // --- 页面初始化：根据来源决定是否恢复数据 ---
        onMounted(async () => {
            // 先加载部门树（无论哪种场景都需要）
            await loadDeptTree();

            const urlParams = new URLSearchParams(window.location.search);
            const from = urlParams.get('from');

            if (from === 'work') {
                // 从详细信息页返回，恢复 sessionStorage 中的数据
                const savedbasicsData = sessionStorage.getItem('basicsData');
                if (savedbasicsData) {
                    try {
                        const basicsData = JSON.parse(savedbasicsData);
                        formData.name = basicsData.name || '';
                        formData.gender = basicsData.gender || '';
                        formData.education = basicsData.education || '';
                        formData.department = basicsData.department || '';
                        formData.departmentValue = basicsData.departmentValue || '';
                        formData.departmentId = basicsData.departmentId || null;
                        formData.position = basicsData.position || '';
                        formData.phone = basicsData.phone || '';
                        formData.idCard = basicsData.idCard || '';
                        formData.password = basicsData.password || '';

                        fieldEducationValue.value = basicsData.education || '';
                        const eduOption = educationOptions.find(opt => opt.text === basicsData.education);
                        pickerEducationValue.value = eduOption ? [eduOption.value] : [];

                        // 恢复部门显示文字和级联选中值（使用后端 ID）
                        fieldDepartmentValue.value = basicsData.department || '';
                        cascaderDepartmentValue.value = basicsData.departmentId
                            ? Number(basicsData.departmentId)
                            : '';

                        fieldPositionValue.value = basicsData.position || '';
                        const posOption = positionOptions.find(opt => opt.text === basicsData.position);
                        pickerPositionValue.value = posOption ? [posOption.value] : [];
                    } catch (e) {}
                }
            } else {
                // 非返回场景：清空可能残留的 session 数据，确保表单为空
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
            departmentOptions,  // 现在是 ref([])，由接口动态填充
            deptLoading,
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
            fillTestData
        };
    }
});

app.use(vant);
app.mount('#app');