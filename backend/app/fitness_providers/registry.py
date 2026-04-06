from app.fitness_providers.base import FitnessProvider

_PROVIDERS: dict[str, type[FitnessProvider]] = {}


def register(name: str):
    """Decorator to register a fitness provider implementation."""
    def decorator(cls: type[FitnessProvider]):
        _PROVIDERS[name] = cls
        return cls
    return decorator


def get_provider(name: str) -> FitnessProvider:
    """Get an instance of a registered fitness provider by name."""
    cls = _PROVIDERS.get(name)
    if cls is None:
        raise ValueError(f"Unknown fitness provider: {name}. Available: {list(_PROVIDERS.keys())}")
    return cls()


def list_providers() -> list[str]:
    """List all registered provider names."""
    return list(_PROVIDERS.keys())
