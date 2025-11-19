// 数据管理
class NavigationManager {
    constructor() {
        this.links = [];
        this.staticProjects = []; // 存储静态项目列表
        this.categoryOrder = { primary: [], secondary: {} }; // 存储分类排序
        // 初始化时选择第一个分类
        this.currentCategory = null;
        this.currentSecondaryCategory = '';
        this.searchTerm = '';
        this.currentEngine = 'baidu';
        this.currentNewsSource = 'all';
        // 异步初始化
        this.asyncInit();
    }

    // 异步初始化
    async asyncInit() {
        // 先加载数据和分类排序
        await Promise.all([
            this.loadLinks(),
            this.loadCategoryOrder(),
            this.loadStaticProjects()
        ]);
        // 选择第一个分类
        const firstCategory = this.getFirstCategory();
        this.currentCategory = firstCategory;

        // 选择第一个二级分类
        if (this.currentCategory) {
            const secondaries = this.getSecondaryCategories(this.currentCategory);
            this.currentSecondaryCategory = secondaries.length > 0 ? secondaries[0] : '';
        }

        // 然后初始化UI
        this.init();
    }

    // 加载分类排序
    async loadCategoryOrder() {
        try {
            const response = await fetch('/api/categories');
            const result = await response.json();
            if (result.success && result.data) {
                this.categoryOrder = result.data;
            }
        } catch (error) {
            console.error('加载分类排序失败:', error);
        }
    }
    
    // 获取第一个分类
    getFirstCategory() {
        const categories = this.getCategories();
        return categories.length > 0 ? categories[0] : null;
    }

    init() {
        this.setupTheme();
        this.setupEventListeners();
        this.setupSearchEngine();
        this.setupHotNews();
        this.render();
    }

