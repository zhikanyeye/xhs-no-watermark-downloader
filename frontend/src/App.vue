<template>
  <div class="page">
    <div class="container">
      <h1>小红书图文去水印工具（示例）</h1>

      <label for="xhs-link">小红书分享链接 / 文本：</label>
      <textarea
        id="xhs-link"
        v-model="shareText"
        placeholder="请在此粘贴小红书分享链接或文案"
      />

      <button :disabled="loading" @click="handleAnalyze">
        {{ loading ? '解析中...' : '解析链接' }}
      </button>

      <p class="tip">
        当前页面仅为 UI 示例，解析小红书图片、去水印与下载逻辑需要在后端或遵守平台规则的前提下实现。
      </p>

      <div class="warning">
        ⚠️ 使用说明：请确保遵守小红书平台服务条款和所在地区法律法规，仅在获得授权的情况下下载和处理内容，勿用于任何侵权用途。
      </div>

      <div v-if="errorMessage" class="error">
        {{ errorMessage }}
      </div>

      <div v-if="images.length" class="results">
        <h2>解析结果</h2>
        <div class="image-grid">
          <div v-for="(img, index) in images" :key="index" class="image-item">
            <img :src="img.url" :alt="`图片 ${index + 1}`" />
            <a :href="img.url" :download="img.filename || `xhs-image-${index + 1}.jpg`">
              下载图片 {{ index + 1 }}
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const shareText = ref('');
const loading = ref(false);
const images = ref([]);
const errorMessage = ref('');

// 开发环境默认调用本地 Worker；部署后通过环境变量覆盖
const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8787';

async function handleAnalyze() {
  if (!shareText.value.trim()) {
    alert('请先粘贴小红书分享链接或文案');
    return;
  }

  loading.value = true;
  errorMessage.value = '';
  images.value = [];

  try {
    const res = await fetch(`${API_BASE}/api/parse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shareText: shareText.value }),
    });

    const data = await res.json();

    if (!data.success) {
      errorMessage.value = data.message || '解析失败';
      return;
    }

    images.value = data.images || [];
  } catch (e) {
    console.error(e);
    errorMessage.value = '请求后端接口失败，请稍后重试';
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 24px 12px;
  box-sizing: border-box;
}

.container {
  max-width: 720px;
  margin: 0 auto;
  background: #fff;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.06);
}

h1 {
  margin-top: 0;
  font-size: 24px;
  text-align: center;
}

label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
}

textarea {
  width: 100%;
  min-height: 80px;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid #ddd;
  resize: vertical;
  font-size: 14px;
  box-sizing: border-box;
}

button {
  margin-top: 12px;
  padding: 10px 18px;
  border-radius: 999px;
  border: none;
  background: #ff2442;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.tip {
  margin-top: 12px;
  font-size: 12px;
  color: #666;
}

.warning {
  margin-top: 16px;
  padding: 10px 12px;
  border-radius: 8px;
  background: #fff8e1;
  border: 1px solid #ffe082;
  font-size: 12px;
  color: #8d6e63;
}

.error {
  margin-top: 12px;
  padding: 8px 10px;
  border-radius: 8px;
  background: #ffebee;
  border: 1px solid #ef9a9a;
  font-size: 13px;
  color: #c62828;
}

.results {
  margin-top: 24px;
}

.image-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 12px;
}

.image-item img {
  width: 100%;
  border-radius: 8px;
  object-fit: cover;
}

.image-item a {
  display: inline-block;
  margin-top: 4px;
  font-size: 12px;
}
</style>
