namespace ProductApi.Models;

public sealed record ProductOffer(int ProductId, DateTimeOffset StartDate, TimeSpan Duration)
{
    public DateTimeOffset ExpiresAt => StartDate + Duration;
}
