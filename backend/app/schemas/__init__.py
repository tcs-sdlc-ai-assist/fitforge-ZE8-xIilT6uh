from app.schemas.common import DateRangeParams, ErrorResponse, PaginationParams
from app.schemas.auth import (
    LoginRequest,
    RegisterRequest,
    TokenResponse,
    UserResponse,
)
from app.schemas.exercise import CreateExerciseRequest, ExerciseResponse
from app.schemas.plan import (
    CreatePlanRequest,
    PlanDaySchema,
    PlanExerciseSchema,
    PlanResponse,
    UpdatePlanRequest,
)
from app.schemas.session import (
    CreateSessionRequest,
    SessionResponse,
    SetLogSchema,
    UpdateSetsRequest,
)
from app.schemas.food import CreateCustomFoodRequest, FoodResponse, FoodSearchResponse
from app.schemas.meal import (
    CreateMealRequest,
    MealItemSchema,
    MealResponse,
    UpdateMealItemsRequest,
)
from app.schemas.body_metric import BodyMetricResponse, CreateBodyMetricRequest
from app.schemas.photo import PhotoUploadResponse
from app.schemas.goal import CreateGoalRequest, GoalResponse, UpdateGoalRequest
from app.schemas.streak import StreakResponse
from app.schemas.progress import (
    MacroTrendResponse,
    StrengthTrendResponse,
    TrendPoint,
    VolumeTrendResponse,
    WeightTrendResponse,
)
from app.schemas.coach import (
    AdherenceResponse,
    AssignClientRequest,
    CoachClientResponse,
)

__all__ = [
    "ErrorResponse",
    "PaginationParams",
    "DateRangeParams",
    "RegisterRequest",
    "LoginRequest",
    "TokenResponse",
    "UserResponse",
    "CreateExerciseRequest",
    "ExerciseResponse",
    "PlanExerciseSchema",
    "PlanDaySchema",
    "CreatePlanRequest",
    "UpdatePlanRequest",
    "PlanResponse",
    "SetLogSchema",
    "CreateSessionRequest",
    "UpdateSetsRequest",
    "SessionResponse",
    "CreateCustomFoodRequest",
    "FoodResponse",
    "FoodSearchResponse",
    "MealItemSchema",
    "CreateMealRequest",
    "UpdateMealItemsRequest",
    "MealResponse",
    "CreateBodyMetricRequest",
    "BodyMetricResponse",
    "PhotoUploadResponse",
    "CreateGoalRequest",
    "UpdateGoalRequest",
    "GoalResponse",
    "StreakResponse",
    "TrendPoint",
    "StrengthTrendResponse",
    "VolumeTrendResponse",
    "MacroTrendResponse",
    "WeightTrendResponse",
    "AssignClientRequest",
    "CoachClientResponse",
    "AdherenceResponse",
]
