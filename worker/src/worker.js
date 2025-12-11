export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (request.method === 'POST' && url.pathname === '/api/parse') {
      let body;
      try {
        body = await request.json();
      } catch (e) {
        return new Response(
          JSON.stringify({ success: false, images: [], message: '请求体必须是 JSON' }),
          { status: 400, headers: { 'Content-Type': 'application/json;charset=utf-8' } },
        );
      }

      const shareText = (body?.shareText || '').trim();
      if (!shareText) {
        return new Response(
          JSON.stringify({ success: false, images: [], message: 'shareText 不能为空' }),
          { status: 400, headers: { 'Content-Type': 'application/json;charset=utf-8' } },
        );
      }

      // TODO: 在这里实现真正的解析逻辑（必须遵守平台条款 & 法律）
      // 例如：
      // 1. 从 shareText 提取出小红书的 URL
      // 2. 调用你自己控制的后端服务 / 合规 API
      // 3. 拿到图片真实地址列表

      // 当前仅返回示例数据，方便前端联调
      const demoImages = [
        {
          url: 'https://via.placeholder.com/600x800?text=Real+Image+1',
          filename: 'xhs-image-1.jpg',
        },
        {
          url: 'https://via.placeholder.com/600x800?text=Real+Image+2',
          filename: 'xhs-image-2.jpg',
        },
      ];

      return new Response(
        JSON.stringify({
          success: true,
          images: demoImages,
          message: '',
        }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json;charset=utf-8',
            'Access-Control-Allow-Origin': '*',
          },
        },
      );
    }

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      });
    }

    return new Response('Not Found', { status: 404 });
  },
};
