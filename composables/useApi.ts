import type { UseFetchOptions } from 'nuxt/app';

type MyOmit<T, K extends keyof T> = {
  [Property in keyof T as Exclude<Property, K>]: T[Property];
};

export function useApi<T>(
  url: string,
  options?: Omit<NonNullable<Parameters<typeof useFetch<T>>[1]>, 'baseURL'>,
) {
  const res = useFetch<T>(url, {
    ...options,
  });
  return res;
}

const { data } = useApi<{ tmp: string }>('/api/test');
