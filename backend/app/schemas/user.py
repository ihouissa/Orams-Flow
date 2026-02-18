from pydantic import BaseModel


class UserCreate(BaseModel):
    username: str
    password: str
    role: str
    display_name: str


class UserUpdate(BaseModel):
    display_name: str | None = None
    is_active: bool | None = None
    password: str | None = None


class UserOut(BaseModel):
    id: int
    username: str
    role: str
    display_name: str
    is_active: bool

    model_config = {"from_attributes": True}


class RunnerOut(BaseModel):
    id: int
    display_name: str
    active_deliveries_count: int
