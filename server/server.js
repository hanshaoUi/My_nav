// ===================================
// 个人导航站后端服务
// 超简单的 Node.js API，小白也能看懂
// ===================================

const express = require('express');
const session = require('express-session');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const AdmZip = require('adm-zip');

// 创建服务器
const app = express();
const PORT = process.env.PORT || 3000;

// ===================================
// 配置文件路径（数据存在这里）
// ===================================
const DATA_DIR = path.join(__dirname, 'data');
const LINKS_FILE = path.join(DATA_DIR, 'links.json');
const BACKUPS_FILE = path.join(DATA_DIR, 'backups.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const CATEGORIES_FILE = path.join(DATA_DIR, 'categories.json');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');
const STATIC_PROJECTS_META_FILE = path.join(DATA_DIR, 'static-projects-meta.json');
const STATIC_PROJECTS_DIR = path.join(__dirname, 'static-projects');

// 确保数据目录存在
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

// 确保静态项目目录存在
if (!fs.existsSync(STATIC_PROJECTS_DIR)) {
    fs.mkdirSync(STATIC_PROJECTS_DIR, { recursive: true });
}

// ===================================
// 中间件配置
// ===================================
app.use(cors({
    origin: true, // 允许所有来源（在生产环境中应该限制）
    credentials: true // 允许携带cookie
}));
app.use(bodyParser.json({ limit: '50mb' })); // 支持大文件导入
app.use(bodyParser.urlencoded({ extended: true }));

// Session配置（用于保持登录状态）
app.use(session({
    secret: 'nav-secret-key-change-me-in-production', // 在生产环境改成随机字符串
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 24 * 60 * 60 * 1000, // 24小时
        httpOnly: true,
        secure: false // 如果用HTTPS，改成true
    }
}));

// 静态文件服务（提供前端页面）
app.use(express.static(path.join(__dirname, '..', 'public')));

// 静态项目服务（提供用户上传的静态项目）
app.use('/projects', express.static(STATIC_PROJECTS_DIR));

// ===================================
// Multer 配置（文件上传）
// ===================================
const upload = multer({
    dest: path.join(__dirname, 'temp'),
    limits: {
        fileSize: 50 * 1024 * 1024 // 限制50MB
    },
    fileFilter: (req, file, cb) => {
        // 只允许 zip 文件
        if (file.mimetype === 'application/zip' ||
            file.mimetype === 'application/x-zip-compressed' ||
            path.extname(file.originalname).toLowerCase() === '.zip') {
            cb(null, true);
        } else {
            cb(new Error('只支持 ZIP 文件上传'));
        }
    }
});

// ===================================
// 工具函数：读写JSON文件
// ===================================

// 读取JSON文件
function readJsonFile(filePath, defaultValue = null) {
    try {
        if (fs.existsSync(filePath)) {
            const data = fs.readFileSync(filePath, 'utf8');
            return JSON.parse(data);
        }
        return defaultValue;
    } catch (error) {
        console.error('读取文件失败:', filePath, error);
        return defaultValue;
    }
}

// 写入JSON文件
function writeJsonFile(filePath, data) {
    try {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
        return true;
    } catch (error) {
        console.error('写入文件失败:', filePath, error);
        return false;
    }
}

// ===================================
// 认证中间件
// ===================================
function requireAuth(req, res, next) {
    if (req.session && req.session.isLoggedIn) {
        next(); // 已登录，继续
    } else {
        res.status(401).json({ success: false, message: '请先登录' });
    }
}

// 管理员权限中间件
function requireAdmin(req, res, next) {
    if (req.session && req.session.isLoggedIn) {
        // 读取用户数据，检查是否是管理员
        const users = readJsonFile(USERS_FILE, {});
        const userRole = users[req.session.username + '_role'] || 'user';

        if (userRole === 'admin' || req.session.username === 'admin') {
            next(); // 是管理员，继续
        } else {
            res.status(403).json({ success: false, message: '需要管理员权限' });
        }
    } else {
        res.status(401).json({ success: false, message: '请先登录' });
    }
}

