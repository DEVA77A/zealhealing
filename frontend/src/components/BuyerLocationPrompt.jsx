import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { hasSavedPricingCountry, usePricing } from '../context/PricingContext';
import { requestBrowserPosition, resolveByCoords } from '../utils/geoLocation';

const storefrontPath = /^\/(?:$|(?:sessions|classes|about)\/?$|book\/[^/]+\/?$)/;

export default function BuyerLocationPrompt() {
  const { pathname } = useLocation();
  const { applyLocation, resetToDefault } = usePricing();
  const requested = useRef(false);

  useEffect(() => {
    if (!storefrontPath.test(pathname) || requested.current || hasSavedPricingCountry()) return;
    requested.current = true;

    requestBrowserPosition()
      .then(({ latitude, longitude }) => resolveByCoords(latitude, longitude))
      .then(location => {
        if (!hasSavedPricingCountry()) return applyLocation(location);
      })
      .catch(() => {
        // Keep a country selected while the browser prompt was open.
        if (!hasSavedPricingCountry()) return resetToDefault();
      });
  }, [pathname, applyLocation, resetToDefault]);

  return null;
}
