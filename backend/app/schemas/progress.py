from datetime import datetime
from typing import List

from pydantic import BaseModel


class TrendPoint(BaseModel):
    date: datetime
    value: float


class StrengthTrendResponse(BaseModel):
    exercise_id: str
    points: List[TrendPoint] = []


class VolumeTrendResponse(BaseModel):
    points: List[TrendPoint] = []


class MacroTrendResponse(BaseModel):
    protein: List[TrendPoint] = []
    carbs: List[TrendPoint] = []
    fat: List[TrendPoint] = []
    kcal: List[TrendPoint] = []


class WeightTrendResponse(BaseModel):
    points: List[TrendPoint] = []
