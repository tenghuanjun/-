/**
 * 企业微信集成工具函数
 */

/**
 * 判断当前是否处于企业微信环境
 */
export function isInWeChatWork(): boolean {
  const ua = window.navigator.userAgent.toLowerCase();
  return /wxwork/i.test(ua);
}

interface GetCurrentUserIdParams {
  corpId: string;
  agentId?: string;
  redirectUri: string;
}

/**
 * 获取当前用户的身份标识 (UserId) 或授权 Token
 * 
 * 逻辑说明：
 * 1. 在真实环境中，这通常涉及 wx.qy.login 或从 URL 查询参数中获取 code。
 * 2. code 随后会被发送到后端以换取最终的 JWT Token。
 */
export async function getCurrentUserId(params: GetCurrentUserIdParams): Promise<string | null> {
  console.log('正在初始化企业微信鉴权...', params);

  if (!isInWeChatWork()) {
    console.warn('当前非企业微信环境');
    return null;
  }

  // 模拟异步获取授权 Token 的过程
  return new Promise((resolve) => {
    // 模拟网络延迟
    setTimeout(() => {
      // 模拟返回一个有效的 JWT Token 字符串
      // 在实际应用中，这里会根据授权 code 从后端接口获取
      const mockToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJpbW9sYV9kZW1vX3VzZXIifQ.example_signature";
      resolve(mockToken);
    }, 800);
  });
}