// ===================================
// API路由：用户认证
// ===================================

// 登录
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;

    // 读取用户数据
    const users = readJsonFile(USERS_FILE, {});

    // 如果是第一次使用，创建默认用户
    if (Object.keys(users).length === 0) {
        users['admin'] = 'admin123'; // 默认用户名和密码
        writeJsonFile(USERS_FILE, users);
        console.log('创建默认用户: admin / admin123');
    }

    // 验证用户名和密码
    if (users[username] && users[username] === password) {
        req.session.isLoggedIn = true;
        req.session.username = username;
        req.session.loginTime = Date.now();

        res.json({
            success: true,
            message: '登录成功',
            username: username,
            expiryTime: Date.now() + 24 * 60 * 60 * 1000
        });
    } else {
        res.status(401).json({ success: false, message: '用户名或密码错误' });
    }
});

// 检查登录状态
app.get('/api/check-auth', (req, res) => {
    if (req.session && req.session.isLoggedIn) {
        res.json({
            success: true,
            isLoggedIn: true,
            username: req.session.username,
            loginTime: req.session.loginTime
        });
    } else {
        res.json({ success: true, isLoggedIn: false });
    }
});

// 退出登录
app.post('/api/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            res.status(500).json({ success: false, message: '退出失败' });
        } else {
            res.json({ success: true, message: '已退出登录' });
        }
    });
});

// ===================================
// API路由：导航数据管理
// ===================================

// 获取所有导航链接
app.get('/api/links', requireAuth, (req, res) => {
    const links = readJsonFile(LINKS_FILE, []);
    res.json({ success: true, data: links });
});

// 保存导航链接
app.post('/api/links', requireAuth, (req, res) => {
    const links = req.body.links;

    if (!Array.isArray(links)) {
        return res.status(400).json({ success: false, message: '数据格式错误' });
    }

    const success = writeJsonFile(LINKS_FILE, links);

    if (success) {
        res.json({ success: true, message: '保存成功' });
    } else {
        res.status(500).json({ success: false, message: '保存失败' });
    }
});

// ===================================
// API路由：备份管理
// ===================================

// 获取所有备份
app.get('/api/backups', requireAuth, (req, res) => {
    const backups = readJsonFile(BACKUPS_FILE, []);
    res.json({ success: true, data: backups });
});

// 创建备份
app.post('/api/backups', requireAuth, (req, res) => {
    const { backup } = req.body;

    if (!backup) {
        return res.status(400).json({ success: false, message: '备份数据不能为空' });
    }

    let backups = readJsonFile(BACKUPS_FILE, []);

    // 添加新备份
    backups.unshift(backup);

    // 只保留最近3个备份
    if (backups.length > 3) {
        backups = backups.slice(0, 3);
    }

    const success = writeJsonFile(BACKUPS_FILE, backups);

    if (success) {
        res.json({ success: true, message: '备份成功', data: backups });
    } else {
        res.status(500).json({ success: false, message: '备份失败' });
    }
});

// 删除所有备份
app.delete('/api/backups', requireAuth, (req, res) => {
    const success = writeJsonFile(BACKUPS_FILE, []);

    if (success) {
        res.json({ success: true, message: '已清空所有备份' });
    } else {
        res.status(500).json({ success: false, message: '清空失败' });
    }
});

// 恢复备份
app.post('/api/backups/restore', requireAuth, (req, res) => {
    const { backupData } = req.body;

    if (!backupData || !Array.isArray(backupData)) {
        return res.status(400).json({ success: false, message: '备份数据格式错误' });
    }

    const success = writeJsonFile(LINKS_FILE, backupData);

    if (success) {
        res.json({ success: true, message: '恢复成功' });
    } else {
        res.status(500).json({ success: false, message: '恢复失败' });
    }
});

// ===================================
// 管理员API：用户管理
// ===================================

