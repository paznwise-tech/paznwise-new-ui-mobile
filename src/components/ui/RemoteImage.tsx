import { useEffect, useState } from 'react';
import { Image, type ImageProps } from 'expo-image';
import { DEFAULT_IMAGE, getFallbackChain, type FallbackKind } from '@/utils/imageUrl';

type Props = Omit<ImageProps, 'source'> & {
  uri?: string | null;
  /** Semantic category so failures swap to a curated server photo instead of a blank box. */
  kind?: FallbackKind;
  /** Stable id/title so a card gets the same fallback photo across renders. */
  seed?: string | number;
  /** Shown when the uri is empty or the load fails (overrides kind/seed). */
  fallback?: string;
};

/**
 * Remote image with caching and multi-stage resilient fallback:
 *   0: primary API URL
 *   1: backend-hosted curated fallback (`${API_HOST}/assets/fallbacks/...`)
 *   2: verified Unsplash fallback (if server fallbacks aren't deployed yet)
 */
export function RemoteImage({ uri, kind = 'artwork', seed = '', fallback, ...rest }: Props) {
  const [stage, setStage] = useState<number>(() => (!uri ? 1 : 0));

  useEffect(() => {
    setStage(!uri ? 1 : 0);
  }, [uri]);

  const [serverFallback, remoteFallback] = getFallbackChain(kind, seed);

  let source: string;
  if (stage === 0 && uri) {
    source = uri;
  } else if (stage <= 1) {
    source = fallback || serverFallback || DEFAULT_IMAGE;
  } else if (stage === 2) {
    source = remoteFallback || DEFAULT_IMAGE;
  } else {
    source = DEFAULT_IMAGE;
  }

  return (
    <Image
      {...rest}
      source={{ uri: source }}
      cachePolicy="memory-disk"
      placeholder={{ uri: DEFAULT_IMAGE }}
      placeholderContentFit="contain"
      recyclingKey={`${uri ?? 'empty'}-${stage}`}
      onError={() => setStage((s) => (s < 3 ? s + 1 : s))}
    />
  );
}
