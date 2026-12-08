using ProductApi.Models;

namespace ProductApi.Services;

public sealed class ProductOfferService(TimeProvider timeProvider)
{
    public ProductOffer CreateOffer(int productId, TimeSpan duration)
    {
        if (productId <= 0)
            throw new ArgumentOutOfRangeException(nameof(productId), "Product ID must be positive.");

        if (duration <= TimeSpan.Zero)
            throw new ArgumentOutOfRangeException(nameof(duration), "Offer duration must be positive.");

        return new ProductOffer(productId, timeProvider.GetUtcNow(), duration);
    }

    public bool IsExpired(ProductOffer offer)
    {
        ArgumentNullException.ThrowIfNull(offer);
        return timeProvider.GetUtcNow() >= offer.ExpiresAt;
    }
}