// 获取所有用户列表
app.get('/api/admin/users', requireAdmin, (req, res) => {
    const users = readJsonFile(USERS_FILE, {});
    const userList = Object.keys(users)
        .filter(key => !key.endsWith('_role'))
        .map(username => ({
            username,
            role: users[username + '_role'] || (username === 'admin' ? 'admin' : 'user')
        }));

    res.json({ success: true, data: userList });
});

// 添加新用户
app.post('/api/admin/users', requireAdmin, (req, res) => {
    const { username, password, role } = req.body;

    if (!username || !password) {
        return res.status(400).json({ success: false, message: '用户名和密码不能为空' });
    }

    const users = readJsonFile(USERS_FILE, {});

    if (users[username]) {
        return res.status(400).json({ success: false, message: '用户已存在' });
    }

    users[username] = password;
    users[username + '_role'] = role || 'user';

    const success = writeJsonFile(USERS_FILE, users);

    if (success) {
        res.json({ success: true, message: '用户添加成功' });
    } else {
        res.status(500).json({ success: false, message: '添加失败' });
    }
});

// 删除用户
app.delete('/api/admin/users/:username', requireAdmin, (req, res) => {
    const { username } = req.params;

    if (username === 'admin') {
        return res.status(400).json({ success: false, message: '不能删除admin用户' });
    }

    const users = readJsonFile(USERS_FILE, {});

    if (!users[username]) {
        return res.status(404).json({ success: false, message: '用户不存在' });
    }

    delete users[username];
    delete users[username + '_role'];

    const success = writeJsonFile(USERS_FILE, users);

    if (success) {
        res.json({ success: true, message: '用户删除成功' });
    } else {
        res.status(500).json({ success: false, message: '删除失败' });
    }
});

// 修改用户密码
app.put('/api/admin/users/:username/password', requireAdmin, (req, res) => {
    const { username } = req.params;
    const { password } = req.body;

    if (!password) {
        return res.status(400).json({ success: false, message: '密码不能为空' });
    }

    const users = readJsonFile(USERS_FILE, {});

    if (!users[username]) {
        return res.status(404).json({ success: false, message: '用户不存在' });
    }

    users[username] = password;

    const success = writeJsonFile(USERS_FILE, users);

    if (success) {
        res.json({ success: true, message: '密码修改成功' });
    } else {
        res.status(500).json({ success: false, message: '修改失败' });
    }
});

// ===================================
// 管理员API：数据统计
// ===================================

app.get('/api/admin/stats', requireAdmin, (req, res) => {
    const links = readJsonFile(LINKS_FILE, []);
    const users = readJsonFile(USERS_FILE, {});
    const backups = readJsonFile(BACKUPS_FILE, []);

    // 统计分类数量
    const categories = {};
    links.forEach(link => {
        const cat = link.primaryCategory || '未分类';
        categories[cat] = (categories[cat] || 0) + 1;
    });

    const userCount = Object.keys(users).filter(k => !k.endsWith('_role')).length;

    res.json({
        success: true,
        data: {
            totalLinks: links.length,
            totalUsers: userCount,
            totalBackups: backups.length,
            categoryStats: Object.keys(categories).map(name => ({
                name,
                count: categories[name]
            }))
        }
    });
});

// ===================================
// 管理员API：分类管理
// ===================================

// 公共API：获取分类排序（供前端用户使用）
app.get('/api/categories', (req, res) => {
    const categories = readJsonFile(CATEGORIES_FILE, { primary: [], secondary: {} });
    const links = readJsonFile(LINKS_FILE, []);

    // 从链接中提取实际存在的分类
    const primarySet = new Set();
    const secondaryMap = {};

    links.forEach(link => {
        if (link.primaryCategory) {
            primarySet.add(link.primaryCategory);
            if (link.secondaryCategory) {
                if (!secondaryMap[link.primaryCategory]) {
                    secondaryMap[link.primaryCategory] = new Set();
                }
                secondaryMap[link.primaryCategory].add(link.secondaryCategory);
            }
        }
    });

    // 合并已保存的排序和新发现的分类
    const savedPrimary = categories.primary || [];
    const allPrimary = [...new Set([...savedPrimary, ...Array.from(primarySet)])];

    // 构建二级分类映射
    const allSecondary = {};
    allPrimary.forEach(primary => {
        const saved = (categories.secondary && categories.secondary[primary]) || [];
        const actual = secondaryMap[primary] ? Array.from(secondaryMap[primary]) : [];
        allSecondary[primary] = [...new Set([...saved, ...actual])];
    });

    res.json({
        success: true,
        data: {
            primary: allPrimary,
            secondary: allSecondary
        }
    });
});

