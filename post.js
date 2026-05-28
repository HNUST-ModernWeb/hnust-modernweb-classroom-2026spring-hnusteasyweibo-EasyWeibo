document.addEventListener('DOMContentLoaded', function() {
    const postForm = document.getElementById('postForm');
    const postContent = document.getElementById('postContent');
    const postImage = document.getElementById('postImage');
    const imagePreview = document.getElementById('imagePreview');
    const charCount = document.getElementById('charCount');
    
    let currentImage = null;
    let imageUrl = null;
    
    // 字符计数
    postContent.addEventListener('input', function() {
        charCount.textContent = this.value.length;
    });
    
    // 图片上传
    postImage.addEventListener('change', function(e) {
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
        
        const reader = new FileReader();
        reader.onload = function(e) {
            imageUrl = e.target.result;
            imagePreview.innerHTML = `
                <div class="preview-item">
                    <img src="${imageUrl}" class="preview-img-large" alt="预览">
                    <button type="button" class="remove-image" onclick="removeImage()">删除</button>
                </div>
            `;
        };
        reader.readAsDataURL(file);
    });
    
    // 移除图片
    window.removeImage = function() {
        currentImage = null;
        imageUrl = null;
        imagePreview.innerHTML = '';
        postImage.value = '';
    };
    
    // 表单提交
    postForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const content = postContent.value.trim();
        
        if (!content) {
            alert('请输入分享内容！');
            return;
        }
        
        // 获取现有数据
        let posts = JSON.parse(localStorage.getItem('posts')) || [];
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        
        if (!currentUser) {
            alert('请先登录！');
            window.location.href = 'index.html';
            return;
        }
        
        // 创建新分享
        const newPost = {
            id: Date.now(),
            userId: currentUser.id,
            username: currentUser.username,
            content: content,
            image: imageUrl,
            likes: 0,
            comments: [],
            createdAt: new Date().toISOString()
        };
        
        posts.unshift(newPost);
        localStorage.setItem('posts', JSON.stringify(posts));
        
        alert('发布成功！');
        window.location.href = 'index.html';
    });
});