import {
  QueryClient,
  QueryObserver,
  type DefaultError,
  type QueryKey,
  type QueryObserverOptions,
  type QueryObserverResult,
} from '@tanstack/react-query'

export const queryClient = new QueryClient()

export function observeQuery<
  TQueryFnData = unknown,
  TError = DefaultError,
  TData = TQueryFnData,
  TQueryData = TQueryFnData,
  TQueryKey extends QueryKey = QueryKey,
>(
  queryClient: QueryClient,
  options: QueryObserverOptions<TQueryFnData, TError, TData, TQueryData, TQueryKey>,
  onChange: (data: TData) => void,
) {
  const sync = (result: QueryObserverResult<TData, TError>) => {
    if (result.data !== undefined) {
      onChange(result.data)
    }
  }
  const observer = new QueryObserver(queryClient, options)
  sync(observer.getCurrentResult())
  return observer.subscribe(sync)
}