// 获取所有分类（带排序）- 管理员专用
app.get('/api/admin/categories', requireAdmin, (req, res) => {
    const categories = readJsonFile(CATEGORIES_FILE, { primary: [], secondary: {} });
    const links = readJsonFile(LINKS_FILE, []);

    // 从链接中提取实际存在的分类
    const primarySet = new Set();
    const secondaryMap = {};

    links.forEach(link => {
        if (link.primaryCategory) {
            primarySet.add(link.primaryCategory);
            if (link.secondaryCategory) {
                if (!secondaryMap[link.primaryCategory]) {
                    secondaryMap[link.primaryCategory] = new Set();
                }
                secondaryMap[link.primaryCategory].add(link.secondaryCategory);
            }
        }
    });

    // 合并已保存的排序和新发现的分类
    const savedPrimary = categories.primary || [];
    const allPrimary = [...new Set([...savedPrimary, ...Array.from(primarySet)])];

    // 构建二级分类映射
    const allSecondary = {};
    allPrimary.forEach(primary => {
        const saved = (categories.secondary && categories.secondary[primary]) || [];
        const actual = secondaryMap[primary] ? Array.from(secondaryMap[primary]) : [];
        allSecondary[primary] = [...new Set([...saved, ...actual])];
    });

    res.json({
        success: true,
        data: {
            primary: allPrimary,
            secondary: allSecondary
        }
    });
});

// 更新分类排序
app.put('/api/admin/categories/reorder', requireAdmin, (req, res) => {
    const { primary, secondary } = req.body;

    if (!Array.isArray(primary)) {
        return res.status(400).json({ success: false, message: '数据格式错误' });
    }

    const categories = {
        primary,
        secondary: secondary || {}
    };

    const success = writeJsonFile(CATEGORIES_FILE, categories);

    if (success) {
        res.json({ success: true, message: '分类排序已更新' });
    } else {
        res.status(500).json({ success: false, message: '更新失败' });
    }
});

// 重命名分类
app.put('/api/admin/categories/rename', requireAdmin, (req, res) => {
    const { oldName, newName, type, parentCategory } = req.body;

    if (!oldName || !newName || !type) {
        return res.status(400).json({ success: false, message: '参数不完整' });
    }

    let links = readJsonFile(LINKS_FILE, []);

    // 更新所有链接中的分类名称
    links = links.map(link => {
        if (type === 'primary' && link.primaryCategory === oldName) {
            link.primaryCategory = newName;
        } else if (type === 'secondary' &&
                   link.primaryCategory === parentCategory &&
                   link.secondaryCategory === oldName) {
            link.secondaryCategory = newName;
        }
        return link;
    });

    const success = writeJsonFile(LINKS_FILE, links);

    if (success) {
        res.json({ success: true, message: '分类已重命名', data: links });
    } else {
        res.status(500).json({ success: false, message: '重命名失败' });
    }
});

// 删除分类
app.delete('/api/admin/categories', requireAdmin, (req, res) => {
    const { name, type, parentCategory } = req.query;

    if (!name || !type) {
        return res.status(400).json({ success: false, message: '参数不完整' });
    }

    let links = readJsonFile(LINKS_FILE, []);

    // 清除链接中的分类引用
    links = links.map(link => {
        if (type === 'primary' && link.primaryCategory === name) {
            link.primaryCategory = '未分类';
            link.secondaryCategory = '';
        } else if (type === 'secondary' &&
                   link.primaryCategory === parentCategory &&
                   link.secondaryCategory === name) {
            link.secondaryCategory = '';
        }
        return link;
    });

    const success = writeJsonFile(LINKS_FILE, links);

    if (success) {
        res.json({ success: true, message: '分类已删除', data: links });
    } else {
        res.status(500).json({ success: false, message: '删除失败' });
    }
});

