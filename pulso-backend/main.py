from fastapi import FastAPI

app = FastAPI(title="PULSO - Industrial Flow System")

@app.get("/")
def home():
    return {"status": "Torre de Controle PULSO Ativa"}