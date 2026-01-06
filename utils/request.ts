import { getCurrentUserId, isInWeChatWork } from "./wechatWork";

const AUTH_KEY = "authorization";

/**
 * 统一获取并缓存用户 token（存入 localStorage.authorization）
 */
export async function fetchUserToken(): Promise<string | null> {
  try {
    const authorization = localStorage.getItem(AUTH_KEY);
    if (authorization) {
      return authorization;
    }
    if (!isInWeChatWork()) {
      console.warn("⚠️ 不在企业微信环境中，无法获取用户 token");
      localStorage.setItem(
        AUTH_KEY,
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJkZXZpY2VJZCI6IjE1NTQ2ODA1LWMxNzEtNGQyNS1hOTQ1LWUzNWE2OTkxNzk0YiIsImV4cCI6MTc5ODUzOTU3NiwiaWF0IjoxNzY3MDAzNTc2LCJvcGVuSWQiOiIiLCJ1c2VySWQiOiJlNjc0MDQwZjlmMjgwOGFlNmI0MWE5NiJ9.aeoq5wyXeO1t9LNbgE5CuJB1aH4hYC5Eh_H2rKGkZ0E"
      );
      return null;
    }

    // Fix: Use optional chaining on import.meta as any .env
    const corpId =
      (import.meta as any).env?.VITE_WECHAT_WORK_CORP_ID || "wwc40124f94744b885";
    // Fix: Use optional chaining on import.meta as any .env
    const agentId = (import.meta as any).env?.VITE_WECHAT_WORK_AGENT_ID;
    const redirectUri = window.location.href.split("?")[0];

    const userToken = await getCurrentUserId({
      corpId,
      agentId,
      redirectUri,
    });

    if (userToken) {
      localStorage.setItem(AUTH_KEY, userToken);
    }

    return userToken;
  } catch (error) {
    console.error("❌ 获取用户 token 失败:", error);
    return null;
  }
}

/**
 * 全局请求工具：
 * - 自动在 headers 中携带 localStorage.authorization
 * - 如果后端返回数据的 code === 401：
 *   - 清空 localStorage.authorization
 *   - 调用 fetchUserToken 重新获取
 */
export async function request<T = any>(
  url: string,
  req: RequestInit = {}
): Promise<T> {
  const headers = new Headers(req.headers || {});

  const token = localStorage.getItem(AUTH_KEY);
  if (token) {
    headers.set("authorization", token);
  }

  const response = await fetch(url, {
    ...req,
    headers,
  });

  let data: any = null;
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    data = await response.json().catch(() => null);
  } else {
    // 非 JSON 的情况直接返回原始响应
    // @ts-expect-error 允许返回 Response 以兼容非 JSON 场景
    return response;
  }

  if (data && data.code === 401) {
    // 业务层 401，清空本地 token 并尝试重新获取
    localStorage.removeItem(AUTH_KEY);
    try {
      await fetchUserToken();
    } catch (e) {
      console.error("❌ 重新获取用户 token 失败:", e);
    }
  }

  return data as T;
}