// ===================================
// 系统配置API：搜索引擎和热点配置
// ===================================

// 获取搜索引擎配置
app.get('/api/settings/search-engines', (req, res) => {
    const settings = readJsonFile(SETTINGS_FILE, {});
    const defaultEngines = {
        baidu: {
            url: 'https://www.baidu.com/s?wd=',
            placeholder: '百度一下，你就知道',
            icon: '🐾',
            enabled: true
        },
        google: {
            url: 'https://www.google.com/search?q=',
            placeholder: '在 Google 搜索',
            icon: '🔍',
            enabled: true
        },
        bing: {
            url: 'https://www.bing.com/search?q=',
            placeholder: '必应搜索',
            icon: '🅱️',
            enabled: true
        },
        zhihu: {
            url: 'https://www.zhihu.com/search?q=',
            placeholder: '在知乎搜索',
            icon: '💭',
            enabled: true
        },
        bilibili: {
            url: 'https://search.bilibili.com/all?keyword=',
            placeholder: '在B站搜索',
            icon: '📺',
            enabled: true
        },
        github: {
            url: 'https://github.com/search?q=',
            placeholder: '在 GitHub 搜索',
            icon: '💻',
            enabled: true
        }
    };

    const engines = settings.searchEngines || defaultEngines;
    res.json({ success: true, data: engines });
});

// 保存搜索引擎配置（管理员）
app.post('/api/admin/settings/search-engines', requireAdmin, (req, res) => {
    const { engines } = req.body;

    if (!engines || typeof engines !== 'object') {
        return res.status(400).json({ success: false, message: '配置格式错误' });
    }

    const settings = readJsonFile(SETTINGS_FILE, {});
    settings.searchEngines = engines;

    const success = writeJsonFile(SETTINGS_FILE, settings);

    if (success) {
        res.json({ success: true, message: '搜索引擎配置已保存' });
    } else {
        res.status(500).json({ success: false, message: '保存失败' });
    }
});

// 获取热点平台配置
app.get('/api/settings/hot-news', (req, res) => {
    const settings = readJsonFile(SETTINGS_FILE, {});
    const defaultHotNews = {
        platforms: [
            { key: 'baidu', name: '百度热搜', icon: '🐾', color: '#667eea', apiUrl: 'https://orz.ai/api/v1/dailynews/?platform=baidu', enabled: true },
            { key: 'weibo', name: '微博热搜', icon: '📱', color: '#ff6b6b', apiUrl: 'https://orz.ai/api/v1/dailynews/?platform=weibo', enabled: true },
            { key: 'zhihu', name: '知乎热榜', icon: '💭', color: '#0084ff', apiUrl: 'https://orz.ai/api/v1/dailynews/?platform=zhihu', enabled: true },
            { key: 'douyin', name: '抖音热点', icon: '🎵', color: '#000000', apiUrl: 'https://orz.ai/api/v1/dailynews/?platform=douyin', enabled: true },
            { key: '52pojie', name: '吾爱破解', icon: '💻', color: '#52c41a', apiUrl: 'https://orz.ai/api/v1/dailynews/?platform=52pojie', enabled: true }
        ]
    };

    const hotNews = settings.hotNews || defaultHotNews;
    res.json({ success: true, data: hotNews });
});

