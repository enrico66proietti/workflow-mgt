from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # Auth0 settings
    auth0_domain: str = ""
    auth0_audience: str = ""
    auth0_algorithms: str = "RS256"
    
    # Database settings
    database_url: str = "sqlite:///./workflow.db"
    
    class Config:
        env_file = ".env"
        case_sensitive = False
        extra = "ignore"


settings = Settings()