    // 加载链接数据（改为异步从API加载）
    async loadLinks() {
        try {
            // 从API加载数据
            const links = await API.getLinks();
            if (links && links.length > 0) {
                this.links = links;
                return;
            }
        } catch (error) {
            console.error('从API加载数据失败，使用默认数据:', error);
        }

        // 如果API加载失败或没有数据，使用默认示例数据
        const baseTime = Date.now();
        this.links = [
            // 开发工具 - 代码托管
            {
                id: baseTime + 1,
                name: 'GitHub',
                url: 'https://github.com',
                desc: '全球最大的代码托管平台',
                icon: '💻',
                primaryCategory: '开发工具',
                secondaryCategory: '代码托管'
            },
            {
                id: baseTime + 2,
                name: 'Gitee',
                url: 'https://gitee.com',
                desc: '国内优秀的代码托管平台',
                icon: '🌟',
                primaryCategory: '开发工具',
                secondaryCategory: '代码托管'
            },
            {
                id: baseTime + 3,
                name: 'GitLab',
                url: 'https://gitlab.com',
                desc: '开源的代码托管平台',
                icon: '🦊',
                primaryCategory: '开发工具',
                secondaryCategory: '代码托管'
            },
            // 开发工具 - 学习资源
            {
                id: baseTime + 4,
                name: 'Stack Overflow',
                url: 'https://stackoverflow.com',
                desc: '程序员问答社区',
                icon: '📚',
                primaryCategory: '开发工具',
                secondaryCategory: '学习资源'
            },
            {
                id: baseTime + 5,
                name: 'MDN Web Docs',
                url: 'https://developer.mozilla.org',
                desc: 'Web开发者文档',
                icon: '📖',
                primaryCategory: '开发工具',
                secondaryCategory: '学习资源'
            },
            {
                id: baseTime + 6,
                name: '掘金',
                url: 'https://juejin.cn',
                desc: '中文技术社区',
                icon: '💎',
                primaryCategory: '开发工具',
                secondaryCategory: '学习资源'
            },
            // 开发工具 - 工具平台
            {
                id: baseTime + 7,
                name: 'CodePen',
                url: 'https://codepen.io',
                desc: '在线代码编辑器',
                icon: '✏️',
                primaryCategory: '开发工具',
                secondaryCategory: '工具平台'
            },
            {
                id: baseTime + 8,
                name: 'npm',
                url: 'https://www.npmjs.com',
                desc: 'JavaScript包管理器',
                icon: '📦',
                primaryCategory: '开发工具',
                secondaryCategory: '工具平台'
            },
            // 搜索引擎
            {
                id: baseTime + 9,
                name: 'Google',
                url: 'https://www.google.com',
                desc: '全球最大的搜索引擎',
                icon: '🔍',
                primaryCategory: '搜索引擎',
                secondaryCategory: '国际搜索'
            },
            {
                id: baseTime + 10,
                name: '百度',
                url: 'https://www.baidu.com',
                desc: '中国最大的搜索引擎',
                icon: '🐾',
                primaryCategory: '搜索引擎',
                secondaryCategory: '国内搜索'
            },
            {
                id: baseTime + 11,
                name: '必应',
                url: 'https://www.bing.com',
                desc: '微软搜索引擎',
                icon: '🅱️',
                primaryCategory: '搜索引擎',
                secondaryCategory: '国际搜索'
            },
            // 视频网站 - 娱乐
            {
                id: baseTime + 12,
                name: 'Bilibili',
                url: 'https://www.bilibili.com',
                desc: '中国最大的视频弹幕网站',
                icon: '📺',
                primaryCategory: '视频网站',
                secondaryCategory: '娱乐'
            },
            {
                id: baseTime + 13,
                name: '抖音',
                url: 'https://www.douyin.com',
                desc: '短视频分享平台',
                icon: '🎵',
                primaryCategory: '视频网站',
                secondaryCategory: '娱乐'
            },
            // 视频网站 - 国际
            {
                id: baseTime + 14,
                name: 'YouTube',
                url: 'https://www.youtube.com',
                desc: '全球最大的视频分享平台',
                icon: '▶️',
                primaryCategory: '视频网站',
                secondaryCategory: '国际'
            },
            {
                id: baseTime + 15,
                name: 'Netflix',
                url: 'https://www.netflix.com',
                desc: '流媒体视频平台',
                icon: '🎬',
                primaryCategory: '视频网站',
                secondaryCategory: '国际'
            },
            // AI工具 - 聊天助手
            {
                id: baseTime + 16,
                name: 'ChatGPT',
                url: 'https://chat.openai.com',
                desc: 'OpenAI的AI聊天机器人',
                icon: '🤖',
                primaryCategory: 'AI工具',
                secondaryCategory: '聊天助手'
            },
            {
                id: baseTime + 17,
                name: 'Claude',
                url: 'https://claude.ai',
                desc: 'Anthropic的AI助手',
                icon: '💭',
                primaryCategory: 'AI工具',
                secondaryCategory: '聊天助手'
            },
            {
                id: baseTime + 18,
                name: '文心一言',
                url: 'https://yiyan.baidu.com',
                desc: '百度AI助手',
                icon: '🧠',
                primaryCategory: 'AI工具',
                secondaryCategory: '聊天助手'
            },
            // AI工具 - 创作工具
            {
                id: baseTime + 19,
                name: 'Midjourney',
                url: 'https://www.midjourney.com',
                desc: 'AI绘画工具',
                icon: '🎨',
                primaryCategory: 'AI工具',
                secondaryCategory: '创作工具'
            },
            {
                id: baseTime + 20,
                name: 'Stable Diffusion',
                url: 'https://stablediffusionweb.com',
                desc: '开源AI绘画',
                icon: '🖼️',
                primaryCategory: 'AI工具',
                secondaryCategory: '创作工具'
            },
            // 社交媒体
            {
                id: baseTime + 21,
                name: '微信',
                url: 'https://wx.qq.com',
                desc: '腾讯即时通讯工具',
                icon: '💬',
                primaryCategory: '社交媒体',
                secondaryCategory: '即时通讯'
            },
            {
                id: baseTime + 22,
                name: '微博',
                url: 'https://weibo.com',
                desc: '中国社交媒体平台',
                icon: '📱',
                primaryCategory: '社交媒体',
                secondaryCategory: '社交平台'
            },
            {
                id: baseTime + 23,
                name: 'Twitter/X',
                url: 'https://twitter.com',
                desc: '国际社交媒体',
                icon: '🐦',
                primaryCategory: '社交媒体',
                secondaryCategory: '社交平台'
            },
            // 购物网站
            {
                id: baseTime + 24,
                name: '淘宝',
                url: 'https://www.taobao.com',
                desc: '中国最大的网购平台',
                icon: '🛒',
                primaryCategory: '购物网站',
                secondaryCategory: '综合电商'
            },
            {
                id: baseTime + 25,
                name: '京东',
                url: 'https://www.jd.com',
                desc: '中国自营电商平台',
                icon: '🐶',
                primaryCategory: '购物网站',
                secondaryCategory: '综合电商'
            },
            {
                id: baseTime + 26,
                name: 'Amazon',
                url: 'https://www.amazon.com',
                desc: '全球最大的电商平台',
                icon: '📦',
                primaryCategory: '购物网站',
                secondaryCategory: '国际电商'
            },
            // 设计工具
            {
                id: baseTime + 27,
                name: 'Figma',
                url: 'https://www.figma.com',
                desc: '在线协作设计工具',
                icon: '🎨',
                primaryCategory: '设计工具',
                secondaryCategory: 'UI设计'
            },
            {
                id: baseTime + 28,
                name: 'Canva',
                url: 'https://www.canva.com',
                desc: '在线平面设计工具',
                icon: '✨',
                primaryCategory: '设计工具',
                secondaryCategory: '平面设计'
            },
            {
                id: baseTime + 29,
                name: 'Dribbble',
                url: 'https://dribbble.com',
                desc: '设计师作品分享社区',
                icon: '🏀',
                primaryCategory: '设计工具',
                secondaryCategory: '灵感社区'
            },
            // 办公工具
            {
                id: baseTime + 30,
                name: '腾讯文档',
                url: 'https://docs.qq.com',
                desc: '在线协作文档',
                icon: '📝',
                primaryCategory: '办公工具',
                secondaryCategory: '在线文档'
            },
            {
                id: baseTime + 31,
                name: 'Notion',
                url: 'https://www.notion.so',
                desc: '全能笔记工具',
                icon: '📔',
                primaryCategory: '办公工具',
                secondaryCategory: '笔记工具'
            },
            {
                id: baseTime + 32,
                name: '飞书',
                url: 'https://www.feishu.cn',
                desc: '企业协作平台',
                icon: '🚀',
                primaryCategory: '办公工具',
                secondaryCategory: '企业协作'
            },
            // 学习平台
            {
                id: baseTime + 33,
                name: '中国大学MOOC',
                url: 'https://www.icourse163.org',
                desc: '优质中文在线课程',
                icon: '🎓',
                primaryCategory: '学习平台',
                secondaryCategory: '在线课程'
            },
            {
                id: baseTime + 34,
                name: 'Coursera',
                url: 'https://www.coursera.org',
                desc: '全球在线教育平台',
                icon: '📚',
                primaryCategory: '学习平台',
                secondaryCategory: '在线课程'
            },
            {
                id: baseTime + 35,
                name: 'LeetCode',
                url: 'https://leetcode.cn',
                desc: '算法题练习平台',
                icon: '💡',
                primaryCategory: '学习平台',
                secondaryCategory: '编程练习'
            },
            // 新闻资讯
            {
                id: baseTime + 36,
                name: '知乎',
                url: 'https://www.zhihu.com',
                desc: '中文问答社区',
                icon: '💭',
                primaryCategory: '新闻资讯',
                secondaryCategory: '问答社区'
            },
            {
                id: baseTime + 37,
                name: '36氪',
                url: 'https://36kr.com',
                desc: '科技创业资讯',
                icon: '🚀',
                primaryCategory: '新闻资讯',
                secondaryCategory: '科技资讯'
            },
            {
                id: baseTime + 38,
                name: 'Reddit',
                url: 'https://www.reddit.com',
                desc: '国际论坛社区',
                icon: '🔶',
                primaryCategory: '新闻资讯',
                secondaryCategory: '国际社区'
            },
            // 娱乐休闲
            {
                id: baseTime + 39,
                name: '网易云音乐',
                url: 'https://music.163.com',
                desc: '在线音乐平台',
                icon: '🎵',
                primaryCategory: '娱乐休闲',
                secondaryCategory: '音乐'
            },
            {
                id: baseTime + 40,
                name: 'Spotify',
                url: 'https://www.spotify.com',
                desc: '国际音乐流媒体',
                icon: '🎧',
                primaryCategory: '娱乐休闲',
                secondaryCategory: '音乐'
            }
        ];

        // 保存默认数据到服务器
        try {
            await API.saveLinks(this.links);
        } catch (error) {
            console.error('保存默认数据到服务器失败:', error);
        }
    }