// 保存热点平台配置（管理员）
app.post('/api/admin/settings/hot-news', requireAdmin, (req, res) => {
    const { platforms } = req.body;

    if (!Array.isArray(platforms)) {
        return res.status(400).json({ success: false, message: '配置格式错误' });
    }

    const settings = readJsonFile(SETTINGS_FILE, {});
    settings.hotNews = { platforms };

    const success = writeJsonFile(SETTINGS_FILE, settings);

    if (success) {
        res.json({ success: true, message: '热点配置已保存' });
    } else {
        res.status(500).json({ success: false, message: '保存失败' });
    }
});

// ===================================
// 管理员API：批量操作
// ===================================

// 批量删除链接
app.post('/api/admin/links/batch-delete', requireAdmin, (req, res) => {
    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ success: false, message: '请选择要删除的链接' });
    }

    let links = readJsonFile(LINKS_FILE, []);
    const initialCount = links.length;

    links = links.filter(link => !ids.includes(link.id));

    const success = writeJsonFile(LINKS_FILE, links);

    if (success) {
        res.json({
            success: true,
            message: `成功删除${initialCount - links.length}个链接`,
            data: links
        });
    } else {
        res.status(500).json({ success: false, message: '删除失败' });
    }
});

// 链接去重
app.post('/api/admin/links/deduplicate', requireAdmin, (req, res) => {
    const { links: uniqueLinks } = req.body;

    if (!Array.isArray(uniqueLinks)) {
        return res.status(400).json({ success: false, message: '数据格式错误' });
    }

    const success = writeJsonFile(LINKS_FILE, uniqueLinks);

    if (success) {
        res.json({
            success: true,
            message: '去重成功',
            data: uniqueLinks
        });
    } else {
        res.status(500).json({ success: false, message: '去重失败' });
    }
});

// 批量修改分类
app.post('/api/admin/links/batch-category', requireAdmin, (req, res) => {
    const { ids, primaryCategory, secondaryCategory } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ success: false, message: '请选择要修改的链接' });
    }

    let links = readJsonFile(LINKS_FILE, []);

    links = links.map(link => {
        if (ids.includes(link.id)) {
            if (primaryCategory) link.primaryCategory = primaryCategory;
            if (secondaryCategory) link.secondaryCategory = secondaryCategory;
        }
        return link;
    });

    const success = writeJsonFile(LINKS_FILE, links);

    if (success) {
        res.json({
            success: true,
            message: `成功修改${ids.length}个链接`,
            data: links
        });
    } else {
        res.status(500).json({ success: false, message: '修改失败' });
    }
});

// ===================================
// 健康检查
// ===================================
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: '服务运行正常',
        timestamp: new Date().toISOString()
    });
});

// ===================================
// API路由：静态项目管理
// ===================================

// 辅助函数：获取目录信息
function getDirectoryInfo(dirPath) {
    try {
        const stats = fs.statSync(dirPath);
        const files = fs.readdirSync(dirPath);

        let totalSize = 0;
        let fileCount = 0;

        function calculateSize(dir) {
            const items = fs.readdirSync(dir);
            items.forEach(item => {
                const itemPath = path.join(dir, item);
                const stat = fs.statSync(itemPath);
                if (stat.isDirectory()) {
                    calculateSize(itemPath);
                } else {
                    totalSize += stat.size;
                    fileCount++;
                }
            });
        }

        calculateSize(dirPath);

        return {
            size: totalSize,
            fileCount: fileCount,
            createdAt: stats.birthtime,
            modifiedAt: stats.mtime
        };
    } catch (error) {
        return null;
    }
}

