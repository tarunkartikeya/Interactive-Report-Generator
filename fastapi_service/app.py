import httpx
from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="API Gateway (FastAPI)")

# CORS middleware configurations to support React app local requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SPRING_BOOT_URL = "https://interactiveuireportgenerator-production.up.railway.app"
NODE_JS_URL = "https://nodeservice-production.up.railway.app"

@app.get("/health")
def gateway_health():
    return {
        "status": "ok",
        "service": "api_gateway",
        "spring_boot_target": SPRING_BOOT_URL,
        "node_js_target": NODE_JS_URL
    }

# 1. Route to Node.js Backend for Report Feedback CRUD
@app.api_route("/api/feedback{path:path}", methods=["GET", "POST", "PUT", "DELETE"])
async def node_proxy(path: str, request: Request):
    target_url = f"{NODE_JS_URL}/api/feedback{path}"
    
    method = request.method
    headers = dict(request.headers)
    headers.pop("host", None)  # Avoid proxy header clash
    
    params = dict(request.query_params)
    body = await request.body()
    
    async with httpx.AsyncClient() as client:
        try:
            response = await client.request(
                method,
                target_url,
                headers=headers,
                params=params,
                content=body,
                timeout=30.0
            )
            return Response(
                content=response.content,
                status_code=response.status_code,
                headers=dict(response.headers)
            )
        except Exception as e:
            return Response(
                content=f"Gateway error connecting to Node.js backend: {str(e)}",
                status_code=502
            )

# 2. Route all other /api requests to Spring Boot Backend
@app.api_route("/api/{path:path}", methods=["GET", "POST", "PUT", "DELETE"])
async def spring_boot_proxy(path: str, request: Request):
    target_url = f"{SPRING_BOOT_URL}/api/{path}"
    
    method = request.method
    headers = dict(request.headers)
    headers.pop("host", None)  # Avoid proxy header clash
    
    params = dict(request.query_params)
    body = await request.body()
    
    async with httpx.AsyncClient() as client:
        try:
            response = await client.request(
                method,
                target_url,
                headers=headers,
                params=params,
                content=body,
                timeout=30.0
            )
            return Response(
                content=response.content,
                status_code=response.status_code,
                headers=dict(response.headers)
            )
        except Exception as e:
            return Response(
                content=f"Gateway error connecting to Spring Boot backend: {str(e)}",
                status_code=502
            )