    // 加载静态项目列表（不混入links，单独管理）
    async loadStaticProjects() {
        try {
            const projects = await API.getStaticProjects();
            this.staticProjects = projects || [];
        } catch (error) {
            console.error('加载静态项目失败:', error);
            this.staticProjects = [];
        }
    }

    // 保存链接数据（改为异步调用API）
    async saveLinks() {
        try {
            await API.saveLinks(this.links);
        } catch (error) {
            console.error('保存数据失败:', error);
        }
    }

    // 设置主题功能
    setupTheme() {
        const themeBtn = document.getElementById('themeBtn');
        const html = document.documentElement;
        
        // 获取保存的主题偏好
        const savedTheme = localStorage.getItem('theme');
        
        // 如果没有保存的主题，检测系统主题
        if (!savedTheme) {
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            const theme = prefersDark ? 'dark' : 'light';
            this.setTheme(theme);
        } else {
            this.setTheme(savedTheme);
        }
        
        // 监听系统主题变化（如果用户没有手动设置过主题）
        const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
        darkModeQuery.addEventListener('change', (e) => {
            const manualTheme = localStorage.getItem('theme-manual');
            if (!manualTheme) {
                const theme = e.matches ? 'dark' : 'light';
                this.setTheme(theme);
            }
        });
        
        // 主题切换按钮
        if (themeBtn) {
            themeBtn.addEventListener('click', () => {
                const currentTheme = html.getAttribute('data-theme') || 'light';
                const newTheme = currentTheme === 'light' ? 'dark' : 'light';
                this.setTheme(newTheme);
                localStorage.setItem('theme-manual', 'true'); // 标记为手动设置
            });
        }
    }
    
    // 设置主题
    setTheme(theme) {
        const html = document.documentElement;
        const themeBtn = document.getElementById('themeBtn');
        
        html.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        
        // 更新按钮图标
        if (themeBtn) {
            const icon = themeBtn.querySelector('.mode-icon');
            if (icon) {
                icon.textContent = theme === 'dark' ? '☀️' : '🌙';
            }
        }
    }

    // 获取所有分类（按后端排序）
    getCategories() {
        const categories = new Set();

        // 添加普通链接的分类
        this.links.forEach(link => {
            if (link.primaryCategory) {
                categories.add(link.primaryCategory);
            }
        });

        // 添加静态项目的分类
        this.staticProjects.forEach(project => {
            if (project.primaryCategory) {
                categories.add(project.primaryCategory);
            }
        });

        const categoriesArray = Array.from(categories);

        // 如果有后端排序，使用后端的顺序
        if (this.categoryOrder.primary && this.categoryOrder.primary.length > 0) {
            // 先按后端排序排列已保存的分类
            const ordered = [];
            this.categoryOrder.primary.forEach(cat => {
                if (categoriesArray.includes(cat)) {
                    ordered.push(cat);
                }
            });
            // 添加新出现但未保存的分类
            categoriesArray.forEach(cat => {
                if (!ordered.includes(cat)) {
                    ordered.push(cat);
                }
            });
            return ordered;
        }

        // 否则使用字母排序
        return categoriesArray.sort();
    }

    // 获取指定一级分类下的所有二级分类（按后端排序）
    getSecondaryCategories(primaryCategory) {
        const categories = new Set();

        // 添加普通链接的二级分类
        this.links.forEach(link => {
            if (link.primaryCategory === primaryCategory && link.secondaryCategory) {
                categories.add(link.secondaryCategory);
            }
        });

        // 添加静态项目的二级分类
        this.staticProjects.forEach(project => {
            if (project.primaryCategory === primaryCategory && project.secondaryCategory) {
                categories.add(project.secondaryCategory);
            }
        });

        const categoriesArray = Array.from(categories);

        // 如果有后端排序，使用后端的顺序
        if (this.categoryOrder.secondary && this.categoryOrder.secondary[primaryCategory]) {
            const savedOrder = this.categoryOrder.secondary[primaryCategory];
            const ordered = [];
            // 先按后端排序排列
            savedOrder.forEach(cat => {
                if (categoriesArray.includes(cat)) {
                    ordered.push(cat);
                }
            });
            // 添加新出现但未保存的分类
            categoriesArray.forEach(cat => {
                if (!ordered.includes(cat)) {
                    ordered.push(cat);
                }
            });
            return ordered;
        }

        // 否则使用字母排序
        return categoriesArray.sort();
    }

    // 获取过滤后的链接（合并静态项目）
    getFilteredLinks() {
        // 合并普通链接和静态项目
        const allLinks = [...this.links];

        // 添加静态项目（转换为链接格式）
        this.staticProjects.forEach(project => {
            allLinks.push({
                id: `static-${project.name}`,
                name: project.displayName || project.name,
                url: project.url,
                desc: project.description,
                icon: project.icon,
                primaryCategory: project.primaryCategory,
                secondaryCategory: project.secondaryCategory,
                isStaticProject: true, // 标记为静态项目
                _projectName: project.name // 保存原始项目名称
            });
        });

        let filtered = allLinks;

        // 按一级分类过滤
        if (this.currentCategory) {
            filtered = filtered.filter(link =>
                link.primaryCategory === this.currentCategory
            );
        }

        // 按二级分类过滤
        if (this.currentSecondaryCategory) {
            filtered = filtered.filter(link =>
                link.secondaryCategory === this.currentSecondaryCategory
            );
        }

        // 按搜索词过滤
        if (this.searchTerm) {
            const term = this.searchTerm.toLowerCase();
            filtered = filtered.filter(link =>
                link.name.toLowerCase().includes(term) ||
                link.url.toLowerCase().includes(term) ||
                (link.desc && link.desc.toLowerCase().includes(term))
            );
        }

        return filtered;
    }