// 辅助函数：安全检查项目名称（防止路径遍历攻击）
function isValidProjectName(name) {
    // 不允许 . .. / \ 等特殊字符
    const invalidChars = /[\/\\:*?"<>|.]/;
    return name && !invalidChars.test(name) && name.length > 0 && name.length < 100;
}

// 辅助函数：格式化文件大小
function formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// 1. 获取所有静态项目列表（带元数据）
app.get('/api/static-projects', requireAuth, (req, res) => {
    try {
        const projects = [];
        const items = fs.readdirSync(STATIC_PROJECTS_DIR);

        // 读取项目元数据
        const projectsMeta = readJsonFile(STATIC_PROJECTS_META_FILE, {});

        items.forEach(item => {
            const projectPath = path.join(STATIC_PROJECTS_DIR, item);
            const stat = fs.statSync(projectPath);

            if (stat.isDirectory()) {
                const info = getDirectoryInfo(projectPath);

                // 检查是否有 index.html
                const hasIndex = fs.existsSync(path.join(projectPath, 'index.html'));

                // 获取该项目的元数据（如果有）
                const meta = projectsMeta[item] || {};

                projects.push({
                    name: item,
                    url: `/projects/${item}${hasIndex ? '' : '/'}`,
                    size: info ? formatFileSize(info.size) : '未知',
                    sizeBytes: info ? info.size : 0,
                    fileCount: info ? info.fileCount : 0,
                    createdAt: info ? info.createdAt : null,
                    modifiedAt: info ? info.modifiedAt : null,
                    hasIndex: hasIndex,
                    // 元数据（可自定义）
                    icon: meta.icon || '📦',
                    displayName: meta.displayName || item,
                    description: meta.description || `${info ? formatFileSize(info.size) : ''} ${info ? `· ${info.fileCount} 文件` : ''}`.trim(),
                    primaryCategory: meta.primaryCategory || '我的项目',
                    secondaryCategory: meta.secondaryCategory || '静态页面'
                });
            }
        });

        // 按修改时间倒序排列
        projects.sort((a, b) => new Date(b.modifiedAt) - new Date(a.modifiedAt));

        res.json({ success: true, data: projects });
    } catch (error) {
        console.error('获取项目列表失败:', error);
        res.status(500).json({ success: false, message: '获取项目列表失败' });
    }
});

// 2. 上传并解压 ZIP 文件
app.post('/api/static-projects/upload', requireAuth, upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: '请选择要上传的文件' });
        }

        const projectName = req.body.projectName || path.parse(req.file.originalname).name;

        // 验证项目名称
        if (!isValidProjectName(projectName)) {
            // 清理上传的临时文件
            fs.unlinkSync(req.file.path);
            return res.status(400).json({ success: false, message: '项目名称无效，不能包含特殊字符' });
        }

        const projectPath = path.join(STATIC_PROJECTS_DIR, projectName);

        // 检查项目是否已存在
        if (fs.existsSync(projectPath)) {
            fs.unlinkSync(req.file.path);
            return res.status(400).json({ success: false, message: '项目已存在，请使用其他名称' });
        }

        try {
            // 解压 ZIP 文件
            const zip = new AdmZip(req.file.path);

            // 创建项目目录
            fs.mkdirSync(projectPath, { recursive: true });

            // 解压到项目目录
            zip.extractAllTo(projectPath, true);

            // 清理上传的临时文件
            fs.unlinkSync(req.file.path);

            // 获取项目信息
            const info = getDirectoryInfo(projectPath);
            const hasIndex = fs.existsSync(path.join(projectPath, 'index.html'));

            res.json({
                success: true,
                message: '项目上传成功',
                data: {
                    name: projectName,
                    url: `/projects/${projectName}${hasIndex ? '' : '/'}`,
                    size: info ? formatFileSize(info.size) : '未知',
                    fileCount: info ? info.fileCount : 0,
                    hasIndex: hasIndex
                }
            });
        } catch (zipError) {
            // 解压失败，清理文件
            if (fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }
            if (fs.existsSync(projectPath)) {
                fs.rmSync(projectPath, { recursive: true, force: true });
            }
            throw zipError;
        }
    } catch (error) {
        console.error('上传项目失败:', error);
        res.status(500).json({ success: false, message: '上传失败: ' + error.message });
    }
});

