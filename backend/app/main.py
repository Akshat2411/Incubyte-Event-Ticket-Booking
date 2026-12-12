
from fastapi import FastAPI

app = FastAPI()


@app.post("/api/auth/register", status_code=201)
def register_user():
    return {"message": "User registered successfully"}
