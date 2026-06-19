from datetime import datetime
from typing import List, Optional

from beanie import PydanticObjectId

from app.exceptions import AuthorizationError, NotFoundError
from app.models.food import Food
from app.models.meal_log import MealItem, MealLog
from app.schemas.meal import CreateMealRequest, MealItemSchema, UpdateMealItemsRequest


async def _compute_macros(items: List[MealItem]) -> dict:
    """Look up each food and compute aggregated macros."""
    total_protein = 0.0
    total_carbs = 0.0
    total_fat = 0.0
    total_kcal = 0.0

    for item in items:
        food = await Food.get(item.food_id)
        if food is None:
            raise NotFoundError(detail=f"Food with id {item.food_id} not found")

        total_protein += food.protein * item.qty
        total_carbs += food.carbs * item.qty
        total_fat += food.fat * item.qty
        total_kcal += food.kcal * item.qty

    return {
        "protein": round(total_protein, 2),
        "carbs": round(total_carbs, 2),
        "fat": round(total_fat, 2),
        "kcal": round(total_kcal, 2),
    }


def _schema_to_meal_item(schema: MealItemSchema) -> MealItem:
    """Convert a MealItemSchema to a MealItem embedded model."""
    return MealItem(
        food_id=PydanticObjectId(schema.food_id),
        qty=schema.qty,
    )


async def create_meal(data: CreateMealRequest, user_id: str) -> MealLog:
    """Create a new meal log with computed macros."""
    items = [_schema_to_meal_item(s) for s in data.items]
    macros = await _compute_macros(items)

    meal = MealLog(
        user_id=PydanticObjectId(user_id),
        date=data.date,
        items=items,
        macros=macros,
    )
    await meal.insert()
    return meal


async def update_meal_items(
    meal_id: str, data: UpdateMealItemsRequest, user_id: str
) -> MealLog:
    """Replace items on an existing meal and recompute macros."""
    meal = await MealLog.get(PydanticObjectId(meal_id))
    if meal is None:
        raise NotFoundError(detail="Meal not found")

    if str(meal.user_id) != user_id:
        raise AuthorizationError(detail="Not authorized to update this meal")

    items = [_schema_to_meal_item(s) for s in data.items]
    macros = await _compute_macros(items)

    meal.items = items
    meal.macros = macros
    meal.updated_at = datetime.utcnow()

    await meal.save()
    return meal


async def get_meals(
    user_id: str, date: Optional[datetime] = None
) -> List[MealLog]:
    """Find meals by user_id, optionally filtered by date."""
    query: dict = {"user_id": PydanticObjectId(user_id)}

    if date is not None:
        start = datetime(date.year, date.month, date.day)
        end = datetime(date.year, date.month, date.day, 23, 59, 59, 999999)
        query["date"] = {"$gte": start, "$lte": end}

    meals = await MealLog.find(query).to_list()
    return meals