    // 按分类和二级分类组织链接
    organizeLinks() {
        const filtered = this.getFilteredLinks();
        const organized = {};

        filtered.forEach(link => {
            const primary = link.primaryCategory || '未分类';
            const secondary = link.secondaryCategory || '默认';

            if (!organized[primary]) {
                organized[primary] = {};
            }
            if (!organized[primary][secondary]) {
                organized[primary][secondary] = [];
            }
            organized[primary][secondary].push(link);
        });

        return organized;
    }

    // 渲染页面
    render() {
        this.renderCategories();
        this.renderSecondaryCategories();
        this.renderLinks();
    }

    // 渲染一级分类按钮
    renderCategories() {
        const nav = document.querySelector('.category-nav');
        const categories = this.getCategories();

        // 清空并添加各个分类按钮
        nav.innerHTML = '';

        categories.forEach(cat => {
            const btn = document.createElement('button');
            btn.className = `category-btn ${this.currentCategory === cat ? 'active' : ''}`;
            btn.dataset.category = cat;
            btn.textContent = cat;
            nav.appendChild(btn);
        });
    }

    // 渲染二级分类按钮（已移除，二级分类已移至主内容区）
    renderSecondaryCategories() {
        const wrapper = document.getElementById('secondaryCategoryWrapper');
        if (wrapper) {
            wrapper.style.display = 'none';
        }
    }


    // 获取某个一级分类下的所有二级分类（不受当前二级分类过滤影响）
    getAllSecondariesForPrimary(primaryCat) {
        // 先按一级分类过滤
        let filtered = this.links;
        if (primaryCat) {
            filtered = filtered.filter(link => link.primaryCategory === primaryCat);
        }

        // 按搜索词过滤
        if (this.searchTerm) {
            const term = this.searchTerm.toLowerCase();
            filtered = filtered.filter(link =>
                link.name.toLowerCase().includes(term) ||
                link.url.toLowerCase().includes(term) ||
                (link.desc && link.desc.toLowerCase().includes(term))
            );
        }

        // 组织成二级分类
        const secondaries = {};
        filtered.forEach(link => {
            const secondary = link.secondaryCategory || '默认';
            if (!secondaries[secondary]) {
                secondaries[secondary] = [];
            }
            secondaries[secondary].push(link);
        });

        const secondaryKeys = Object.keys(secondaries);

        // 如果有后端排序，使用后端的顺序
        if (this.categoryOrder.secondary && this.categoryOrder.secondary[primaryCat]) {
            const savedOrder = this.categoryOrder.secondary[primaryCat];
            const ordered = [];
            // 先按后端排序排列
            savedOrder.forEach(cat => {
                if (secondaryKeys.includes(cat)) {
                    ordered.push(cat);
                }
            });
            // 添加新出现但未保存的分类
            secondaryKeys.forEach(cat => {
                if (!ordered.includes(cat)) {
                    ordered.push(cat);
                }
            });
            return ordered;
        }

        // 否则使用字母排序
        return secondaryKeys.sort();
    }