// 3. 删除项目
app.delete('/api/static-projects/:name', requireAuth, (req, res) => {
    try {
        const projectName = req.params.name;

        // 验证项目名称
        if (!isValidProjectName(projectName)) {
            return res.status(400).json({ success: false, message: '无效的项目名称' });
        }

        const projectPath = path.join(STATIC_PROJECTS_DIR, projectName);

        // 检查项目是否存在
        if (!fs.existsSync(projectPath)) {
            return res.status(404).json({ success: false, message: '项目不存在' });
        }

        // 删除项目目录
        fs.rmSync(projectPath, { recursive: true, force: true });

        res.json({ success: true, message: '项目已删除' });
    } catch (error) {
        console.error('删除项目失败:', error);
        res.status(500).json({ success: false, message: '删除失败' });
    }
});

// 4. 重命名项目
app.put('/api/static-projects/:name', requireAuth, (req, res) => {
    try {
        const oldName = req.params.name;
        const newName = req.body.newName;

        // 验证项目名称
        if (!isValidProjectName(oldName) || !isValidProjectName(newName)) {
            return res.status(400).json({ success: false, message: '无效的项目名称' });
        }

        const oldPath = path.join(STATIC_PROJECTS_DIR, oldName);
        const newPath = path.join(STATIC_PROJECTS_DIR, newName);

        // 检查旧项目是否存在
        if (!fs.existsSync(oldPath)) {
            return res.status(404).json({ success: false, message: '项目不存在' });
        }

        // 检查新名称是否已被占用
        if (fs.existsSync(newPath)) {
            return res.status(400).json({ success: false, message: '目标名称已存在' });
        }

        // 重命名
        fs.renameSync(oldPath, newPath);

        const hasIndex = fs.existsSync(path.join(newPath, 'index.html'));

        res.json({
            success: true,
            message: '项目已重命名',
            data: {
                name: newName,
                url: `/projects/${newName}${hasIndex ? '' : '/'}`
            }
        });
    } catch (error) {
        console.error('重命名项目失败:', error);
        res.status(500).json({ success: false, message: '重命名失败' });
    }
});

// 5. 更新项目元数据（图标、分类、描述等）
app.put('/api/static-projects/:name/meta', requireAuth, (req, res) => {
    try {
        const projectName = req.params.name;
        const { icon, displayName, description, primaryCategory, secondaryCategory } = req.body;

        // 验证项目名称
        if (!isValidProjectName(projectName)) {
            return res.status(400).json({ success: false, message: '无效的项目名称' });
        }

        const projectPath = path.join(STATIC_PROJECTS_DIR, projectName);

        // 检查项目是否存在
        if (!fs.existsSync(projectPath)) {
            return res.status(404).json({ success: false, message: '项目不存在' });
        }

        // 读取现有元数据
        const projectsMeta = readJsonFile(STATIC_PROJECTS_META_FILE, {});

        // 更新该项目的元数据
        projectsMeta[projectName] = {
            icon: icon || '📦',
            displayName: displayName || projectName,
            description: description || '',
            primaryCategory: primaryCategory || '我的项目',
            secondaryCategory: secondaryCategory || '静态页面',
            updatedAt: new Date().toISOString()
        };

        // 保存元数据
        const success = writeJsonFile(STATIC_PROJECTS_META_FILE, projectsMeta);

        if (success) {
            res.json({
                success: true,
                message: '项目元数据已更新',
                data: projectsMeta[projectName]
            });
        } else {
            res.status(500).json({ success: false, message: '保存失败' });
        }
    } catch (error) {
        console.error('更新项目元数据失败:', error);
        res.status(500).json({ success: false, message: '更新失败' });
    }
});

// ===================================
// 启动服务器
// ===================================
app.listen(PORT, '0.0.0.0', () => {
    console.log('');
    console.log('========================================');
    console.log('🧭 个人导航站服务已启动！');
    console.log('========================================');
    console.log(`📡 服务地址: http://localhost:${PORT}`);
    console.log(`📂 数据目录: ${DATA_DIR}`);
    console.log(`👤 默认账户: admin / admin123`);
    console.log('========================================');
    console.log('');
});

// 错误处理
app.use((err, req, res, next) => {
    console.error('服务器错误:', err);
    res.status(500).json({ success: false, message: '服务器内部错误' });
});
