from beanie import PydanticObjectId
from fastapi import APIRouter, Depends, Query

from app.external.food_db import FoodDBClient, get_food_db_client
from app.middleware.auth import get_current_user
from app.models.food import Food
from app.models.user import User
from app.schemas.food import (
    CreateCustomFoodRequest,
    FoodResponse,
    FoodSearchResponse,
)

router = APIRouter(prefix="/foods", tags=["foods"])


def _food_dict_to_response(item: dict) -> FoodResponse:
    """Convert a raw food dict (from external API or local DB) to FoodResponse."""
    return FoodResponse(
        id=str(item.get("_id", item.get("id", ""))),
        name=item["name"],
        kcal=item["kcal"],
        protein=item["protein"],
        carbs=item["carbs"],
        fat=item["fat"],
        serving=item["serving"],
        is_custom=item.get("is_custom", False),
    )


def _food_doc_to_response(food: Food) -> FoodResponse:
    """Convert a Food Beanie document to FoodResponse."""
    return FoodResponse(
        id=str(food.id),
        name=food.name,
        kcal=food.kcal,
        protein=food.protein,
        carbs=food.carbs,
        fat=food.fat,
        serving=food.serving,
        is_custom=food.is_custom,
    )


@router.get("/search", response_model=FoodSearchResponse)
async def search_foods(
    q: str = Query(..., description="Search query string"),
    current_user: User = Depends(get_current_user),
    client: FoodDBClient = Depends(get_food_db_client),
) -> FoodSearchResponse:
    """Search the food database by name."""
    results = await client.search_foods(q)
    food_responses = [_food_dict_to_response(item) for item in results]
    return FoodSearchResponse(results=food_responses, total=len(food_responses))


@router.post("/custom", response_model=FoodResponse, status_code=201)
async def create_custom_food(
    data: CreateCustomFoodRequest,
    current_user: User = Depends(get_current_user),
) -> FoodResponse:
    """Create a custom food entry owned by the authenticated user."""
    food = Food(
        name=data.name,
        kcal=data.kcal,
        protein=data.protein,
        carbs=data.carbs,
        fat=data.fat,
        serving=data.serving,
        is_custom=True,
        owner_id=PydanticObjectId(str(current_user.id)),
    )
    await food.insert()
    return _food_doc_to_response(food)
