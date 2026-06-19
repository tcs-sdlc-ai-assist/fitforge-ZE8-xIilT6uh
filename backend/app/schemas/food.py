from typing import List

from pydantic import BaseModel, ConfigDict


class CreateCustomFoodRequest(BaseModel):
    name: str
    kcal: float
    protein: float
    carbs: float
    fat: float
    serving: str


class FoodResponse(BaseModel):
    id: str
    name: str
    kcal: float
    protein: float
    carbs: float
    fat: float
    serving: str
    is_custom: bool

    model_config = ConfigDict(from_attributes=True)


class FoodSearchResponse(BaseModel):
    results: List[FoodResponse] = []
    total: int
