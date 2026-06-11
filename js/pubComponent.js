// pubComponent.js
const { defineComponent, ref, computed } = Vue;

// 顶部导航组件保持不变
export const HeaderNav = defineComponent({
  template: `
    <div class="header">
      <div class="logo">网林人事管理系统后台</div>
      <div class="quick-menu">
        <el-link :underline="false"><el-icon><message /></el-icon> 消息</el-link>
        <el-link :underline="false"><el-icon><bell /></el-icon> 通知</el-link>
        <el-link :underline="false"><el-icon><setting /></el-icon> 设置</el-link>
      </div>
      <div class="user-info">
        <el-avatar :size="30" src="https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png" />
        <span style="margin-left: 10px;">管理员</span>
      </div>
    </div>
  `
});

// 左侧菜单组件（优化版）
export const SideMenu = defineComponent({
  setup() {
    // 完整的菜单配置（包含路由信息）
    const menuConfig = ref([
      // 系统设置
      { 
        id: 1, 
        pid: null, 
        title: '系统设置', 
        icon: 'setting',
        path: null  // 无路径表示是目录
      },
      { 
        id: 101, 
        pid: 1, 
        title: '系统基本设置', 
        icon: 'setting',
        path: 'system_set.html' 
      },
      
      // 一级菜单项
      { 
        id: 2, 
        pid: null, 
        title: '组织架构', 
        icon: 'office-building',
        path: 'depts.html'
      },
      { 
        id: 201, 
        pid: 2, 
        title: '组织架构类型', 
        icon: 'menu',
        path: 'depttype.html'
      },
      { 
        id: 3, 
        pid: null, 
        title: '员工管理', 
        icon: 'user',
        path: 'employee.html' 
      },
      { 
        id: 4, 
        pid: null, 
        title: '职位管理', 
        icon: 'postcard',
        path: 'job.html'
      },
      { 
        id: 5, 
        pid: null, 
        title: '考勤管理', 
        icon: 'Calendar',
        path: 'attendance.html' 
      },
      { 
        id: 6, 
        pid: null, 
        title: '薪资管理', 
        icon: 'money',
        path: 'salary.html' 
      },
      { 
        id: 7, 
        pid: null, 
        title: '应聘列表', 
        icon: 'UserFilled',
        path: 'recruitment.html' 
      },
      { 
        id: 8, 
        pid: null, 
        title: '数据统计', 
        icon: 'pie-chart',
        path: 'statistics.html' 
      }
    ]);

    // 当前活动菜单（简单实现，实际项目应该用vue-router）
    const activeMenu = ref('1');

    // 将扁平结构转换为嵌套结构
    const nestedMenuItems = computed(() => {
      const buildTree = (items, pid = null) => {
        return items
          .filter(item => item.pid === pid)
          .map(item => ({
            ...item,
            children: buildTree(items, item.id)
          }));
      };
      return buildTree(menuConfig.value);
    });

    // 菜单点击处理
    const handleMenuClick = (id) => {
      const menuItem = menuConfig.value.find(item => item.id === Number(id));
      if (!menuItem) return;
      
      activeMenu.value = id;
      //console.log('跳转到:', menuItem.path);
      
      if (menuItem.path) {
        location.assign(menuItem.path)
      }
    };

    return {
      menuItems: nestedMenuItems,
      activeMenu,
      handleMenuClick
    };
  },
  template: `
    <div class="sidebar">
      <el-menu
        active-text-color="#ffd04b"
        background-color="#545c64"
        class="el-menu-vertical"
        :default-active="String(activeMenu)"
        text-color="#fff"
        style="border-right: none;"
        @select="handleMenuClick"
      >
        <template v-for="item in menuItems" :key="item.id">
          <el-sub-menu 
            v-if="item.children && item.children.length" 
            :index="String(item.id)"
          >
            <template #title>
              <el-icon><component :is="item.icon" /></el-icon>
              <span>{{ item.title }}</span>
            </template>
            <el-menu-item 
              v-for="child in item.children" 
              :key="child.id" 
              :index="String(child.id)"
            >
              <el-icon v-if="child.icon"><component :is="child.icon" /></el-icon>
              <span>{{ child.title }}</span>
            </el-menu-item>
          </el-sub-menu>
          <el-menu-item v-else :index="String(item.id)">
            <el-icon><component :is="item.icon" /></el-icon>
            <span>{{ item.title }}</span>
          </el-menu-item>
        </template>
      </el-menu>
    </div>
  `
});