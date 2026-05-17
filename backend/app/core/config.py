from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    database_url: str = "mysql+pymysql://ssafy:ssafy@mysql:3306/ssafy_service"
    backend_cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    secret_key: str = "dev-secret-key"

    cloudinary_cloud_name: str = ""
    cloudinary_api_key: str = ""
    cloudinary_api_secret: str = ""

    kakao_rest_api_key: str = ""
    use_mock_geocode: bool = True
    ssafy_gumi_lat: float = Field(default=36.1070)
    ssafy_gumi_lng: float = Field(default=128.4160)

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.backend_cors_origins.split(",") if origin.strip()]


settings = Settings()

