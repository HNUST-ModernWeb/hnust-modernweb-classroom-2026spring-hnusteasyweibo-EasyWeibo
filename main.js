// 数据存储
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let posts = JSON.parse(localStorage.getItem('posts')) || [
    {
        id: 1,
        userId: 1,
        username: "小明同学",
        content: "今天学习了HTML5和CSS3，感觉前端开发真有趣！",
        image: null,
        likes: 12,
        comments: [
            { userId: 2, username: "小红", content: "一起学习呀！" },
            { userId: 3, username: "小李", content: "我也在学前端" }
        ],
        createdAt: new Date().toISOString()
    },
    {
        id: 2,
        userId: 2,
        username: "前端爱好者",
        content: "分享一个CSS小技巧：使用flex布局可以轻松实现垂直居中",
        image: null,
        likes: 24,
        comments: [
            { userId: 1, username: "小明同学", content: "感谢分享！" }
        ],
        createdAt: new Date(Date.now() - 3600000).toISOString()
    }
];

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    const postsContainer = document.getElementById('postsContainer');
    const authModal = document.getElementById('authModal');
    const loginBtn = document.getElementById('loginBtn');
    const closeBtn = document.querySelector('.close');
    const quickPostBtn = document.getElementById('quickPostBtn');
    const quickPostContent = document.getElementById('quickPostContent');
    const quickImageInput = document.getElementById('quickImage');
    const quickPreview = document.getElementById('quickPreview');
    const showRegisterBtn = document.getElementById('showRegister');
    const showLoginBtn = document.getElementById('showLogin');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    let currentImage = null;
    let imagePreviewUrl = null;

    // 更新登录状态
    function updateAuthStatus() {
        if (currentUser) {
            loginBtn.textContent = currentUser.username;
            loginBtn.className = 'btn btn-secondary';
        } else {
            loginBtn.textContent = '登录/注册';
            loginBtn.className = 'btn btn-primary';
        }
    }

    // 渲染分享列表
    function renderPosts() {
        postsContainer.innerHTML = '';
        
        if (posts.length === 0) {
            postsContainer.innerHTML = `
                <div class="empty-state">
                    <p>还没有分享，快来发布第一条吧！</p>
                </div>
            `;
            return;
        }
        
        // 按时间倒序排列
        const sortedPosts = [...posts].sort((a, b) => 
            new Date(b.createdAt) - new Date(a.createdAt)
        );
        
        sortedPosts.forEach(post => {
            const postElement = createPostElement(post);
            postsContainer.appendChild(postElement);
        });
    }

    // 创建分享卡片
    function createPostElement(post) {
        const div = document.createElement('div');
        div.className = 'post-card';
        div.dataset.id = post.id;
        
        const timeAgo = getTimeAgo(new Date(post.createdAt));
        
        div.innerHTML = `
            <div class="post-header">
                <div class="avatar">${post.username.charAt(0)}</div>
                <div class="post-info">
                    <h3>${post.username}</h3>
                    <span class="post-time">${timeAgo}</span>
                </div>
            </div>
            <div class="post-content">
                <p>${post.content}</p>
                ${post.image ? `<img src="${post.image}" alt="分享图片" class="post-image">` : ''}
            </div>
            <div class="post-actions">
                <button class="action-btn btn-like" onclick="toggleLike(${post.id})">
                    <span>👍</span>
                    <span>${post.likes || 0}</span>
                </button>
                <button class="action-btn btn-comment" onclick="toggleComment(${post.id})">
                    <span>💬</span>
                    <span>评论</span>
                </button>
            </div>
            <div id="comments-${post.id}" class="comments-section" style="display:none;">
                ${post.comments ? post.comments.map(comment => `
                    <div class="comment">
                        <span class="comment-author">${comment.username}:</span>
                        <span>${comment.content}</span>
                    </div>
                `).join('') : ''}
                <div class="comment-form">
                    <input type="text" id="comment-input-${post.id}" placeholder="写下你的评论...">
                    <button class="btn btn-primary" onclick="addComment(${post.id})">发送</button>
                </div>
            </div>
        `;
        
        return div;
    }

    // 时间格式化
    function getTimeAgo(date) {
        const now = new Date();
        const diff = now - date;
        
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        
        if (minutes < 1) return '刚刚';
        if (minutes < 60) return `${minutes}分钟前`;
        if (hours < 24) return `${hours}小时前`;
        if (days < 7) return `${days}天前`;
        return date.toLocaleDateString();
    }

    // 保存到localStorage
    function saveData() {
        localStorage.setItem('posts', JSON.stringify(posts));
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
    }

    // 发布分享
    function createPost(content, image) {
        if (!currentUser) {
            alert('请先登录！');
            authModal.style.display = 'block';
            return;
        }
        
        if (!content.trim()) {
            alert('请输入分享内容！');
            return;
        }
        
        const newPost = {
            id: Date.now(),
            userId: currentUser.id,
            username: currentUser.username,
            content: content.trim(),
            image: image,
            likes: 0,
            comments: [],
            createdAt: new Date().toISOString()
        };
        
        posts.unshift(newPost);
        saveData();
        renderPosts();
        
        // 清空表单
        quickPostContent.value = '';
        quickPreview.innerHTML = '';
        currentImage = null;
        imagePreviewUrl = null;
        
        alert('发布成功！');
    }

    // 点赞功能
    window.toggleLike = function(postId) {
        if (!currentUser) {
            alert('请先登录！');
            authModal.style.display = 'block';
            return;
        }
        
        const post = posts.find(p => p.id === postId);
        if (post) {
            post.likes = (post.likes || 0) + 1;
            saveData();
            renderPosts();
        }
    };

    // 显示/隐藏评论
    window.toggleComment = function(postId) {
        if (!currentUser) {
            alert('请先登录！');
            authModal.style.display = 'block';
            return;
        }
        
        const commentsSection = document.getElementById(`comments-${postId}`);
        if (commentsSection.style.display === 'none') {
            commentsSection.style.display = 'block';
        } else {
            commentsSection.style.display = 'none';
        }
    };

    // 添加评论
    window.addComment = function(postId) {
        if (!currentUser) {
            alert('请先登录！');
            authModal.style.display = 'block';
            return;
        }
        
        const input = document.getElementById(`comment-input-${postId}`);
        const content = input.value.trim();
        
        if (!content) {
            alert('请输入评论内容！');
            return;
        }
        
        const post = posts.find(p => p.id === postId);
        if (post) {
            if (!post.comments) post.comments = [];
            
            post.comments.push({
                userId: currentUser.id,
                username: currentUser.username,
                content: content
            });
            
            saveData();
            renderPosts();
            input.value = '';
        }
    };

    // 图片上传处理
    quickImageInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        if (!file.type.startsWith('image/')) {
            alert('请选择图片文件！');
            return;
        }
        
        if (file.size > 5 * 1024 * 1024) {
            alert('图片大小不能超过5MB！');
            return;
        }
        
        currentImage = file;
        
        // 创建预览
        const reader = new FileReader();
        reader.onload = function(e) {
            imagePreviewUrl = e.target.result;
            quickPreview.innerHTML = `
                <img src="${imagePreviewUrl}" class="preview-img" alt="预览">
                <button type="button" class="remove-image" onclick="removeImage()">移除</button>
            `;
        };
        reader.readAsDataURL(file);
    });

    // 移除图片
    window.removeImage = function() {
        currentImage = null;
        imagePreviewUrl = null;
        quickPreview.innerHTML = '';
        quickImageInput.value = '';
    };

    // 快速发布
    quickPostBtn.addEventListener('click', function() {
        const content = quickPostContent.value;
        createPost(content, imagePreviewUrl);
    });

    // 模态框控制
    loginBtn.addEventListener('click', function() {
        if (currentUser) {
            if (confirm('确定要退出登录吗？')) {
                currentUser = null;
                updateAuthStatus();
            }
        } else {
            authModal.style.display = 'block';
        }
    });

    closeBtn.addEventListener('click', function() {
        authModal.style.display = 'none';
    });

    window.addEventListener('click', function(event) {
        if (event.target === authModal) {
            authModal.style.display = 'none';
        }
    });

    // 切换登录/注册表单
    showRegisterBtn.addEventListener('click', function() {
        loginForm.style.display = 'none';
        registerForm.style.display = 'flex';
    });

    showLoginBtn.addEventListener('click', function() {
        registerForm.style.display = 'none';
        loginForm.style.display = 'flex';
    });

    // 登录
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        
        if (!username || !password) {
            alert('请输入用户名和密码！');
            return;
        }
        
        // 简单模拟登录
        currentUser = {
            id: Date.now(),
            username: username
        };
        
        updateAuthStatus();
        authModal.style.display = 'none';
        alert('登录成功！');
        
        saveData();
    });

    // 注册
    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('regUsername').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const password = document.getElementById('regPassword').value;
        
        if (!username || !email || !password) {
            alert('请填写所有信息！');
            return;
        }
        
        if (password.length < 6) {
            alert('密码长度至少6位！');
            return;
        }
        
        // 简单模拟注册
        currentUser = {
            id: Date.now(),
            username: username,
            email: email
        };
        
        updateAuthStatus();
        registerForm.style.display = 'none';
        loginForm.style.display = 'flex';
        authModal.style.display = 'none';
        
        alert('注册成功！已自动登录。');
        
        saveData();
    });

    // 初始化
    updateAuthStatus();
    renderPosts();
    saveData();
});