from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# 1. Inicializa o aplicativo FastAPI
app = FastAPI(
    title="PULSO API",
    description="Back-end do Sistema de Fluxo Industrial",
    version="1.0.0"
)

# 2. Configura o CORS para permitir que o seu Front-end (porta 3000) e seu celular acessem a API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Permite conexões de qualquer IP na sua rede local/celular
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 3. Rota de teste inicial (Rota Raiz)
@app.get("/")
def read_root():
    return {
        "status": "Online",
        "sistema": "PULSO - Industrial Flow",
        "ano": 2026,
        "mensagem": "Back-end integrado e rodando com sucesso!"
    }

# 4. Rota de teste rápido para conferência do PCP
@app.get("/api/v1/ping")
def ping_check():
    return {"ping": "pong", "modulo": "PCP Ativo"}