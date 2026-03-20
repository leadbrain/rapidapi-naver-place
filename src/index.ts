/**
 * Cloudflare Worker: Naver Place Search API (RapidAPI Proxy)
 * Wraps Apify Actor oxygenated_quagmire/naver-place-search
 * 
 * Endpoints:
 *   GET /search?query=강남+맛집&limit=30
 *   GET /health
 */

interface Env {
  APIFY_TOKEN: string;
  RAPIDAPI_PROXY_SECRET: string;
}

const ACTOR_ID = 'oxygenated_quagmire~naver-place-search';
const APIFY_RUN_URL = `https://api.apify.com/v2/acts/${ACTOR_ID}/run-sync-get-dataset-items`;

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-RapidAPI-Key, X-RapidAPI-Host, X-RapidAPI-Proxy-Secret',
};

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
  });
}

function errorResponse(message: string, status = 400): Response {
  return jsonResponse({ error: message, status }, status);
}

function validateRapidAPI(request: Request, env: Env): boolean {
  const proxySecret = request.headers.get('X-RapidAPI-Proxy-Secret');
  if (env.RAPIDAPI_PROXY_SECRET && proxySecret !== env.RAPIDAPI_PROXY_SECRET) {
    return false;
  }
  return true;
}

async function callApify(input: Record<string, unknown>, env: Env, timeout = 120): Promise<Response> {
  const url = `${APIFY_RUN_URL}?token=${env.APIFY_TOKEN}&timeout=${timeout}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    const text = await response.text();
    return errorResponse(`Apify API error: ${response.status} - ${text}`, 502);
  }

  const data = await response.json();
  return jsonResponse({
    success: true,
    count: Array.isArray(data) ? data.length : 0,
    data,
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: CORS_HEADERS });
    }

    if (request.method !== 'GET') {
      return errorResponse('Method not allowed. Use GET.', 405);
    }

    if (!validateRapidAPI(request, env)) {
      return errorResponse('Unauthorized: Invalid RapidAPI proxy secret', 403);
    }

    const url = new URL(request.url);
    const path = url.pathname;

    // Health check
    if (path === '/health' || path === '/') {
      return jsonResponse({
        service: 'Naver Place Search API',
        status: 'healthy',
        version: '1.0.0',
        endpoints: ['/search', '/health'],
        documentation: 'https://github.com/leadbrain/rapidapi-naver-place',
      });
    }

    // /search - Search places
    if (path === '/search') {
      const query = url.searchParams.get('query') || url.searchParams.get('q') || url.searchParams.get('keyword');
      if (!query) {
        return errorResponse('Missing required parameter: query (or q/keyword). Example: ?query=강남 맛집');
      }

      // Support multiple queries via comma separation
      const queries = query.split(',').map(q => q.trim()).filter(Boolean);
      if (queries.length > 10) {
        return errorResponse('Maximum 10 queries per request');
      }

      const maxResults = Math.min(Math.max(parseInt(url.searchParams.get('limit') || url.searchParams.get('maxResults') || '30'), 1), 300);
      const includePhotos = url.searchParams.get('includePhotos') !== 'false';
      const includeReviewSnippets = url.searchParams.get('includeReviews') !== 'false';

      const input: Record<string, unknown> = {
        queries,
        maxResults,
        includePhotos,
        includeReviewSnippets,
      };

      // Timeout scales with query count and result limit
      const timeout = Math.min(30 + queries.length * 30 + Math.ceil(maxResults / 50) * 15, 300);

      return callApify(input, env, timeout);
    }

    return errorResponse(`Unknown endpoint: ${path}. Available: /search, /health`, 404);
  },
};
