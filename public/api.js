// ===================================
// API 客户端
// 封装所有后端API调用，替代localStorage
// ===================================

const API_BASE_URL = window.location.origin; // 自动使用当前域名

// ===================================
// 工具函数：统一的fetch封装
// ===================================
async function apiRequest(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            credentials: 'include' // 携带cookie（session需要）
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || '请求失败');
        }

        return data;
    } catch (error) {
        console.error('API请求失败:', endpoint, error);
        throw error;
    }
}

// ===================================
// API接口：用户认证
// ===================================

// 登录
async function login(username, password) {
    return await apiRequest('/api/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
    });
}

// 检查登录状态
async function checkAuth() {
    try {
        return await apiRequest('/api/check-auth');
    } catch (error) {
        return { success: false, isLoggedIn: false };
    }
}

// 退出登录
async function logout() {
    return await apiRequest('/api/logout', {
        method: 'POST'
    });
}

// ===================================
// API接口：导航数据管理
// ===================================

// 获取所有导航链接
async function getLinks() {
    try {
        const result = await apiRequest('/api/links');
        return result.data || [];
    } catch (error) {
        console.error('获取导航数据失败:', error);
        return [];
    }
}

// 保存导航链接
async function saveLinks(links) {
    return await apiRequest('/api/links', {
        method: 'POST',
        body: JSON.stringify({ links })
    });
}

// ===================================
// API接口：备份管理
// ===================================

// 获取所有备份
async function getBackups() {
    try {
        const result = await apiRequest('/api/backups');
        return result.data || [];
    } catch (error) {
        console.error('获取备份列表失败:', error);
        return [];
    }
}

// 创建备份
async function createBackup(backup) {
    return await apiRequest('/api/backups', {
        method: 'POST',
        body: JSON.stringify({ backup })
    });
}

// 删除所有备份
async function clearAllBackups() {
    return await apiRequest('/api/backups', {
        method: 'DELETE'
    });
}

// 恢复备份
async function restoreBackup(backupData) {
    return await apiRequest('/api/backups/restore', {
        method: 'POST',
        body: JSON.stringify({ backupData })
    });
}

// ===================================
// API接口：静态项目管理
// ===================================

// 获取所有静态项目
async function getStaticProjects() {
    try {
        const result = await apiRequest('/api/static-projects');
        return result.data || [];
    } catch (error) {
        console.error('获取静态项目列表失败:', error);
        return [];
    }
}

// 更新静态项目元数据
async function updateStaticProjectMeta(projectName, metaData) {
    return await apiRequest(`/api/static-projects/${projectName}/meta`, {
        method: 'PUT',
        body: JSON.stringify(metaData)
    });
}

// ===================================
// 导出API对象（兼容原有代码）
// ===================================
const API = {
    // 认证相关
    login,
    checkAuth,
    logout,

    // 导航数据
    getLinks,
    saveLinks,

    // 备份管理
    getBackups,
    createBackup,
    clearAllBackups,
    restoreBackup,

    // 静态项目
    getStaticProjects,
    updateStaticProjectMeta
};

// 全局导出（让script.js可以直接使用）
window.API = API;