    // 渲染链接
    renderLinks() {
        const container = document.getElementById('linksContainer');
        const organized = this.organizeLinks();

        if (Object.keys(organized).length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📭</div>
                    <div class="empty-state-text">暂无链接，点击右下角按钮添加</div>
                </div>
            `;
            return;
        }

        container.innerHTML = '';

        // 使用排序后的分类顺序（如果存在）
        const orderedCategories = this.getCategories().filter(cat => organized[cat]);
        // 添加 organized 中存在但不在排序列表中的分类
        Object.keys(organized).forEach(cat => {
            if (!orderedCategories.includes(cat)) {
                orderedCategories.push(cat);
            }
        });

        orderedCategories.forEach(primaryCat => {
            const section = document.createElement('div');
            section.className = 'category-section';

            const title = document.createElement('h2');
            title.className = 'category-title';
            title.textContent = primaryCat;
            section.appendChild(title);

            // 获取该一级分类下的所有二级分类（不受当前选择影响）
            const allSecondaryKeys = this.getAllSecondariesForPrimary(primaryCat);

            // 添加二级分类按钮组（当有多个二级分类或不是默认分类时）
            if (allSecondaryKeys.length > 1 || (allSecondaryKeys.length === 1 && allSecondaryKeys[0] !== '默认')) {
                const secondaryNav = document.createElement('div');
                secondaryNav.className = 'content-secondary-nav';

                // 添加各个二级分类按钮
                allSecondaryKeys.forEach((secondaryCat, index) => {
                    if (secondaryCat !== '默认') {
                        const btn = document.createElement('button');
                        btn.className = 'content-secondary-btn';
                        btn.textContent = secondaryCat;
                        btn.dataset.primaryCategory = primaryCat;
                        btn.dataset.secondaryCategory = secondaryCat;
                        // 第一个二级分类默认选中
                        if (this.currentSecondaryCategory === secondaryCat) {
                            btn.classList.add('active');
                        }
                        secondaryNav.appendChild(btn);
                    }
                });

                section.appendChild(secondaryNav);
            }

            // 显示过滤后的内容
            const secondaries = organized[primaryCat];

            Object.keys(secondaries).sort().forEach(secondaryCat => {
                // 只显示选中的二级分类
                if (this.currentSecondaryCategory && this.currentSecondaryCategory !== secondaryCat) {
                    return;
                }

                const subSection = document.createElement('div');
                subSection.className = 'sub-category';

                // 只有在有实际二级分类时才显示标题
                if (secondaryCat !== '默认' || Object.keys(secondaries).length > 1) {
                    const subTitle = document.createElement('h3');
                    subTitle.className = 'sub-category-title';
                    subTitle.textContent = secondaryCat;
                    subSection.appendChild(subTitle);
                }

                const grid = document.createElement('div');
                grid.className = 'links-grid';

                secondaries[secondaryCat].forEach(link => {
                    grid.appendChild(this.createLinkCard(link));
                });

                subSection.appendChild(grid);
                section.appendChild(subSection);
            });

            container.appendChild(section);
        });

        // 添加主内容区二级分类按钮的点击事件
        this.setupContentSecondaryNav();
    }

    // 提取URL的主机名（支持相对路径和绝对路径）
    extractHostname(url) {
        try {
            // 如果是相对路径（以 / 开头），直接返回路径
            if (url.startsWith('/')) {
                return url;
            }
            // 如果是完整的URL，提取主机名
            const urlObj = new URL(url);
            return urlObj.hostname;
        } catch (error) {
            // 如果URL无效，直接返回原始URL
            return url;
        }
    }

    // 创建链接卡片
    createLinkCard(link) {
        const card = document.createElement('div');
        card.className = 'link-card';

        const icon = link.icon || '🌐';
        // 判断是否为emoji：长度小于10且不是http开头
        const isEmoji = icon.length < 10 && !icon.startsWith('http');

        card.innerHTML = `
            <div class="link-card-header">
                <div class="link-icon">
                    ${isEmoji ? icon : `<img src="${icon}" alt="icon" style="width: 100%; height: 100%; object-fit: contain;" onerror="this.parentElement.innerHTML='🌐'">`}
                </div>
                <div class="link-info">
                    <div class="link-name">${link.name}</div>
                    <div class="link-url">${this.extractHostname(link.url)}</div>
                </div>
            </div>
            ${link.desc ? `<div class="link-desc">${link.desc}</div>` : ''}
        `;

        // 点击卡片打开链接
        card.addEventListener('click', (e) => {
            window.open(link.url, '_blank');
        });

        return card;
    }

    // 设置事件监听器
    setupEventListeners() {
        // 退出登录
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', async () => {
                if (confirm('确定要退出登录吗？')) {
                    if (window.loginManager) {
                        await window.loginManager.logout();
                    }
                    // 重新加载页面显示登录界面
                    location.reload();
                }
            });
        }
        
        // 侧边栏控制
        this.setupSidebarControls();

        // 搜索功能
        const searchInput = document.getElementById('searchInput');
        searchInput.addEventListener('input', (e) => {
            this.searchTerm = e.target.value;
            this.render();
        });

        // 一级分类切换
        document.querySelector('.category-nav').addEventListener('click', (e) => {
            if (e.target.classList.contains('category-btn')) {
                this.currentCategory = e.target.dataset.category;

                // 自动选择第一个二级分类
                const secondaries = this.getSecondaryCategories(this.currentCategory);
                this.currentSecondaryCategory = secondaries.length > 0 ? secondaries[0] : '';

                this.render();

                // 移动端选择分类后自动关闭侧边栏
                if (window.innerWidth <= 768) {
                    this.closeSidebar();
                }
            }
        });

        // 二级分类切换（主内容区的二级分类按钮）
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('content-secondary-btn')) {
                this.currentSecondaryCategory = e.target.dataset.secondaryCategory;
                this.render();
            }
        });

    }


    // 设置搜索引擎功能
    async setupSearchEngine() {
        // 从API加载搜索引擎配置
        let searchEngines = {
            baidu: {
                url: 'https://www.baidu.com/s?wd=',
                placeholder: '百度一下，你就知道',
                enabled: true
            }
        };

        try {
            const response = await fetch('/api/settings/search-engines');
            const result = await response.json();
            if (result.success) {
                searchEngines = result.data;
            }
        } catch (error) {
            console.error('加载搜索引擎配置失败:', error);
        }

        const searchInput = document.getElementById('mainSearchInput');
        const searchBtn = document.getElementById('searchSubmitBtn');
        const engineSelect = document.getElementById('engineSelect');

        // 动态生成搜索引擎选项
        if (engineSelect) {
            engineSelect.innerHTML = '';
            Object.keys(searchEngines).forEach(key => {
                if (searchEngines[key].enabled) {
                    const option = document.createElement('option');
                    option.value = key;
                    // 优先使用name字段，如果没有则使用placeholder
                    const displayName = searchEngines[key].name || searchEngines[key].placeholder || key;
                    option.textContent = (searchEngines[key].icon || '') + ' ' + displayName;
                    engineSelect.appendChild(option);
                }
            });

            // 设置默认引擎
            if (Object.keys(searchEngines).length > 0) {
                const firstEngine = Object.keys(searchEngines).find(k => searchEngines[k].enabled) || Object.keys(searchEngines)[0];
                this.currentEngine = firstEngine;
                searchInput.placeholder = searchEngines[this.currentEngine].placeholder || searchEngines[this.currentEngine].name || '搜索...';
            }

            // 切换搜索引擎
            engineSelect.addEventListener('change', () => {
                this.currentEngine = engineSelect.value;
                searchInput.placeholder = searchEngines[this.currentEngine].placeholder || searchEngines[this.currentEngine].name || '搜索...';
            });
        }

        // 搜索功能
        const performSearch = () => {
            const query = searchInput.value.trim();
            if (query) {
                const searchUrl = searchEngines[this.currentEngine].url + encodeURIComponent(query);
                window.open(searchUrl, '_blank');
            }
        };

        searchBtn.addEventListener('click', performSearch);
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }

    // 设置热点新闻功能
    async setupHotNews() {
        // 从API加载热点配置
        let config = {
            platforms: [
                { key: 'baidu', name: '百度热搜', icon: '🐾', color: '#667eea', apiUrl: 'https://orz.ai/api/v1/dailynews/?platform=baidu', enabled: true }
            ]
        };

        try {
            const response = await fetch('/api/settings/hot-news');
            const result = await response.json();
            if (result.success) {
                config = result.data;
            }
        } catch (error) {
            console.error('加载热点配置失败:', error);
        }

        // 只显示启用的平台
        this.hotPlatforms = config.platforms.filter(p => p.enabled);

        // 缓存对象（每个平台独立缓存）
        this.hotNewsCache = {};

        // 渲染所有平台卡片
        this.renderAllPlatformCards();
    }

    // 从API获取热点数据
    async fetchHotNews(platform) {
        try {
            // 检查缓存（10分钟内使用缓存）
            const now = Date.now();
            if (this.hotNewsCache[platform]) {
                const cacheData = this.hotNewsCache[platform];
                if (now - cacheData.timestamp < 10 * 60 * 1000) {
                    return cacheData.data;
                }
            }

            // 从平台配置中获取apiUrl
            const platformConfig = this.hotPlatforms.find(p => p.key === platform);
            if (!platformConfig || !platformConfig.apiUrl) {
                console.error(`未找到平台${platform}的API配置`);
                return [];
            }

            const apiUrl = platformConfig.apiUrl;

            const response = await fetch(apiUrl);
            const result = await response.json();

            // 解析数据 - 根据orz.ai API格式
            let hotData = [];

            if (result.status === '200' && result.data && Array.isArray(result.data)) {
                hotData = result.data.slice(0, 5).map((item, index) => ({
                    rank: index + 1,
                    title: item.title || '未知标题',
                    hot: item.score || '',
                    url: item.url || '#',
                    desc: item.desc || ''
                }));
            }

            // 缓存数据
            this.hotNewsCache[platform] = {
                data: hotData,
                timestamp: now
            };

            return hotData;
        } catch (error) {
            console.error(`获取${platform}失败:`, error);
            return [];
        }
    }

    // 渲染所有平台卡片
    async renderAllPlatformCards() {
        const container = document.getElementById('hotNewsContainer');
        container.innerHTML = '';
        
        // 为每个平台创建卡片
        this.hotPlatforms.forEach(platform => {
            const card = this.createPlatformCard(platform);
            container.appendChild(card);
            
            // 异步加载数据
            this.loadPlatformData(platform.key, card);
        });
    }
    
    // 创建平台卡片
    createPlatformCard(platform) {
        const card = document.createElement('div');
        card.className = 'platform-card';
        card.dataset.platform = platform.key;
        
        card.innerHTML = `
            <div class="platform-card-header">
                <div class="platform-info">
                    <span class="platform-icon">${platform.icon}</span>
                    <span class="platform-name">${platform.name}</span>
                </div>
                <span class="platform-time">${this.getCurrentTime()}</span>
            </div>
            <div class="platform-card-body">
                <div class="platform-loading">
                    <div class="loading-icon">${platform.icon}</div>
                    <div class="loading-text">加载中...</div>
                </div>
            </div>
        `;
        
        return card;
    }
    
    // 加载平台数据
    async loadPlatformData(platformKey, card) {
        const body = card.querySelector('.platform-card-body');
        
        try {
            const hotData = await this.fetchHotNews(platformKey);
            
            if (hotData.length === 0) {
                body.innerHTML = `
                    <div class="platform-loading">
                        <div class="loading-icon">😔</div>
                        <div class="loading-text">暂无数据</div>
                    </div>
                `;
                return;
            }
            
            // 清空加载状态
            body.innerHTML = '';
            
            // 渲染热点列表
            hotData.forEach((item, index) => {
                const newsItem = document.createElement('div');
                newsItem.className = 'news-item';
                newsItem.innerHTML = `
                    <div class="news-rank ${index < 3 ? 'top' + (index + 1) : ''}">${item.rank}</div>
                    <div class="news-info">
                        <div class="news-title">${item.title}</div>
                        <div class="news-meta">
                            <span class="news-hot">${this.formatHotValue(item.hot)}</span>
                        </div>
                    </div>
                `;
                
                newsItem.addEventListener('click', () => {
                    window.open(item.url, '_blank');
                });
                
                body.appendChild(newsItem);
            });
        } catch (error) {
            body.innerHTML = `
                <div class="platform-loading">
                    <div class="loading-icon">❌</div>
                    <div class="loading-text">加载失败</div>
                </div>
            `;
        }
    }
    
    // 获取当前时间
    getCurrentTime() {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        return `${hours}:${minutes}`;
    }
    
    // 格式化热度值
    formatHotValue(score) {
        if (!score) return '';
        
        const num = parseInt(score);
        if (isNaN(num)) return score;
        
        if (num >= 10000) {
            return (num / 10000).toFixed(1) + '万';
        }
        return num.toString();
    }

    // 以下是废弃的API相关代码，保留以防需要
    // 备用示例数据（不再使用）
    __deprecated_hotNewsData() {
        const hotNewsData = {
            zhihu: [
                { title: '如何看待最新的AI技术发展趋势？', hot: '1081万', url: 'https://www.zhihu.com/hot' },
                { title: '程序员如何有效提高代码质量和开发效率？', hot: '366万', url: 'https://www.zhihu.com/hot' },
                { title: '2024年最值得学习的编程语言和技术栈', hot: '350万', url: 'https://www.zhihu.com/hot' },
                { title: 'S15全球总决赛LPL时隔2年再度无缘冠军', hot: '322万', url: 'https://www.zhihu.com/hot' },
                { title: '杨国福辣锅回应加盟店蘸料涨价到28元', hot: '199万', url: 'https://www.zhihu.com/hot' },
                { title: '为什么现在很多人不再追求高配手机了？', hot: '198万', url: 'https://www.zhihu.com/hot' },
                { title: '如何看待职场中的35岁危机？', hot: '156万', url: 'https://www.zhihu.com/hot' },
                { title: '互联网大厂裁员潮何时能结束？', hot: '142万', url: 'https://www.zhihu.com/hot' },
                { title: '现在的年轻人为什么越来越不想结婚了？', hot: '128万', url: 'https://www.zhihu.com/hot' },
                { title: '人工智能会取代哪些工作岗位？', hot: '115万', url: 'https://www.zhihu.com/hot' }
            ],
            weibo: [
                { title: '唐嫣被曝事业 网友热议', hot: '1118400', url: 'https://s.weibo.com/top/summary' },
                { title: '第二届全国0086冒充10086', hot: '49.4万', url: 'https://s.weibo.com/top/summary' },
                { title: '开拓者召回杨森森', hot: '33.7万', url: 'https://s.weibo.com/top/summary' },
                { title: '全红婵陈芋汐夺冠0.9分', hot: '29.8万', url: 'https://s.weibo.com/top/summary' },
                { title: '全球跳水大奖赛', hot: '27.3万', url: 'https://s.weibo.com/top/summary' },
                { title: '全体现役队员候选新人组建强队', hot: '24.0万', url: 'https://s.weibo.com/top/summary' },
                { title: '问谁而大对我国樱桃强势暴涨', hot: '21.8万', url: 'https://s.weibo.com/top/summary' },
                { title: '全红婵的感肥瘦制到先', hot: '20.3万', url: 'https://s.weibo.com/top/summary' },
                { title: '驻日美军在冲绳西侧开火炸弹送还', hot: '20.0万', url: 'https://s.weibo.com/top/summary' },
                { title: '台湾还能吃那么便宜的吃', hot: '17.3万', url: 'https://s.weibo.com/top/summary' }
            ],
            baidu: [
                { title: '更好的中国 违建开大和世界', hot: '790.5万', url: 'https://top.baidu.com/board?tab=realtime' },
                { title: '曝光：问谁在中国搜集亲本种子', hot: '780.9万', url: 'https://top.baidu.com/board?tab=realtime' },
                { title: '矿工将老爸送到医院 海马妈妈开到医院', hot: '771.2万', url: 'https://top.baidu.com/board?tab=realtime' },
                { title: '迎接神一回家 荣耀展陈炸笔记', hot: '761.7万', url: 'https://top.baidu.com/board?tab=realtime' },
                { title: '最快宪报世界唯一 中国科技逆袭域峰', hot: '752.3万', url: 'https://top.baidu.com/board?tab=realtime' },
                { title: '郑斌为火红师地起娃娘两', hot: '742.4万', url: 'https://top.baidu.com/board?tab=realtime' },
                { title: '当心络逼红罪蚀楼诗改', hot: '733.1万', url: 'https://top.baidu.com/board?tab=realtime' },
                { title: '兴奋告诉的要求推桌是禁单粒啦', hot: '723.4万', url: 'https://top.baidu.com/board?tab=realtime' },
                { title: '并轨台回国踏端', hot: '713.9万', url: 'https://top.baidu.com/board?tab=realtime' },
                { title: '男子自称宝骏大帅 收到500万税抓', hot: '704.7万', url: 'https://top.baidu.com/board?tab=realtime' }
            ],
            tencent: [
                { title: '国内外重大新闻事件追踪报道', hot: '348.8万', url: 'https://news.qq.com/' },
                { title: '便宜的酒店，正在批此解决极致难', hot: '187.0万', url: 'https://news.qq.com/' },
                { title: '美国糖序产品触「中国话」', hot: '172.9万', url: 'https://news.qq.com/' },
                { title: '你们对音小蓝书不会买客，但你的AI会', hot: '138.3万', url: 'https://news.qq.com/' },
                { title: 'ARC Raiders上线：停掉小队上线', hot: '83.3万', url: 'https://news.qq.com/' },
                { title: '10斤蓝刀办大爆发：零跑超7万，朝曙奖米', hot: '69.5万', url: 'https://news.qq.com/' },
                { title: '苹果吗？iPhone Air到底，S25 Edge跳', hot: '55.6万', url: 'https://news.qq.com/' },
                { title: '社会民生热点话题深度解读', hot: '42.1万', url: 'https://news.qq.com/' },
                { title: '财经证券市场最新动态分析', hot: '38.7万', url: 'https://news.qq.com/' },
                { title: '科技互联网行业前沿资讯', hot: '35.2万', url: 'https://news.qq.com/' }
            ],
            xiaohongshu: [
                { title: 'Android实用神器推荐：QtScropy 3.3.1', hot: '181', url: 'https://www.xiaohongshu.com/explore' },
                { title: '免费无线WiFi管理工具MyPublicWiFi 31.3', hot: '126', url: 'https://www.xiaohongshu.com/explore' },
                { title: 'Edge完全卸载工具EdgeRemover v18.35英文', hot: '100', url: 'https://www.xiaohongshu.com/explore' },
                { title: '图片标注工具', hot: '86', url: 'https://www.xiaohongshu.com/explore' },
                { title: '应用程序网络控制 V1.0', hot: '65', url: 'https://www.xiaohongshu.com/explore' },
                { title: '开源PDF 拆分合并工具 PDF Arranger 1.12.1', hot: '60', url: 'https://www.xiaohongshu.com/explore' },
                { title: 'Word文档批量自动排版工具，样式自定义', hot: '30', url: 'https://www.xiaohongshu.com/explore' },
                { title: '屏幕连1.6.3-神流挡屏', hot: '25', url: 'https://www.xiaohongshu.com/explore' },
                { title: 'heic格式批量转换jpg', hot: '23', url: 'https://www.xiaohongshu.com/explore' },
                { title: '的图庭层：V64,几张的独特记录', hot: '18', url: 'https://www.xiaohongshu.com/explore' }
            ]
        };

        // 聚合热榜链接
        const hotNewsLinks = {
            zhihu: { name: '知乎热榜', url: 'https://www.zhihu.com/hot', icon: '💭' },
            weibo: { name: '微博热搜', url: 'https://s.weibo.com/top/summary', icon: '📱' },
            baidu: { name: '百度热搜', url: 'https://top.baidu.com/board?tab=realtime', icon: '🐾' },
            tencent: { name: '腾讯新闻', url: 'https://news.qq.com/', icon: '🐧' },
            xiaohongshu: { name: '小红书', url: 'https://www.xiaohongshu.com/explore', icon: '📕' }
        };

        // 废弃代码结束
        return hotNewsData;
    }
    
    // 废弃的fetchHotNews函数
    async __deprecated_fetchHotNews(source) {
        // 检查缓存
        if (this.hotNewsCache[source]) {
            const cacheTime = this.hotNewsCache[source].timestamp;
            const now = Date.now();
            // 缓存10分钟
            if (now - cacheTime < 10 * 60 * 1000) {
                return this.hotNewsCache[source].data;
            }
        }

        try {
            const apiUrl = this.hotNewsAPIs[source];
            if (!apiUrl) {
                return this.hotNewsData[source] || [];
            }

            const response = await fetch(apiUrl);
            const result = await response.json();
            
            // 调试：输出API返回数据（可以在控制台查看）
            let newsData = [];

            // 根据不同API返回格式解析数据
            if (result.code === 200 && result.data) {
                newsData = result.data.slice(0, 10).map((item, index) => {
                    return {
                        title: item.title || item.name || item.desc || '未知标题',
                        hot: item.hot || item.hotScore || item.hotValue || item.heat || '热',
                        url: item.url || item.link || item.mobileUrl || item.mobilUrl || item.href || this.hotNewsLinks[source].url
                    };
                });
            } else {
                // API返回格式不对，使用备用数据
                newsData = this.hotNewsData[source] || [];
            }

            // 缓存数据
            this.hotNewsCache[source] = {
                data: newsData,
                timestamp: Date.now()
            };

            return newsData;
        } catch (error) {
            console.error(`获取${source}热点失败:`, error);
            // 返回备用数据
            return this.hotNewsData[source] || [];
        }
    }

    // 废弃的旧版renderHotNews函数（已被新版本替换）
    __deprecated_renderHotNews() {
        // 此函数已废弃，新版本在1145行
    }

    // 设置侧边栏控制
    setupSidebarControls() {
        const sidebar = document.getElementById('sidebar');
        const sidebarToggle = document.getElementById('sidebarToggle');
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        const overlay = document.getElementById('sidebarOverlay');

        // 桌面端：切换侧边栏收起/展开
        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', () => {
                sidebar.classList.toggle('collapsed');
            });
        }

        // 移动端：打开侧边栏
        if (mobileMenuBtn) {
            mobileMenuBtn.addEventListener('click', () => {
                this.openSidebar();
            });
        }

        // 点击遮罩关闭侧边栏
        if (overlay) {
            overlay.addEventListener('click', () => {
                this.closeSidebar();
            });
        }
    }

    // 打开侧边栏（移动端）
    openSidebar() {
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('sidebarOverlay');
        sidebar.classList.add('mobile-open');
        overlay.classList.add('show');
    }

    // 关闭侧边栏（移动端）
    closeSidebar() {
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('sidebarOverlay');
        sidebar.classList.remove('mobile-open');
        overlay.classList.remove('show');
    }

}

// 登录管理
class LoginManager {
    constructor() {
        this.currentUser = null;
        this.loginExpiry = null;
    }

    // 检查登录状态（改为异步调用API）
    async isLoggedIn() {
        try {
            const result = await API.checkAuth();
            if (result.success && result.isLoggedIn) {
                this.currentUser = result.username;
                this.loginExpiry = result.loginTime + (24 * 60 * 60 * 1000);
                return true;
            }
            return false;
        } catch (error) {
            console.error('检查登录状态失败:', error);
            return false;
        }
    }

    // 登录（改为异步调用API）
    async login(username, password) {
        try {
            const result = await API.login(username, password);
            if (result.success) {
                this.currentUser = result.username;
                this.loginExpiry = result.expiryTime;
                return true;
            }
            return false;
        } catch (error) {
            console.error('登录失败:', error);
            return false;
        }
    }

    // 登出（改为异步调用API）
    async logout() {
        try {
            await API.logout();
            this.currentUser = null;
            this.loginExpiry = null;
        } catch (error) {
            console.error('登出失败:', error);
        }
    }

    // 获取剩余有效时间（小时）
    getRemainingHours() {
        if (!this.loginExpiry) return 0;

        const now = Date.now();
        const remaining = this.loginExpiry - now;

        if (remaining <= 0) return 0;

        return Math.floor(remaining / (60 * 60 * 1000));
    }
}

// 显示/隐藏登录页面和主页面
function showLoginPage() {
    const loginContainer = document.getElementById('loginContainer');
    const mainContainer = document.getElementById('mainContainer');
    if (loginContainer && mainContainer) {
        loginContainer.style.display = 'flex';
        mainContainer.style.display = 'none';
    }
}

function showMainPage() {
    const loginContainer = document.getElementById('loginContainer');
    const mainContainer = document.getElementById('mainContainer');
    if (loginContainer && mainContainer) {
        loginContainer.style.display = 'none';
        mainContainer.style.display = 'flex';
        // 如果导航管理器还没有初始化，则初始化
        if (!window.navManager) {
            window.navManager = new NavigationManager();
        }
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', async () => {
    window.loginManager = new LoginManager();

    const loginContainer = document.getElementById('loginContainer');
    const mainContainer = document.getElementById('mainContainer');
    const loginForm = document.getElementById('loginForm');
    const loginError = document.getElementById('loginError');

    // 检查登录状态（改为异步）
    const isLoggedIn = await window.loginManager.isLoggedIn();
    if (isLoggedIn) {
        // 已登录，显示主页面
        showMainPage();
    } else {
        // 未登录，显示登录页面
        showLoginPage();

        // 登录表单提交（改为异步）
        if (loginForm) {
            loginForm.addEventListener('submit', async (e) => {
                e.preventDefault();

                const username = document.getElementById('username').value.trim();
                const password = document.getElementById('password').value.trim();

                if (!username || !password) {
                    if (loginError) {
                        loginError.textContent = '请输入用户名和密码';
                        loginError.style.display = 'block';
                    }
                    return;
                }

                // 调用异步登录
                const success = await window.loginManager.login(username, password);
                if (success) {
                    // 登录成功
                    if (loginError) {
                        loginError.style.display = 'none';
                    }
                    showMainPage();
                } else {
                    // 登录失败
                    if (loginError) {
                        loginError.textContent = '用户名或密码错误';
                        loginError.style.display = 'block';
                    }
                }
            });
        }
    }

    // 监听页面可见性变化，检查登录状态
    document.addEventListener('visibilitychange', async () => {
        if (!document.hidden && window.loginManager) {
            // 页面变为可见时，检查登录状态
            const isLoggedIn = await window.loginManager.isLoggedIn();
            if (!isLoggedIn) {
                showLoginPage();
                if (window.navManager) {
                    window.navManager = null;
                }
            }
        }
    });
    
    // 监听窗口焦点变化，检查登录状态
    window.addEventListener('focus', () => {
        if (window.loginManager && !window.loginManager.isLoggedIn()) {
            showLoginPage();
            if (window.navManager) {
                window.navManager = null;
            }
        }
    });
});

