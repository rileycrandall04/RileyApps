from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    supabase_url: str = ""
    supabase_service_key: str = ""
    supabase_anon_key: str = ""
    supabase_jwt_secret: str = ""

    panic_pin_hash: str = ""

    cors_origins: str = "http://localhost:5173"

    weather_lat: float = 40.2969
    weather_lon: float = -111.6946
    openweather_api_key: str = ""

    ynab_access_token: str = ""
    ynab_budget_id: str = ""

    anthropic_api_key: str = ""

    environment: str = "development"

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
