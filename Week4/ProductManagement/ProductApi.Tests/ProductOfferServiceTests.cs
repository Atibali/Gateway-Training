using Microsoft.Extensions.Time.Testing;
using ProductApi.Services;

namespace ProductApi.Tests;

public class ProductOfferServiceTests
{
    [Fact]
    public void CreateOffer_StoresCurrentTimeAndCalculatesExpiry()
    {
        var startDate = new DateTimeOffset(2026, 12, 8, 10, 0, 0, TimeSpan.FromHours(5.5));
        var timeProvider = new FakeTimeProvider(startDate);
        var service = new ProductOfferService(timeProvider);

        var offer = service.CreateOffer(12, TimeSpan.FromHours(24));

        Assert.Equal(startDate.ToUniversalTime(), offer.StartDate);
        Assert.Equal(offer.StartDate + TimeSpan.FromHours(24), offer.ExpiresAt);
        Assert.Equal(12, offer.ProductId);
    }

    [Fact]
    public void IsExpired_ChangesAsFakeTimeAdvances()
    {
        var timeProvider = new FakeTimeProvider(
            new DateTimeOffset(2026, 12, 8, 0, 0, 0, TimeSpan.Zero));
        var service = new ProductOfferService(timeProvider);
        var offer = service.CreateOffer(12, TimeSpan.FromHours(1));

        Assert.False(service.IsExpired(offer));

        timeProvider.Advance(TimeSpan.FromHours(1));

        Assert.True(service.IsExpired(offer));
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    public void CreateOffer_RejectsInvalidProductId(int productId)
    {
        var service = new ProductOfferService(new FakeTimeProvider());

        Assert.Throws<ArgumentOutOfRangeException>(
            () => service.CreateOffer(productId, TimeSpan.FromHours(1)));
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    public void CreateOffer_RejectsNonPositiveDuration(int durationHours)
    {
        var service = new ProductOfferService(new FakeTimeProvider());

        Assert.Throws<ArgumentOutOfRangeException>(
            () => service.CreateOffer(12, TimeSpan.FromHours(durationHours)));
    }
}
